import { Module } from '@nestjs/common';

import { NotificationJobsModule } from '../notification-jobs/notification-jobs.module';
import { MetricsController } from './metrics.controller';
import { MetricsService } from './metrics.service';

@Module({
  imports: [NotificationJobsModule],
  controllers: [MetricsController],
  providers: [MetricsService],
})
export class MetricsModule {}
