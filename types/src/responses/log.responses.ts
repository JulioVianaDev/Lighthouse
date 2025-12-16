import { LogEntity } from '../entities/log.entity';

export type CreateLogResponse = LogEntity;
export type GetLogsResponse = {
  data: LogEntity[];
  metadata: {
    page: number;
    hasNextPage: boolean;
    total: number;
    hasPreviousPage: boolean;
  };
};
