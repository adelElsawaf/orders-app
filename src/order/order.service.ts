
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';

import { Order } from './order.entity';
import { OrdersRepository } from './order.repository';
import { OrderMapper } from './mappers/order.mapper';
import { PaginationMetaResponse } from './dtos/pagination-meta.dto';

import { GetUserOrdersRequestDto } from './dtos/requests/get-user-orders.request.dto';

@Injectable()
export class OrderService {
  constructor(
    private readonly ordersRepository: OrdersRepository,
  ) {}

  async getUserOrders(
    userId: string,
    request: GetUserOrdersRequestDto,
  ) {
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
