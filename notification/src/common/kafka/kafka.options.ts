import { ConfigService } from '@nestjs/config';
import { KafkaOptions, Transport } from '@nestjs/microservices';

export const getKafkaOptions = (
  configService: ConfigService,
): KafkaOptions => ({
  transport: Transport.KAFKA,
  options: {
    postfixId: '',
    client: {
      clientId: 'notification',
      brokers: [configService.getOrThrow<string>('KAFKA_BROKER')],
    },
    consumer: {
      groupId: 'notification',
    },
    subscribe: {
      fromBeginning: true,
    },
  },
});
