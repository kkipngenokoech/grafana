import { type LogContext } from '@grafana/faro-web-sdk';

import { type MonitoringLogger } from '../../utils/logging';

import { type LoggerSource } from './loggers';

export interface LoggerRegistry {
  add: (source: LoggerSource, defaults?: { context?: LogContext; logToConsole?: boolean }) => void;
  get: (source: LoggerSource) => MonitoringLogger;
  mock: (source: LoggerSource) => void;
}
