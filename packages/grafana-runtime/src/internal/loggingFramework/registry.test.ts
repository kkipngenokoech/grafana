import { LogLevel } from '@grafana/faro-web-sdk';

import { clearLoggerRegistry, getLogger, initializeLoggersRegistry, mockLogger } from './registry';

const mockPushLog = jest.fn();
const mockPushError = jest.fn();
const mockPushMeasurement = jest.fn();

jest.mock('@grafana/faro-web-sdk', () => ({
  ...jest.requireActual('@grafana/faro-web-sdk'),
  faro: {
    api: {
      pushLog: (...args: unknown[]) => mockPushLog(...args),
      pushError: (...args: unknown[]) => mockPushError(...args),
      pushMeasurement: (...args: unknown[]) => mockPushMeasurement(...args),
    },
  },
}));

jest.mock('../../config', () => ({
  config: {
    grafanaJavascriptAgent: { enabled: true },
  },
}));

beforeEach(() => {
  jest.clearAllMocks();
  clearLoggerRegistry();
});

describe('initializeLoggersRegistry', () => {
  it('should populate the registry with loggers for all configured sources', () => {
    initializeLoggersRegistry();

    const pluginMetaLogger = getLogger('grafana.plugins.meta');
    const cachedPromiseLogger = getLogger('grafana.utils.getCachedPromise');

    expect(pluginMetaLogger).toBeDefined();
    expect(cachedPromiseLogger).toBeDefined();
  });

  describe('with console spies', () => {
    let debugSpy: jest.SpyInstance;
    let logSpy: jest.SpyInstance;
    let errorSpy: jest.SpyInstance;
    let warnSpy: jest.SpyInstance;

    beforeEach(() => {
      jest.resetAllMocks();
      debugSpy = jest.spyOn(console, 'debug').mockImplementation();
      logSpy = jest.spyOn(console, 'log').mockImplementation();
      errorSpy = jest.spyOn(console, 'error').mockImplementation();
      warnSpy = jest.spyOn(console, 'warn').mockImplementation();
    });

    afterEach(() => {
      debugSpy.mockRestore();
      logSpy.mockRestore();
      errorSpy.mockRestore();
      warnSpy.mockRestore();
    });

    it('should create functional loggers', () => {
      initializeLoggersRegistry();

      const logger = getLogger('grafana.plugins.meta');
      logger.logDebug('registry debug test', { pluginId: 'myorg-test-plugin' });
      logger.logError(new Error('registry error test'), { pluginId: 'myorg-test-plugin' });
      logger.logInfo('registry info test', { pluginId: 'myorg-test-plugin' });
      logger.logWarning('registry warning test', { pluginId: 'myorg-test-plugin' });
      logger.logMeasurement('some measurement', { render: 10 }, { pluginId: 'myorg-test-plugin' });

      expect(mockPushLog).toHaveBeenNthCalledWith(1, ['registry debug test'], {
        level: LogLevel.DEBUG,
        context: { source: 'grafana.plugins.meta', pluginId: 'myorg-test-plugin' },
      });
      expect(mockPushError).toHaveBeenNthCalledWith(1, new Error('registry error test'), {
        context: { source: 'grafana.plugins.meta', pluginId: 'myorg-test-plugin' },
      });
      expect(mockPushLog).toHaveBeenNthCalledWith(2, ['registry info test'], {
        level: LogLevel.INFO,
        context: { source: 'grafana.plugins.meta', pluginId: 'myorg-test-plugin' },
      });
      expect(mockPushLog).toHaveBeenNthCalledWith(3, ['registry warning test'], {
        level: LogLevel.WARN,
        context: { source: 'grafana.plugins.meta', pluginId: 'myorg-test-plugin' },
      });
      expect(mockPushMeasurement).toHaveBeenNthCalledWith(
        1,
        { type: 'some measurement', values: { render: 10 } },
        {
          context: { source: 'grafana.plugins.meta', pluginId: 'myorg-test-plugin' },
        }
      );
      expect(debugSpy).toHaveBeenCalledWith('registry debug test');
      expect(errorSpy).toHaveBeenCalledWith('registry error test');
      expect(logSpy).toHaveBeenCalledWith('registry info test');
      expect(warnSpy).toHaveBeenCalledWith('registry warning test');
    });
  });
});

describe('getLogger', () => {
  it('should throw an error if called before initializeLoggersRegistry', () => {
    expect(() => getLogger('grafana.plugins.meta')).toThrow(
      `LoggerRegistry: no logger 'grafana.plugins.meta' exists, are you calling getLogger before initializeLoggersRegistry function was called?`
    );
  });
});

describe('mockLogger', () => {
  it('should replace the registry entry with jest.fn mocks', () => {
    mockLogger('grafana.plugins.meta');

    const logger = getLogger('grafana.plugins.meta');
    logger.logInfo('mocked call');

    expect(logger.logInfo).toHaveBeenCalledWith('mocked call');
    expect(mockPushLog).not.toHaveBeenCalled();
  });

  it('should provide mock functions for all log methods', () => {
    mockLogger('grafana.plugins.meta');

    const logger = getLogger('grafana.plugins.meta');

    expect(jest.isMockFunction(logger.logDebug)).toBe(true);
    expect(jest.isMockFunction(logger.logInfo)).toBe(true);
    expect(jest.isMockFunction(logger.logWarning)).toBe(true);
    expect(jest.isMockFunction(logger.logError)).toBe(true);
    expect(jest.isMockFunction(logger.logMeasurement)).toBe(true);
  });
});
