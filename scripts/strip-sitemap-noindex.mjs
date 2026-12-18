import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const NOINDEX_URL_PATTERN = /<url>\s*<loc>https?:\/\/[^/<]+\/search\/?<\/loc>[\s\S]*?<\/url>\s*/gi;

export function stripSitemapNoindex(xml) {
	return xml.replace(NOINDEX_URL_PATTERN, '');
}

function main() {
	const sitemapPath = 'dist/sitemap-0.xml';
	if (!existsSync(sitemapPath)) {
		return;
	}
	const original = readFileSync(sitemapPath, 'utf8');
	const updated = stripSitemapNoindex(original);
	if (updated !== original) {
		writeFileSync(sitemapPath, updated, 'utf8');
		console.log(`Removed noindex /search/ entry from ${sitemapPath}`);
	}
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
	main();
}
