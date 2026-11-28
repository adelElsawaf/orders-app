import { Order } from '../order.entity';
import { GetUserOrdersResponseDto } from '../dtos/responses/get-user-orders.response.dto';
import { OrderResponse } from '../dtos/responses/order.response.dto';
import { PaginationMetaResponse } from '../dtos/pagination-meta.dto';

export class OrderMapper {
  static toOrderResponse(order: Order): OrderResponse {
    return {
      id: order.id,
      userId: order.userId,
      status: order.status,
      totalAmount: order.totalAmount,
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
    };
  }

  static toResponses(orders: Order[]): OrderResponse[] {
    return orders.map((order) => this.toOrderResponse(order));
  }

  static toGetUserOrdersResponse(
    orders: Order[],
    pagination: PaginationMetaResponse,
  ): GetUserOrdersResponseDto {
    return {
      data: this.toResponses(orders),
      paginationMeta: pagination,
    };
  }
}
