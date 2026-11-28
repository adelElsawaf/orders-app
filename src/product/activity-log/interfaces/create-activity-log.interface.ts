import { ProductActivityAction } from '../enums/product-activity-action.enum';

export interface CreateActivityLogInput {
  productId: number;
  performedBy?: number;
  action: ProductActivityAction;
  metadata?: Record<string, unknown>;
  requestId?: string;
}
