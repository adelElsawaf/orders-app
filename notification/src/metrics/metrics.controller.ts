import { Controller, Get } from '@nestjs/common';

import { NotificationMetrics } from './interfaces/notification-metrics.interface';
import { MetricsService } from './metrics.service';

@Controller('metrics')
export class MetricsController {
  constructor(private readonly metricsService: MetricsService) {}

  @Get()
  getMetrics(): Promise<NotificationMetrics> {
    return this.metricsService.get();
  }
}
