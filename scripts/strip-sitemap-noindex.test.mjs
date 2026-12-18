import assert from 'node:assert/strict';
import test from 'node:test';
import { stripSitemapNoindex } from './strip-sitemap-noindex.mjs';

test('stripSitemapNoindex removes /search/ and /search entries while preserving other URLs', () => {
	const input = [
		'<?xml version="1.0" encoding="UTF-8"?>',
		'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
		'<url><loc>https://kaggle-bible.vercel.app/</loc></url>',
		'<url><loc>https://kaggle-bible.vercel.app/search/</loc></url>',
		'<url><loc>https://kaggle-bible.vercel.app/competitions/</loc></url>',
		'<url><loc>https://kaggle-bible.vercel.app/search</loc><lastmod>2026-12-01</lastmod></url>',
		'<url><loc>https://kaggle-bible.vercel.app/practices/</loc></url>',
		'</urlset>',
	].join('\n');

	const output = stripSitemapNoindex(input);
	assert.doesNotMatch(output, /\/search\/?<\/loc>/);
	assert.match(output, /<loc>https:\/\/kaggle-bible\.vercel\.app\/<\/loc>/);
	assert.match(output, /<loc>https:\/\/kaggle-bible\.vercel\.app\/competitions\/<\/loc>/);
	assert.match(output, /<loc>https:\/\/kaggle-bible\.vercel\.app\/practices\/<\/loc>/);
});

test('stripSitemapNoindex leaves non-search URLs containing search substring untouched', () => {
	const input = '<urlset><url><loc>https://kaggle-bible.vercel.app/guides/hybrid-search/</loc></url><url><loc>https://kaggle-bible.vercel.app/competitions/foo/search/</loc></url></urlset>';
	assert.equal(stripSitemapNoindex(input), input);
});
