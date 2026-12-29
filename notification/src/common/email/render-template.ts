import { readFileSync } from 'fs';
import Handlebars from 'handlebars';

const cache = new Map<string, HandlebarsTemplateDelegate>();

export const renderTemplate = (
  filePath: string,
  placeholders: object,
): string => {
  let template = cache.get(filePath);
  if (!template) {
    template = Handlebars.compile(readFileSync(filePath, 'utf8'));
    cache.set(filePath, template);
  }
  return template(placeholders);
};
