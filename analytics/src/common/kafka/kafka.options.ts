import { ConfigService } from '@nestjs/config';
import { KafkaOptions, Transport } from '@nestjs/microservices';

export const getKafkaOptions = (
  configService: ConfigService,
): KafkaOptions => ({
  transport: Transport.KAFKA,
  options: {
    postfixId: '',
    client: {
      clientId: 'analytics',
      brokers: [configService.getOrThrow<string>('KAFKA_BROKER')],
    },
    consumer: {
      groupId: 'analytics',
    },
    subscribe: {
      fromBeginning: true,
    },
    run: {
      partitionsConsumedConcurrently: 3,
    },
  },
});
