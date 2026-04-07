import { type LogContext } from '@grafana/faro-web-sdk';

import { createMonitoringLogger, type MonitoringLogger } from '../../utils/logging';

import { type LoggerSource } from './loggers';
import type { LoggerRegistry } from './types';

function wrapWithConsoleLog(
  source: LoggerSource,
  defaults?: { context?: LogContext; logToConsole?: boolean }
): MonitoringLogger {
  const logger = createMonitoringLogger(source, defaults?.context);
  if (!defaults?.logToConsole) {
    return logger;
  }

  const {
    logDebug: originalDebug,
    logError: originalError,
    logInfo: originalInfo,
    logWarning: originalWarning,
  } = logger;

  logger.logDebug = (message, contexts) => {
    originalDebug(message, contexts);
    // eslint-disable-next-line no-console
    console.debug(message);
  };

  logger.logError = (error, contexts) => {
    originalError(error, contexts);
    console.error(error.message);
  };

  logger.logInfo = (message, contexts) => {
    originalInfo(message, contexts);
    // eslint-disable-next-line no-console
    console.log(message);
  };

  logger.logWarning = (message, contexts) => {
    originalWarning(message, contexts);
    console.warn(message);
  };

  return logger;
}

let loggersRegistry: Record<string, MonitoringLogger> = {};

const loggers: LoggerRegistry = {
  add: (source, defaults) => {
    if (loggersRegistry[source]) {
      console.warn(`LoggerRegistry: a logger with the source:${source} already exists, keeping existing entry.`);
      return;
    }

    loggersRegistry[source] = wrapWithConsoleLog(source, defaults);
  },
  get: (source) => {
    if (!loggersRegistry[source]) {
      throw new Error(
        `LoggerRegistry: no logger '${source}' exists, are you calling getLogger before initializeLoggersRegistry function was called?`
      );
    }

    return loggersRegistry[source];
  },
  mock: (source) => {
    if (process.env.NODE_ENV !== 'test') {
      throw new Error('LoggerRegistry: mockLogger function can only be called from tests.');
    }

    loggersRegistry[source] = {
      logDebug: jest.fn(),
      logError: jest.fn(),
      logInfo: jest.fn(),
      logMeasurement: jest.fn(),
      logWarning: jest.fn(),
    };
  },
};

export function initializeLoggersRegistry() {
  loggers.add('grafana.plugins.meta', { logToConsole: true });
  loggers.add('grafana.utils.getCachedPromise');
}

export function getLogger(source: LoggerSource): MonitoringLogger {
  return loggers.get(source);
}

export function mockLogger(source: LoggerSource): void {
  return loggers.mock(source);
}

export function clearLoggerRegistry() {
  if (process.env.NODE_ENV !== 'test') {
    throw new Error('LoggerRegistry: clearLoggerRegistry function can only be called from tests.');
  }

  loggersRegistry = {};
}
