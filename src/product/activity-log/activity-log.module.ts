
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { ActivityLogService } from './activity-log.service';

import {
  ProductActivityLog,
  ProductActivityLogSchema
} from './schemas/product-activity-log.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: ProductActivityLog.name,
        schema: ProductActivityLogSchema,
      },
    ]),
  ],
  providers: [ActivityLogService],
  exports: [ActivityLogService],
})
export class ActivityLogModule {}
