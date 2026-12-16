import { Column, Entity, PrimaryColumn, UpdateDateColumn } from 'typeorm';

const bigintToNumber = {
  to: (value: number) => value,
  from: (value: string) => Number(value),
};

@Entity('product_stats')
export class ProductStats {
  @PrimaryColumn()
  productId: number;

  @Column({ type: 'bigint', default: 0, transformer: bigintToNumber })
  orderCount: number;

  @Column({ type: 'bigint', default: 0, transformer: bigintToNumber })
  unitsSold: number;

  @UpdateDateColumn({ type: 'timestamp with time zone' })
  updatedAt: Date;
}
