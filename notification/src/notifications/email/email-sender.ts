import { Inject, Injectable, OnModuleDestroy } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { createTransport } from 'nodemailer';
import type { SMTPSentMessageInfo, Transporter } from 'nodemailer';

import { smtpConfig } from './config/smtp.config';
import { SendEmailInput } from './interfaces/send-email-input.interface';
import { EmailTemplate } from './templates/enums/email-template.enum';
import { renderTemplate } from './templates/render-template';

@Injectable()
export class EmailSender implements OnModuleDestroy {
  private readonly transporter: Transporter<SMTPSentMessageInfo>;

  constructor(
    @Inject(smtpConfig.KEY)
    private readonly config: ConfigType<typeof smtpConfig>,
  ) {
    const { host, port, secure, user, pass } = config;
    this.transporter = createTransport({
      host,
      port,
      secure,
      auth: user ? { user, pass } : undefined,
    });
  }

  async send<T extends EmailTemplate>({
    to,
    subject,
    template,
    placeholders,
  }: SendEmailInput<T>): Promise<string> {
    const info = await this.transporter.sendMail({
      from: this.config.from,
      to,
      subject,
      html: renderTemplate(template, placeholders),
    });
    return info.messageId;
  }

  onModuleDestroy(): void {
    this.transporter.close();
  }
}
