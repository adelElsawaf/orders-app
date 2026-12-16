import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';

import { OrderService } from './order.service';
import { GetUserOrdersParamsRequestDto } from './dtos/requests/get-user-orders-params.request.dto';
import { GetUserOrdersRequestDto } from './dtos/requests/get-user-orders.request.dto';
import { CreateOrderRequestDto } from './dtos/requests/create-order.request.dto';
import { CreateOrderResponseDto } from './dtos/responses/create-order.response.dto';
import { GetUserOrdersResponseDto } from './dtos/responses/get-user-orders.response.dto';

@Controller('orders')
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @Post()
  createOrder(
    @Body() createOrderRequestDto: CreateOrderRequestDto,
  ): Promise<CreateOrderResponseDto> {
    return this.orderService.createOrder(createOrderRequestDto);
  }

  @Get('/users/:userId/')
  getUserOrders(
    @Param() { userId }: GetUserOrdersParamsRequestDto,
    @Query() getUserOrdersRequestDto: GetUserOrdersRequestDto,
  ): Promise<GetUserOrdersResponseDto> {
    return this.orderService.getUserOrders(userId, getUserOrdersRequestDto);
  }
}
