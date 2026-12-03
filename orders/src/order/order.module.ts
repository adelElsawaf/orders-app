import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { ProductModule } from '../product/product.module';
import { UserModule } from '../user/user.module';
import { Order } from './order.entity';
import { OrdersController } from './order.controller';
import { OrderService } from './order.service';
import { OrdersRepository } from './order.repository';

@Module({
  imports: [TypeOrmModule.forFeature([Order]), ProductModule, UserModule],
  controllers: [OrdersController],
  providers: [OrderService, OrdersRepository],
  exports: [OrderService],
})
export class OrderModule {}
