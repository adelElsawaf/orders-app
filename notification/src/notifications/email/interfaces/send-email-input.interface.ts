import { EmailTemplate } from '../templates/enums/email-template.enum';
import { EmailTemplatePlaceholders } from '../templates/interfaces/email-template-placeholders.interface';

export interface SendEmailInput<T extends EmailTemplate> {
  to: string;
  subject: string;
  template: T;
  placeholders: EmailTemplatePlaceholders[T];
}
