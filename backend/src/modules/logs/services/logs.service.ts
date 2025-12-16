import { Inject, Injectable, Logger } from '@nestjs/common';
import { ELASTICSEARCH_REPOSITORY_TOKENS } from 'src/infra/elasticsearch/tokens/repository-tokens';
import { LogRepositoryContract } from '../repositories/log.repository.contract';
import { LogEntity, LogAction } from '@global-types/entities/log.entity';

@Injectable()
export class LogsService {
  private readonly logger = new Logger(LogsService.name);

  constructor(
    @Inject(ELASTICSEARCH_REPOSITORY_TOKENS.LOG_REPOSITORY)
    private readonly logRepository: LogRepositoryContract,
  ) {}

  async createLog(
    action: LogAction,
    metadata?: Record<string, any>,
    userId?: string,
    sessionId?: string,
  ): Promise<LogEntity> {
    const log: LogEntity = {
      action,
      metadata,
      userId,
      sessionId,
    };

    try {
      return await this.logRepository.create(log);
    } catch (error) {
      this.logger.error(`Failed to create log: ${error.message}`, error);
      // Don't throw - logging should not break the main flow
      return log;
    }
  }

  async getLogs(
    page: number = 1,
    pageSize: number = 10,
    action?: LogAction,
  ): Promise<{
    data: LogEntity[];
    metadata: {
      page: number;
      hasNextPage: boolean;
      total: number;
      hasPreviousPage: boolean;
    };
  }> {
    return await this.logRepository.findAll(page, pageSize, action);
  }
}
