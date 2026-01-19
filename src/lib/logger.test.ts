import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { LogLevel } from '../types/index.js';

describe('Logger', () => {
  let Logger: typeof import('./logger.js').Logger;

  beforeEach(async () => {
    vi.resetModules();
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    vi.spyOn(console, 'error').mockImplementation(() => undefined);

    const module = await import('./logger.js');
    Logger = module.Logger;
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('configure', () => {
    it('should allow setting minimum log level', () => {
      Logger.configure({ minLevel: LogLevel.ERROR });
      Logger.info('This should not be logged');
      Logger.error('This should be logged');

      expect(console.log).not.toHaveBeenCalled();
      expect(console.error).toHaveBeenCalled();
    });

    it('should allow silencing all logs', () => {
      Logger.configure({ silent: true });
      Logger.debug('debug');
      Logger.info('info');
      Logger.warn('warn');
      Logger.error('error');

      expect(console.log).not.toHaveBeenCalled();
      expect(console.warn).not.toHaveBeenCalled();
      expect(console.error).not.toHaveBeenCalled();
    });
  });

  describe('log levels', () => {
    beforeEach(() => {
      Logger.configure({ minLevel: LogLevel.DEBUG, silent: false });
    });

    it('should log debug messages', () => {
      Logger.debug('Debug message');

      expect(console.log).toHaveBeenCalledWith(
        expect.stringMatching(/\[DEBUG\] Debug message/),
      );
    });

    it('should log info messages', () => {
      Logger.info('Info message');

      expect(console.log).toHaveBeenCalledWith(
        expect.stringMatching(/\[INFO\] Info message/),
      );
    });

    it('should log warn messages', () => {
      Logger.warn('Warning message');

      expect(console.warn).toHaveBeenCalledWith(
        expect.stringMatching(/\[WARN\] Warning message/),
      );
    });

    it('should log error messages', () => {
      Logger.error('Error message');

      expect(console.error).toHaveBeenCalledWith(
        expect.stringMatching(/\[ERROR\] Error message/),
      );
    });
  });

  describe('log level filtering', () => {
    it('should filter out DEBUG when minLevel is INFO', () => {
      Logger.configure({ minLevel: LogLevel.INFO, silent: false });
      Logger.debug('Debug');
      Logger.info('Info');

      expect(console.log).toHaveBeenCalledTimes(1);
      expect(console.log).toHaveBeenCalledWith(
        expect.stringMatching(/\[INFO\]/),
      );
    });

    it('should filter out DEBUG and INFO when minLevel is WARN', () => {
      Logger.configure({ minLevel: LogLevel.WARN, silent: false });
      Logger.debug('Debug');
      Logger.info('Info');
      Logger.warn('Warn');

      expect(console.log).not.toHaveBeenCalled();
      expect(console.warn).toHaveBeenCalledTimes(1);
    });

    it('should only log ERROR when minLevel is ERROR', () => {
      Logger.configure({ minLevel: LogLevel.ERROR, silent: false });
      Logger.debug('Debug');
      Logger.info('Info');
      Logger.warn('Warn');
      Logger.error('Error');

      expect(console.log).not.toHaveBeenCalled();
      expect(console.warn).not.toHaveBeenCalled();
      expect(console.error).toHaveBeenCalledTimes(1);
    });
  });

  describe('data logging', () => {
    beforeEach(() => {
      Logger.configure({ minLevel: LogLevel.DEBUG, silent: false });
    });

    it('should log additional data with debug', () => {
      const data = { key: 'value' };
      Logger.debug('Message', data);

      expect(console.log).toHaveBeenCalledWith(
        expect.stringMatching(/\[DEBUG\] Message/),
        data,
      );
    });

    it('should log additional data with info', () => {
      const data = [1, 2, 3];
      Logger.info('Array data', data);

      expect(console.log).toHaveBeenCalledWith(
        expect.stringMatching(/\[INFO\] Array data/),
        data,
      );
    });

    it('should log additional data with warn', () => {
      const data = { warning: true };
      Logger.warn('Warning', data);

      expect(console.warn).toHaveBeenCalledWith(
        expect.stringMatching(/\[WARN\] Warning/),
        data,
      );
    });

    it('should log error objects with error', () => {
      const error = new Error('Test error');
      Logger.error('Error occurred', error);

      expect(console.error).toHaveBeenCalledWith(
        expect.stringMatching(/\[ERROR\] Error occurred/),
        error,
      );
    });
  });

  describe('timestamp format', () => {
    beforeEach(() => {
      Logger.configure({ minLevel: LogLevel.DEBUG, silent: false });
    });

    it('should include ISO timestamp in log messages', () => {
      Logger.info('Test');

      expect(console.log).toHaveBeenCalledWith(
        expect.stringMatching(/^\[\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}.\d{3}Z\]/),
      );
    });
  });

  describe('without data parameter', () => {
    beforeEach(() => {
      Logger.configure({ minLevel: LogLevel.DEBUG, silent: false });
    });

    it('should log without data when not provided', () => {
      Logger.debug('No data');
      Logger.info('No data');
      Logger.warn('No data');
      Logger.error('No data');

      expect(console.log).toHaveBeenCalledTimes(2);
      expect(console.warn).toHaveBeenCalledTimes(1);
      expect(console.error).toHaveBeenCalledTimes(1);

      const logCalls = vi.mocked(console.log).mock.calls;
      logCalls.forEach((call) => {
        expect(call).toHaveLength(1);
      });
    });
  });
});
