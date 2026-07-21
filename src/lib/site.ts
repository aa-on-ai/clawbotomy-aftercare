type SiteEnvironment = 'development' | 'production' | 'test';

export function resolveSiteOrigin(
  configuredSiteUrl: string | undefined,
  environment: SiteEnvironment = process.env.NODE_ENV as SiteEnvironment,
): URL {
  if (!configuredSiteUrl) {
    if (environment === 'production') {
      throw new Error('NEXT_PUBLIC_SITE_URL is required for production builds');
    }
    return new URL('http://localhost:3000');
  }

  let url: URL;
  try {
    url = new URL(configuredSiteUrl);
  } catch {
    throw new Error('NEXT_PUBLIC_SITE_URL must be an absolute HTTPS origin');
  }
  const authority = configuredSiteUrl.slice(configuredSiteUrl.indexOf('//') + 2).split('/')[0];
  const hasExplicitPort = /:\d+$/.test(authority);
  if (
    url.protocol !== 'https:'
    || url.username
    || url.password
    || url.port
    || hasExplicitPort
    || url.pathname !== '/'
    || url.search
    || url.hash
  ) {
    throw new Error('NEXT_PUBLIC_SITE_URL must be a clean HTTPS origin without credentials, port, path, query, or fragment');
  }
  return url;
}

export const SITE_URL = resolveSiteOrigin(process.env.NEXT_PUBLIC_SITE_URL);
