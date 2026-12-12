import { defineConfig } from 'astro/config'
import tailwindcss from '@tailwindcss/vite'
import react from '@astrojs/react'
import mdx from '@astrojs/mdx'
import sitemap from '@astrojs/sitemap'
import expressiveCode from 'astro-expressive-code'
import { unified } from '@astrojs/markdown-remark'
import { remarkPlugins, rehypePlugins } from './plugins'
import { SITE } from './src/config'

export default defineConfig({
  site: SITE.website,
  base: SITE.base,
  trailingSlash: 'always',
  redirects: {
    '/': '/blog/',
  },
  prefetch: {
    prefetchAll: true,
    defaultStrategy: 'viewport',
  },

  devToolbar: {
    enabled: !process.env.DEV_DISABLE_DEV_TOOLBAR,
  },
  vite: {
    plugins: [tailwindcss()],
    build: {
      chunkSizeWarningLimit: 1500,
    },

    server: process.env.DEV_HMR_HOST
      ? {
          hmr: {
            host: process.env.DEV_HMR_HOST,
            clientPort: Number(process.env.DEV_HMR_CLIENT_PORT) || undefined,
          },
        }
      : undefined,
  },
  markdown: {
    syntaxHighlight: false,
    processor: unified({
      remarkPlugins,
      rehypePlugins,
    }),
  },
  integrations: [expressiveCode(), mdx(), react(), sitemap()],
})
