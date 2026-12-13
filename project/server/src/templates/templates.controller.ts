import type { Hono } from 'hono';

import type { TemplatesService } from './templates.service';

export const templatesController = (app: Hono, templates: TemplatesService) => {
  app.get('/templates', c => c.json({ templates: templates.list() }));
};
