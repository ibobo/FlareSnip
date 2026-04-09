interface CloudflareEnv {
  GITHUB_CLIENT_ID: string;
  GITHUB_CLIENT_SECRET: string;
}

declare namespace Cloudflare {
  interface Env extends CloudflareEnv {}
}