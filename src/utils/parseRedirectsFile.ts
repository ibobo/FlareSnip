import { Shorturl } from "../types";

/**
 * Parse a Cloudflare Pages _redirects file into Shorturl objects.
 * Expected format: /shorturl target-url status-code # id:uuid
 * The ID is stored in a comment to enable tracking across sessions.
 */
export function parseRedirectsFile(content: string): Shorturl[] {
  const lines = content.split('\n');
  const shorturls: Shorturl[] = [];
  const now = new Date().toISOString();
  
  for (const line of lines) {
    const trimmed = line.trim();
    
    // Skip empty lines and full-line comments
    if (!trimmed || trimmed.startsWith('#')) continue;
    
    // Parse format: /shorturl https://example.com 302 # id:abc123-name
    // The ID comment is optional for backward compatibility
    const match = trimmed.match(/^\/([^\s]+)\s+(\S+)\s+(\d+)(?:\s+#\s*id:([^\s]+))?$/);
    
    if (match) {
      const [, shorturl, fullUrl, , idFromComment] = match;
      
      // Generate a new ID if not found in comment, or use the one from comment
      const id = idFromComment || crypto.randomUUID();
      
      shorturls.push({
        id,
        shorturl,
        fullUrl,
        name: shorturl, // Default name from shorturl value
        createdAt: now,
        updatedAt: now,
      });
    }
  }
  
  return shorturls;
}
