import { LogEntity } from '@global-types/entities/log.entity';

export interface LogRepositoryContract {
  create(log: LogEntity): Promise<LogEntity>;
  findAll(
    page?: number,
    pageSize?: number,
    action?: string,
  ): Promise<{
    data: LogEntity[];
    metadata: {
      page: number;
      hasNextPage: boolean;
      total: number;
      hasPreviousPage: boolean;
    };
  }>;
}
