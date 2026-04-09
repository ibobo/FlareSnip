import { Shorturl } from "../types";

export default function generateRedirectsFile(shorturls: Shorturl[]): string {
  // Generate _redirects file format for Cloudflare Pages
  // Include ID in comment for tracking across sessions
  const redirects = shorturls
    .map((item) => `/${item.shorturl} ${item.fullUrl} 302 # id:${item.id}`)
    .join("\n");

  return `# Shorturl redirects generated on ${new Date().toISOString()}\n# Format: /shorturl target-url status-code # id:uuid\n\n${redirects}`;
}
