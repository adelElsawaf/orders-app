import { Injectable } from '@nestjs/common';

import { OrdersRepository } from './order.repository';
import { OrderMapper } from './mappers/order.mapper';
import { PaginationMetaResponse } from './dtos/pagination-meta.dto';

import { GetUserOrdersRequestDto } from './dtos/requests/get-user-orders.request.dto';
import { CreateOrderRequestDto } from './dtos/requests/create-order.request.dto';
import { CreateOrderItemRequestDto } from './dtos/requests/create-order-item.request.dto';
import { CreateOrderResponseDto } from './dtos/responses/create-order.response.dto';

import { OrderItem } from '../order-item/order-item.entity';
import { Product } from '../product/product.entity';
import { ProductService } from '../product/product.service';
import { UserService } from '../user/user.service';

@Injectable()
export class OrderService {
  constructor(
    private readonly ordersRepository: OrdersRepository,
    private readonly productService: ProductService,
    private readonly userService: UserService,
  ) {}

  async createOrder(
    createOrderRequestDto: CreateOrderRequestDto,
  ): Promise<CreateOrderResponseDto> {
    const { userId } = createOrderRequestDto;

    await this.userService.ensureUserExists(userId);

    const quantities = this.mergeQuantities(createOrderRequestDto.items);
    const products = await this.productService.getActiveProducts([
      ...quantities.keys(),
    ]);

    const items = this.buildOrderItems(products, quantities);

    const order = await this.ordersRepository.save({
      userId,
      totalAmount: this.calculateTotalAmount(items),
      items,
    });

    return OrderMapper.toCreateResponse(order);
  }

  private buildOrderItems(
    products: Product[],
    quantities: Map<number, number>,
  ): Pick<OrderItem, 'productId' | 'quantity' | 'unitPrice'>[] {
    return products.map((product) => ({
      productId: product.id,
      quantity: quantities.get(product.id)!,
      unitPrice: product.price.toFixed(2),
    }));
  }

  private calculateTotalAmount(
    items: Pick<OrderItem, 'quantity' | 'unitPrice'>[],
  ): string {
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

  async getUserOrders(userId: string, request: GetUserOrdersRequestDto) {
    const { limit = 20, cursor } = request;

    const orders = await this.ordersRepository.findUserOrders(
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
}
