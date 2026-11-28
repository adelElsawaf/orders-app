import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Order } from './order.entity';
import { OrdersController } from './order.controller';
import { OrderService } from './order.service';
import { OrdersRepository } from './order.repository';

@Module({
    imports: [TypeOrmModule.forFeature([Order])],
    controllers: [OrdersController],
    providers: [OrderService, OrdersRepository],
    exports: [OrderService],
})
export class OrderModule {}
