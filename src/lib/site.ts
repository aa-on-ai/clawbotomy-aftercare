const configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL;

export const SITE_URL = new URL(configuredSiteUrl || 'http://localhost:3000');
