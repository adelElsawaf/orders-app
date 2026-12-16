import { Order } from '../order.entity';
import { OrderItem } from '../../order-item/order-item.entity';
import { CreateOrderResponseDto } from '../dtos/responses/create-order.response.dto';
import { OrderItemResponse } from '../dtos/responses/order-item.response.dto';
import { GetUserOrdersResponseDto } from '../dtos/responses/get-user-orders.response.dto';
import { OrderResponse } from '../dtos/responses/order.response.dto';
import { PaginationMetaResponse } from '../dtos/pagination-meta.dto';
import { OrderCreatedEvent } from '../interfaces/order-created-event.interface';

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

  static toOrderItemResponse(item: OrderItem): OrderItemResponse {
    return {
      id: item.id,
      productId: item.productId,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
    };
  }

  static toCreateResponse(order: Order): CreateOrderResponseDto {
    return {
      ...this.toOrderResponse(order),
      items: order.items.map((item) => this.toOrderItemResponse(item)),
    };
  }

  static toOrderCreatedEvent(order: Order): OrderCreatedEvent {
    return {
      orderId: order.id,
      userId: order.userId,
      totalAmount: order.totalAmount,
      items: order.items.map(({ productId, quantity, unitPrice }) => ({
        productId,
        quantity,
        unitPrice,
      })),
    };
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
