import { Octokit } from "@octokit/rest";
import { GitHubUser, Shorturl } from "../types";
import generateRedirectsFile from "./generateRedirectsFile";
import { parseRedirectsFile } from "./parseRedirectsFile";
import config from "../flaresnip.config";

const CLIENT_ID = import.meta.env.VITE_GITHUB_CLIENT_ID;
const REDIRECT_URI = `${window.location.origin}/auth/callback`;
const REDIRECTS_FILE_PATH = "public/_redirects";

function parseRepo(fullName: string): { owner: string; repo: string } {
  const parts = fullName.split("/");
  if (parts.length !== 2 || !parts[0] || !parts[1]) {
    throw new Error(`Invalid repository format: "${fullName}". Expected "owner/repo".`);
  }
  return { owner: parts[0], repo: parts[1] };
}

export class GitHubService {
  private octokit: Octokit | null = null;

  constructor() {
    const token = this.getStoredToken();
    if (token) {
      this.octokit = new Octokit({ auth: token });
    }
  }

  static isConfigured(): boolean {
    return !!CLIENT_ID;
  }

  static getConfig() {
    return config;
  }

  // OAuth2 Authentication
  initiateLogin(): void {
    if (!CLIENT_ID) {
      throw new Error(
        "GitHub OAuth is not configured. Set VITE_GITHUB_CLIENT_ID in your .env file."
      );
    }
    const scope = "repo user:email";
    const state = Math.random().toString(36).substring(2, 15);
    localStorage.setItem("github_oauth_state", state);

    const authUrl = `https://github.com/login/oauth/authorize?client_id=${CLIENT_ID}&redirect_uri=${encodeURIComponent(
      REDIRECT_URI
    )}&scope=${scope}&state=${state}`;
    window.location.href = authUrl;
  }

  async handleCallback(code: string, state: string): Promise<GitHubUser> {
    const storedState = localStorage.getItem("github_oauth_state");
    if (state !== storedState) {
      throw new Error("Invalid OAuth state");
    }
    localStorage.removeItem("github_oauth_state");

    const token = await this.exchangeCodeForToken(code);

    localStorage.setItem("github_token", token);
    this.octokit = new Octokit({ auth: token });

    return this.getCurrentUser();
  }

  private async exchangeCodeForToken(code: string): Promise<string> {
    const response = await fetch('/auth/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code }),
    });
    
    const data = await response.json();
    
    if (data.error) {
      throw new Error(data.error_description || data.error);
    }
    
    if (!data.access_token) {
      throw new Error('No access token received');
    }
    
    return data.access_token;
  }

  async getCurrentUser(): Promise<GitHubUser> {
    if (!this.octokit) throw new Error("Not authenticated");

    const { data } = await this.octokit.rest.users.getAuthenticated();
    return {
      login: data.login,
      name: data.name || data.login,
      avatar_url: data.avatar_url,
      email: data.email ?? undefined,
    };
  }

  async validateAccess(): Promise<string | null> {
    if (!this.octokit) return "Not authenticated.";

    const { owner, repo } = parseRepo(config.repo);

    try {
      const { data: repoData } = await this.octokit.rest.repos.get({ owner, repo });

      if (!repoData.permissions?.push) {
        return `You don't have write access to ${config.repo}. Ask the repository owner for push access.`;
      }
    } catch (error: any) {
      if (error.status === 404) {
        return `Repository "${config.repo}" not found. Check the repo name in flaresnip.config.ts, and make sure your OAuth app has access to it.`;
      }
      return `Error checking repository access: ${error.message}`;
    }

    try {
      await this.octokit.rest.repos.getBranch({
        owner,
        repo,
        branch: config.branch,
      });
    } catch (error: any) {
      if (error.status === 404) {
        return `Branch "${config.branch}" not found in ${config.repo}. Check the branch name in flaresnip.config.ts.`;
      }
      return `Error checking branch "${config.branch}": ${error.message}`;
    }

    return null;
  }

  // Load redirects from GitHub
  async loadRedirectsFromGitHub(): Promise<Shorturl[]> {
    if (!this.octokit) {
      throw new Error("Not authenticated");
    }

    const { owner, repo } = parseRepo(config.repo);

    try {
      const { data } = await this.octokit.rest.repos.getContent({
        owner,
        repo,
        path: REDIRECTS_FILE_PATH,
        ref: config.branch,
      });

      if ('content' in data && typeof data.content === 'string') {
        const content = decodeURIComponent(escape(atob(data.content)));
        return parseRedirectsFile(content);
      }
    } catch (error: any) {
      if (error.status === 404) {
        return [];
      }
      throw error;
    }
    
    return [];
  }

  // File Operations
  async saveRedirectsFile(shorturls: Shorturl[]): Promise<void> {
    if (!this.octokit) {
      throw new Error("Not authenticated");
    }

    const { owner, repo } = parseRepo(config.repo);
    const content = generateRedirectsFile(shorturls);
    const encodedContent = btoa(unescape(encodeURIComponent(content)));

    try {
      let sha: string | undefined;
      try {
        const { data } = await this.octokit.rest.repos.getContent({
          owner,
          repo,
          path: REDIRECTS_FILE_PATH,
          ref: config.branch,
        });

        if ("sha" in data) {
          sha = data.sha;
        }
      } catch (error) {
        // File doesn't exist, we'll create it
      }

      await this.octokit.rest.repos.createOrUpdateFileContents({
        owner,
        repo,
        path: REDIRECTS_FILE_PATH,
        message: `Update redirects - ${new Date().toISOString()}`,
        content: encodedContent,
        branch: config.branch,
        ...(sha && { sha }),
      });
    } catch (error) {
      console.error("Failed to save redirects file:", error);
      if (error instanceof Error && (error.message.includes("not accessible by integration") || error.message.includes("403"))) {
        throw new Error(
          `Write access denied to ${config.repo}. This can happen if:\n` +
          `• The GitHub OAuth App hasn't been approved for your organization — go to your org settings to approve it\n` +
          `• Your OAuth token doesn't have the 'repo' scope — revoke at github.com/settings/applications and re-authorize\n` +
          `• You don't have push access to this repository`
        );
      }
      throw new Error("Failed to save redirects to GitHub");
    }
  }

  // Utility methods
  isAuthenticated(): boolean {
    return !!this.getStoredToken();
  }

  private getStoredToken(): string | null {
    return localStorage.getItem("github_token");
  }

  logout(): void {
    localStorage.removeItem("github_token");
    this.octokit = null;
  }
}