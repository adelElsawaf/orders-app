import { Inject, Injectable, OnModuleDestroy } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { createTransport } from 'nodemailer';
import type { SMTPSentMessageInfo, Transporter } from 'nodemailer';

import { smtpConfig } from './config/smtp.config';
import { SendEmailInput } from './interfaces/send-email-input.interface';

@Injectable()
export class EmailSender implements OnModuleDestroy {
  private readonly transporter: Transporter<SMTPSentMessageInfo>;

  constructor(
    @Inject(smtpConfig.KEY)
    private readonly config: ConfigType<typeof smtpConfig>,
  ) {
    const { host, port, secure, user, pass } = config;
    this.transporter = createTransport({
      pool: true,
      maxConnections: 10,
      host,
      port,
      secure,
      auth: user ? { user, pass } : undefined,
    });
  }

  async send({ to, subject, html }: SendEmailInput): Promise<string> {
    const info = await this.transporter.sendMail({
      from: this.config.from,
      to,
      subject,
      html,
    });
    return info.messageId;
  }

  onModuleDestroy(): void {
    this.transporter.close();
  }
}
