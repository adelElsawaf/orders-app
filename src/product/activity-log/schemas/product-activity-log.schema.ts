
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema } from 'mongoose';

import { ProductActivityAction } from '../enums/product-activity-action.enum';

export type ProductActivityLogDocument =
  HydratedDocument<ProductActivityLog>;

@Schema({
  collection: 'product_activity_logs',
  timestamps: {
    createdAt: true,
    updatedAt: false,
  },
})
export class ProductActivityLog {
  @Prop({ required: true })
  productId: number;

  @Prop()
  performedBy?: number;

  @Prop({
    required: true,
    enum: ProductActivityAction,
  })
  action: ProductActivityAction;

  @Prop({
    type: MongooseSchema.Types.Mixed,
    default: {},
  })
  metadata: Record<string, unknown>;

  @Prop()
  requestId?: string;

  createdAt: Date;
}

export const ProductActivityLogSchema =
  SchemaFactory.createForClass(ProductActivityLog);
