import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module';
import { getKafkaOptions } from './common/kafka/kafka.options';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableShutdownHooks();

  app.connectMicroservice(getKafkaOptions(app.get(ConfigService)));
  await app.startAllMicroservices();

  await app.listen(app.get(ConfigService).get<number>('PORT', 3001));
}
void bootstrap();
