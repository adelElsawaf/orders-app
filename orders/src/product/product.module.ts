import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Product } from './product.entity';
import { ProductController } from './product.controller';
import { ProductService } from './product.service';
import { ProductDbRepository } from './repositories/product-db.repository';
import { ProductCacheRepository } from './repositories/product-cache.repository';
import { RateLimiterModule } from '../common/rate-limiter/rate-limiter.module';
import { ActivityLogModule } from './activity-log/activity-log.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Product]),
    RateLimiterModule,
    ActivityLogModule,
  ],
  controllers: [ProductController],
  providers: [ProductService, ProductDbRepository, ProductCacheRepository],
  exports: [ProductService],
})
export class ProductModule {}
