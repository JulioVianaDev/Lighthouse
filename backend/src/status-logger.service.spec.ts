import { Test, TestingModule } from '@nestjs/testing';
import { StatusLoggerService } from './status-logger.service';

describe('StatusLoggerService', () => {
  let service: StatusLoggerService;
  let loggerSpy: jest.SpyInstance;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [StatusLoggerService],
    }).compile();

    service = module.get<StatusLoggerService>(StatusLoggerService);
    loggerSpy = jest.spyOn(service['logger'], 'log');
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('logStatus', () => {
    it('should log system status with timestamp', () => {
      const beforeCall = new Date().toISOString();
      service.logStatus();
      const afterCall = new Date().toISOString();

      expect(loggerSpy).toHaveBeenCalledTimes(1);
      const logCall = loggerSpy.mock.calls[0][0];
      expect(logCall).toContain('System Status: OK');
      expect(logCall).toMatch(/\[\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/);
    });
  });
});
