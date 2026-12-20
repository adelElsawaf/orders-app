import { registerAs } from '@nestjs/config';

import { SmtpConfig } from '../interfaces/smtp-config.interface';

export const SMTP_CONFIG_KEY = 'smtp';

const required = (name: string): string => {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required env variable: ${name}`);
  }
  return value;
};

const parsePort = (name: string): number => {
  const port = Number(required(name));
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(`Invalid port in env variable: ${name}`);
  }
  return port;
};

export const smtpConfig = registerAs(SMTP_CONFIG_KEY, (): SmtpConfig => ({
  host: required('SMTP_HOST'),
  port: parsePort('SMTP_PORT'),
  secure: process.env.SMTP_SECURE === 'true',
  user: process.env.SMTP_USER || undefined,
  pass: process.env.SMTP_PASS || undefined,
  from: required('EMAIL_FROM'),
}));
