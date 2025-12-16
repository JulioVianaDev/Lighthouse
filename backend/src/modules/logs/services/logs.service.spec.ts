import { Test, TestingModule } from '@nestjs/testing';
import { LogsService } from './logs.service';
import { LogRepositoryContract } from '../repositories/log.repository.contract';
import { ELASTICSEARCH_REPOSITORY_TOKENS } from 'src/infra/elasticsearch/tokens/repository-tokens';
import { LogEntity, LogAction } from '@global-types/entities/log.entity';

describe('LogsService', () => {
  let service: LogsService;
  let repository: jest.Mocked<LogRepositoryContract>;
  let loggerErrorSpy: jest.SpyInstance;

  const mockLog: LogEntity = {
    id: 'log-1',
    action: LogAction.CHECKOUT_CREATED,
    metadata: { checkoutId: 'checkout-1' },
    userId: 'user-1',
    sessionId: 'session-1',
    createdAt: new Date(),
  };

  beforeEach(async () => {
    const mockRepository: jest.Mocked<LogRepositoryContract> = {
      create: jest.fn(),
      findAll: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LogsService,
        {
          provide: ELASTICSEARCH_REPOSITORY_TOKENS.LOG_REPOSITORY,
          useValue: mockRepository,
        },
      ],
    }).compile();

    service = module.get<LogsService>(LogsService);
    repository = module.get(ELASTICSEARCH_REPOSITORY_TOKENS.LOG_REPOSITORY);
    loggerErrorSpy = jest.spyOn(service['logger'], 'error');
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createLog', () => {
    it('should create log successfully', async () => {
      repository.create.mockResolvedValue(mockLog);

      const result = await service.createLog(
        LogAction.CHECKOUT_CREATED,
        { checkoutId: 'checkout-1' },
        'user-1',
        'session-1',
      );

      expect(repository.create).toHaveBeenCalledWith({
        action: LogAction.CHECKOUT_CREATED,
        metadata: { checkoutId: 'checkout-1' },
        userId: 'user-1',
        sessionId: 'session-1',
      });
      expect(result).toEqual(mockLog);
    });

    it('should create log without optional parameters', async () => {
      repository.create.mockResolvedValue({
        ...mockLog,
        userId: undefined,
        sessionId: undefined,
      });

      const result = await service.createLog(LogAction.CHECKOUT_CREATED);

      expect(repository.create).toHaveBeenCalledWith({
        action: LogAction.CHECKOUT_CREATED,
        metadata: undefined,
        userId: undefined,
        sessionId: undefined,
      });
      expect(result.action).toBe(LogAction.CHECKOUT_CREATED);
    });

    it('should handle repository errors gracefully', async () => {
      const error = new Error('Repository error');
      repository.create.mockRejectedValue(error);

      const result = await service.createLog(LogAction.CHECKOUT_CREATED);

      expect(loggerErrorSpy).toHaveBeenCalledWith(
        'Failed to create log: Repository error',
        error,
      );
      expect(result).toEqual({
        action: LogAction.CHECKOUT_CREATED,
        metadata: undefined,
        userId: undefined,
        sessionId: undefined,
      });
    });

    it('should return log entity even when repository fails', async () => {
      const error = new Error('Database connection failed');
      repository.create.mockRejectedValue(error);

      const result = await service.createLog(
        LogAction.CHECKOUT_CREATED,
        { test: 'data' },
        'user-1',
      );

      expect(result.action).toBe(LogAction.CHECKOUT_CREATED);
      expect(result.metadata).toEqual({ test: 'data' });
      expect(result.userId).toBe('user-1');
    });
  });

  describe('getLogs', () => {
    it('should return logs with default pagination', async () => {
      const mockResult = {
        data: [mockLog],
        metadata: {
          page: 1,
          hasNextPage: false,
          total: 1,
          hasPreviousPage: false,
        },
      };

      repository.findAll.mockResolvedValue(mockResult);

      const result = await service.getLogs();

      expect(repository.findAll).toHaveBeenCalledWith(1, 10, undefined);
      expect(result).toEqual(mockResult);
    });

    it('should return logs with custom pagination', async () => {
      const mockResult = {
        data: [mockLog],
        metadata: {
          page: 2,
          hasNextPage: true,
          total: 10,
          hasPreviousPage: true,
        },
      };

      repository.findAll.mockResolvedValue(mockResult);

      const result = await service.getLogs(2, 5);

      expect(repository.findAll).toHaveBeenCalledWith(2, 5, undefined);
      expect(result).toEqual(mockResult);
    });

    it('should return logs filtered by action', async () => {
      const mockResult = {
        data: [mockLog],
        metadata: {
          page: 1,
          hasNextPage: false,
          total: 1,
          hasPreviousPage: false,
        },
      };

      repository.findAll.mockResolvedValue(mockResult);

      const result = await service.getLogs(1, 10, LogAction.CHECKOUT_CREATED);

      expect(repository.findAll).toHaveBeenCalledWith(1, 10, LogAction.CHECKOUT_CREATED);
      expect(result).toEqual(mockResult);
    });
  });
});
