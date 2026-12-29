import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { smtpConfig } from './config/smtp.config';
import { EmailSender } from './email-sender';

@Module({
  imports: [ConfigModule.forFeature(smtpConfig)],
  providers: [EmailSender],
  exports: [EmailSender],
})
export class EmailModule {}
