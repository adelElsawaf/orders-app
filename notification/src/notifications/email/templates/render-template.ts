import { readFileSync } from 'fs';
import Handlebars from 'handlebars';
import { join } from 'path';

const cache = new Map<string, HandlebarsTemplateDelegate>();

export const renderTemplate = (name: string, placeholders: object): string => {
  let template = cache.get(name);
  if (!template) {
    template = Handlebars.compile(readFileSync(join(__dirname, name), 'utf8'));
    cache.set(name, template);
  }
  return template(placeholders);
};
