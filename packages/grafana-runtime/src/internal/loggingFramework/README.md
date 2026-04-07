# Logging Framework

A centralized logger registry built on top of [Grafana Faro Web SDK](https://github.com/grafana/faro-web-sdk). It provides type-safe, source-scoped loggers that forward to the Faro collector, with optional console output for local debugging.

## Key concepts

- **`LoggerSource`** — a string literal union (`loggers.ts`) that acts as the allow-list of valid logger names.
- **`LoggerRegistry`** — singleton record that stores one `Logger` per source. Initialized once at app boot via `initializeLoggersRegistry()`.
- **`Logger`** — object with five methods: `logDebug`, `logInfo`, `logWarning`, `logError`, `logMeasurement`.

## How to add a new logger

1. **Register the source name** in `loggers.ts`. Follow the naming convention `grafana.<area>.<feature>`:

   ```ts
   export type LoggerSource = 'grafana.plugins.meta' | 'grafana.utils.getCachedPromise' | 'grafana.dashboard.panels'; // ← add your source
   ```

2. **Add the logger to the registry** in `registry.ts` → `initializeLoggersRegistry()`:

   ```ts
   export function initializeLoggersRegistry() {
     loggers.add('grafana.plugins.meta', { logToConsole: true });
     loggers.add('grafana.utils.getCachedPromise');
     loggers.add('grafana.dashboard.panels'); // ← add here, optionally with { context: { ... }, logToConsole: true, }
   }
   ```

3. **Use it** anywhere in the codebase:

   ```ts
   import { getLogger } from '@grafana/runtime/internal';

   const logger = getLogger('grafana.dashboard.panels');
   logger.logInfo('something happened', { extra: 'context' });
   ```

## Usage examples

### Basic logging

```ts
import { getLogger } from '@grafana/runtime/internal';

const logger = getLogger('grafana.plugins.meta');

logger.logDebug('cache miss for plugin metadata');
logger.logInfo('plugin loaded successfully', { pluginId: 'grafana-clock-panel' });
logger.logWarning('deprecated API used', { type: 'panel' });
logger.logError(new Error('plugin failed to load'), { pluginId: 'my-plugin' });
```

### Measurements

```ts
logger.logMeasurement('page_load', { duration: 1234, ttfb: 200 });
```

### Console output

Pass `{ logToConsole: true }` when adding the logger to also write to the browser console (useful during development). This wraps each log method so it calls both Faro and the corresponding `console.*` method.

```ts
loggers.add('grafana.area.myFeature', { logToConsole: true });
```

### Default context

You can attach context that will be merged into every log call for that logger:

```ts
loggers.add('grafana.area.myFeature', { context: { team: 'platform' } });
```

## Mocking loggers in tests

The registry exposes a `mockLogger` function that replaces a logger's methods with `jest.fn()` stubs. This prevents tests from hitting the real Faro SDK and lets you assert on log calls.

```ts
import { getLogger, mockLogger } from '@grafana/runtime/internal';

beforeEach(() => {
  mockLogger('grafana.plugins.meta');
});

it('should log a warning when something unexpected happens', () => {
  doSomethingThatWarns();

  expect(getLogger('grafana.plugins.meta').logWarning).toHaveBeenCalledWith(
    'unexpected thing happened',
    expect.objectContaining({ type: 'panel' })
  );
});

it('should log an error on failure', () => {
  doSomethingThatFails();

  expect(getLogger('grafana.plugins.meta').logError).toHaveBeenCalledTimes(1);
  expect(getLogger('grafana.plugins.meta').logError).toHaveBeenCalledWith(expect.any(Error));
});
```

> **Note:** `mockLogger` throws if called outside of `NODE_ENV=test`. Always call it in `beforeEach` so each test gets fresh mocks.
