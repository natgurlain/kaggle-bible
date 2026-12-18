import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import { satteri } from '@astrojs/markdown-satteri';
import claimReferenceLinks from './src/markdown/claim-reference-links.js';

export default defineConfig({
	site: 'https://kaggle-bible.vercel.app',
	markdown: {
		processor: satteri({ mdastPlugins: [claimReferenceLinks] }),
	},
	integrations: [
		starlight({
			title: 'Kaggle Bible',
			customCss: ['./src/styles/theme.css'],
			components: {
				Header: './src/components/DocsHeader.astro',
				Footer: './src/components/DocsFooter.astro',
			},
			favicon: '/favicon.svg',
			head: [
				{ tag: 'link', attrs: { rel: 'preconnect', href: 'https://fonts.googleapis.com' } },
				{ tag: 'link', attrs: { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' } },
				{ tag: 'link', attrs: { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;600&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap' } },
				{ tag: 'meta', attrs: { property: 'og:image', content: 'https://kaggle-bible.vercel.app/og-image.png' } },
				{ tag: 'meta', attrs: { property: 'og:image:width', content: '1200' } },
				{ tag: 'meta', attrs: { property: 'og:image:height', content: '630' } },
				{ tag: 'meta', attrs: { property: 'og:image:alt', content: 'Kaggle Bible: learn from what Kaggle competitors actually tried.' } },
				{ tag: 'meta', attrs: { name: 'twitter:image', content: 'https://kaggle-bible.vercel.app/og-image.png' } },
				{ tag: 'meta', attrs: { name: 'twitter:image:alt', content: 'Kaggle Bible: learn from what Kaggle competitors actually tried.' } },
			],
			social: [
				{
					icon: 'github',
					label: 'GitHub',
					href: 'https://github.com/natgurlain/kaggle-bible',
				},
			],
			editLink: {
				baseUrl: 'https://github.com/natgurlain/kaggle-bible/edit/main/',
			},
			sidebar: [
				{
					label: 'Start here',
					items: [
						{ label: 'Start here', slug: 'start' },
						{ label: 'Beginner → advanced path', slug: 'path' },
					],
				},
				{
					label: 'Browse',
					items: [
						{ label: 'Competition catalog', link: '/competitions/' },
						{ label: 'Best practices', slug: 'practices' },
						{ label: 'Learning projects', slug: 'exercises' },
						{ label: 'Milestones', slug: 'milestones' },
					],
				},
				{
					label: 'Toolkit',
					items: [
						{ label: 'Competition advisor', link: '/advisor/' },
						{ label: 'What didn’t work', link: '/failed-experiments/' },
						{ label: 'Metric encyclopedia', link: '/metrics/' },
						{ label: 'Technique matrix', link: '/techniques/' },
						{ label: 'Playgrounds', link: '/playgrounds/' },
					],
				},
				{
					label: 'Syntheses',
					items: [
						{ label: 'When the public LB lies', slug: 'guides/when-public-lb-lies' },
						{ label: 'Open-set retrieval', slug: 'guides/open-set-retrieval' },
						{ label: 'Weak-label audio', slug: 'guides/weak-label-audio' },
						{ label: 'LLM-era Kaggle', slug: 'guides/llm-era-kaggle' },
					],
				},
				{
					label: 'Project',
					items: [
						{ label: 'About the project', slug: 'about' },
						{ label: 'Contribute', slug: 'contribute' },
					],
				},
			],
		}),
	],
});
