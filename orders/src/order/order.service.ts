import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';

import { OrderRepository } from './order.repository';
import { OrderMapper } from './mappers/order.mapper';
import { PaginationMetaResponse } from './dtos/pagination-meta.dto';
import { MAX_PRODUCT_QUANTITY } from './constants/order.constants';
import { ProductQuantityExceededException } from './exceptions/product-quantity-exceeded-exception';
import { Order } from './order.entity';
import { NewOrderItem } from './interfaces/new-order-item.interface';

import { GetUserOrdersRequestDto } from './dtos/requests/get-user-orders.request.dto';
import { CreateOrderRequestDto } from './dtos/requests/create-order.request.dto';
import { CreateOrderItemRequestDto } from './dtos/requests/create-order-item.request.dto';
import { CreateOrderResponseDto } from './dtos/responses/create-order.response.dto';
import { GetUserOrdersResponseDto } from './dtos/responses/get-user-orders.response.dto';

import { EntityType } from '../common/outbox/enums/entity-type.enum';
import { OutboxService } from '../common/outbox/outbox.service';
import { OrderCreatedV1 } from '@orders-app/contracts/orders';
import { Product } from '../product/product.entity';
import { ProductService } from '../product/product.service';
import { UserService } from '../user/user.service';

@Injectable()
export class OrderService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly orderRepository: OrderRepository,
    private readonly productService: ProductService,
    private readonly userService: UserService,
    private readonly outboxService: OutboxService,
  ) {}

  async createOrder(
    createOrderRequestDto: CreateOrderRequestDto,
  ): Promise<CreateOrderResponseDto> {
    const { userId } = createOrderRequestDto;

    await this.userService.ensureUserExists(userId);

    const quantities = this.mergeQuantities(createOrderRequestDto.items);
    this.ensureQuantitiesWithinLimit(quantities);

    const products = await this.productService.getActiveProductsOrThrow([
      ...quantities.keys(),
    ]);

    const items = this.buildOrderItems(products, quantities);

    const order = await this.saveOrderWithEvent(userId, items);

    return OrderMapper.toCreateResponse(order);
  }

  async getUserOrders(
    userId: number,
    request: GetUserOrdersRequestDto,
  ): Promise<GetUserOrdersResponseDto> {
    const { limit = 20, cursor } = request;

    const orders = await this.orderRepository.findUserOrders(
      userId,
      limit,
      cursor,
    );

    const hasNextPage = orders.length > limit;
    const data = orders.slice(0, limit);

    const meta: PaginationMetaResponse = {
      hasNextPage,
      nextCursor:
        hasNextPage && data.length > 0
          ? String(data[data.length - 1].id)
          : null,
    };

    return OrderMapper.toGetUserOrdersResponse(data, meta);
  }

  private async saveOrderWithEvent(
    userId: number,
    items: NewOrderItem[],
  ): Promise<Order> {
    return this.dataSource.transaction(async (manager) => {
      const order = await this.orderRepository.save(
        { userId, totalAmount: this.calculateTotalAmount(items), items },
        manager,
      );

      await this.outboxService.addEvent(
        OrderCreatedV1,
        {
          entityType: EntityType.ORDER,
          entityId: order.id,
          data: OrderMapper.toOrderCreatedEvent(order),
        },
        manager,
      );

      return order;
    });
  }

  //no need for outbox table & service , just push the event and have alarams & incdents.
  // user send 3 msg how to maintain there orders even if msg 1 failed and also process others msgs

  private buildOrderItems(
    products: Product[],
    quantities: Map<number, number>,
  ): NewOrderItem[] {
    return products.map((product) => ({
      productId: product.id,
      quantity: quantities.get(product.id)!,
      unitPrice: product.price.toFixed(2),
    }));
  }

  private calculateTotalAmount(items: NewOrderItem[]): string {
    const totalCents = items.reduce(
      (total, item) =>
        total + Math.round(Number(item.unitPrice) * 100) * item.quantity,
      0,
    );

    return (totalCents / 100).toFixed(2);
  }

  private mergeQuantities(
    items: CreateOrderItemRequestDto[],
  ): Map<number, number> {
    const quantities = new Map<number, number>();

    for (const { productId, quantity } of items) {
      quantities.set(productId, (quantities.get(productId) ?? 0) + quantity);
    }

    return quantities;
  }

  private ensureQuantitiesWithinLimit(quantities: Map<number, number>): void {
    for (const [productId, quantity] of quantities) {
      if (quantity > MAX_PRODUCT_QUANTITY) {
        throw new ProductQuantityExceededException(
          productId,
          MAX_PRODUCT_QUANTITY,
        );
      }
    }
  }
}
