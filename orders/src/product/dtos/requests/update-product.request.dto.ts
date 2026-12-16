import {
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsString,
  IsBoolean,
  Min,
  IsOptional,
} from 'class-validator';
import { PublishingStatus } from '../../enums/publishing-status-enum';
export class UpdateProductRequestDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  @IsOptional()
  description: string;

  @IsNumber()
  @Min(0)
  @IsNotEmpty()
  @IsOptional()
  price: number;

  @IsEnum(PublishingStatus)
  @IsNotEmpty()
  @IsOptional()
  publishingStatus: PublishingStatus;

  @IsBoolean()
  @IsNotEmpty()
  @IsOptional()
  isFeatured: boolean;
}
