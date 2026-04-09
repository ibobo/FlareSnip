export interface Shorturl {
  id: string;
  shorturl: string;
  fullUrl: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}

export interface FormData {
  shorturl: string;
  fullUrl: string;
  name: string;
}

export interface ValidationErrors {
  shorturl?: string;
  fullUrl?: string;
  name?: string;
}

export interface GitHubUser {
  login: string;
  name: string;
  avatar_url: string;
  email?: string;
}

export interface GitHubConfig {
  repo: string;
  branch: string;
}