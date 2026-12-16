import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import {
  ProductActivityLog,
  ProductActivityLogDocument,
} from './schemas/product-activity-log.schema';

import { CreateActivityLogInput } from './interfaces/create-activity-log.interface';

@Injectable()
export class ActivityLogService {
  constructor(
    @InjectModel(ProductActivityLog.name)
    private readonly activityLogModel: Model<ProductActivityLogDocument>,
  ) {}

  async create(data: CreateActivityLogInput) {
    return this.activityLogModel.create(data);
  }
}
