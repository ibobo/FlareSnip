export function isValidUrl(urlString: string): boolean {
  try {
    new URL(urlString);
    return true;
  } catch {
    return false;
  }
}

export function extractDomainName(url: string): string {
  try {
    const urlObj = new URL(url);
    const hostname = urlObj.hostname;
    
    // Remove 'www.' prefix if present
    const withoutWww = hostname.replace(/^www\./, '');
    
    // Split by dots and get the second-level domain
    const parts = withoutWww.split('.');
    
    if (parts.length >= 2) {
      // For domains like 'google.com', return 'google'
      // For subdomains like 'mail.google.com', return 'google'
      return parts[parts.length - 2];
    }
    
    // Fallback to the whole hostname without www
    return withoutWww;
  } catch {
    return '';
  }
}

export function ensureHttpProtocol(url: string): string {
  if (!url.match(/^https?:\/\//)) {
    return `https://${url}`;
  }
  return url;
}