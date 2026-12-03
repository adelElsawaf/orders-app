import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';

import { OrderService } from './order.service';
import { GetUserOrdersRequestDto } from './dtos/requests/get-user-orders.request.dto';
import { CreateOrderRequestDto } from './dtos/requests/create-order.request.dto';
import { CreateOrderResponseDto } from './dtos/responses/create-order.response.dto';

@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrderService) {}

  @Post()
  createOrder(
    @Body() createOrderRequestDto: CreateOrderRequestDto,
  ): Promise<CreateOrderResponseDto> {
    return this.ordersService.createOrder(createOrderRequestDto);
  }

  @Get('/users/:userId/')
  getUserOrders(
    @Param('userId') userId: string,
    @Query() getUserOrdersRequestDto: GetUserOrdersRequestDto,
  ) {
    return this.ordersService.getUserOrders(userId, getUserOrdersRequestDto);
  }
}
