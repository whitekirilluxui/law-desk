// @ts-check
import { defineConfig } from 'astro/config';
import typograph from './scripts/typograph-integration.mjs';

export default defineConfig({
  output: 'static',
  trailingSlash: 'always',
  devToolbar: { enabled: false },
  build: { inlineStylesheets: 'always' },
  integrations: [typograph()],
});
