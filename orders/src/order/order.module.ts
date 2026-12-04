import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { ProductModule } from '../product/product.module';
import { UserModule } from '../user/user.module';
import { Order } from './order.entity';
import { OrderController } from './order.controller';
import { OrderService } from './order.service';
import { OrderRepository } from './order.repository';
import { KafkaOrderPublisher } from './publishers/kafka/kafka-order.publisher';

@Module({
  imports: [TypeOrmModule.forFeature([Order]), ProductModule, UserModule],
  controllers: [OrderController],
  providers: [OrderService, OrderRepository, KafkaOrderPublisher],
  exports: [OrderService],
})
export class OrderModule {}
