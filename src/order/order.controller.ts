
import {
    Controller,
    Get,
    Param,
    Query,
  } from '@nestjs/common';
  
  import { OrderService } from './order.service';
  import { GetUserOrdersRequestDto } from './dtos/requests/get-user-orders.request.dto';
  
  @Controller('orders')
  export class OrdersController {
    constructor(
      private readonly ordersService: OrderService,
    ) {}
  
    @Get('/users/:userId/')
    getUserOrders(
      @Param('userId') userId: string,
      @Query() getUserOrdersRequestDto: GetUserOrdersRequestDto,
    ) {
      return this.ordersService.getUserOrders(
        userId,
        getUserOrdersRequestDto,
      );
    }
  }
  