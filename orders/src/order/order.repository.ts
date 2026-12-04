import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DeepPartial, EntityManager, Repository } from 'typeorm';

import { Order } from './order.entity';

@Injectable()
export class OrderRepository {
  constructor(
    @InjectRepository(Order)
    private readonly repository: Repository<Order>,
  ) {}

  async save(
    createOrderData: DeepPartial<Order>,
    manager: EntityManager,
  ): Promise<Order> {
    const order = this.repository.create(createOrderData);
    return manager.save(order);
  }

  async findUserOrders(
    userId: number,
    limit: number,
    cursor?: number,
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
