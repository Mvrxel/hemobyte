import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import starlight from '@astrojs/starlight';
import { guideLinks, sidebar } from './guides.mjs';

const site = 'https://hemobyte.dev';
export default defineConfig({
    site,
    output: 'static',
    markdown: { processor: unified({ remarkPlugins: [guideLinks] }) },
    integrations: [starlight({
        title: 'hemobyte',
        description: 'Embed a JavaScript engine, give scripts tools and resume from checkpoints.',
        favicon: '/assets/hemobyte-favicon.svg',
        head: [{ tag: 'meta', attrs: {
            property: 'og:image', content: new URL('/assets/hemobyte-card.png', site).href,
        } }],
        social: [{ icon: 'github', label: 'GitHub', href: 'https://github.com/Mvrxel/hemobyte' }],
        customCss: ['./src/fonts.css', './src/docs.css'],
        components: { SiteTitle: './src/Brand.astro' },
        sidebar,
    })],
});
