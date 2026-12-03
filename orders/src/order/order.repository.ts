import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DeepPartial, Repository } from 'typeorm';

import { Order } from './order.entity';

@Injectable()
export class OrdersRepository {
  constructor(
    @InjectRepository(Order)
    private readonly repository: Repository<Order>,
  ) {}

  async save(createOrderData: DeepPartial<Order>): Promise<Order> {
    const order = this.repository.create(createOrderData);
    return this.repository.save(order);
  }

  async findUserOrders(
    userId: string,
    limit: number,
    cursor?: string,
  ): Promise<Order[]> {
    const queryBuilder = this.repository
      .createQueryBuilder('order')
      .where('order.userId = :userId', { userId });

    if (cursor) {
      queryBuilder.andWhere('order.id < :cursor', {
        cursor,
      });
    }

    return queryBuilder
      .orderBy('order.id', 'DESC')
      .take(limit + 1)
      .getMany();
  }
}
