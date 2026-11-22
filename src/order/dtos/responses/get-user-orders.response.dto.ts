import { PaginationMetaResponse } from '../pagination-meta.dto';
import { OrderResponse } from './order.response.dto';

  export class GetUserOrdersResponseDto {
    data: OrderResponse[];
    paginationMeta: PaginationMetaResponse;
  }
