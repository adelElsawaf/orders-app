import { join } from 'path';

import { renderTemplate } from '../../common/email/render-template';
import { EmailTemplate } from './enums/email-template.enum';
import { EmailTemplatePlaceholders } from './interfaces/email-template-placeholders.interface';

export const renderEmailTemplate = <T extends EmailTemplate>(
  template: T,
  placeholders: EmailTemplatePlaceholders[T],
): string => renderTemplate(join(__dirname, template), placeholders);
