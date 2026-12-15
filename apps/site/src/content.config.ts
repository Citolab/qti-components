import { defineCollection } from 'astro:content';
import { docsLoader } from '@astrojs/starlight/loaders';
import { docsSchema } from '@astrojs/starlight/schema';

import { withApiReference } from './api-loader';

export const collections = {
  docs: defineCollection({
    loader: withApiReference(docsLoader()),
    schema: docsSchema()
  })
};
