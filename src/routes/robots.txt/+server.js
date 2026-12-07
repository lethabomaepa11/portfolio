const siteUrl = 'https://lethabomaepa.netlify.app';

export const GET = () =>
	new Response(
		`User-agent: *\nAllow: /\nDisallow: /editor\nDisallow: /api\nSitemap: ${siteUrl}/sitemap.xml\n`,
		{
			headers: { 'Content-Type': 'text/plain; charset=utf-8' }
		}
	);
