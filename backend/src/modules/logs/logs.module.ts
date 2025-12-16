import { Module } from '@nestjs/common';
import { LogsService } from './services/logs.service';

@Module({
  imports: [],
  providers: [LogsService],
  exports: [LogsService],
})
export class LogsModule {}
