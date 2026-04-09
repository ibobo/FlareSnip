import React, { useState, useEffect } from 'react';
import { Github, LogOut, Save, AlertCircle } from 'lucide-react';
import { GitHubService } from '../utils/github';
import { GitHubUser } from '../types';
import config from '../flaresnip.config';

interface GitHubAuthProps {
  githubService: GitHubService;
  onAuthChange: (authenticated: boolean) => void;
  onSaveToGitHub?: () => void;
  isDirty?: boolean;
}

export default function GitHubAuth({ githubService, onAuthChange, onSaveToGitHub, isDirty = false }: GitHubAuthProps) {
  const [user, setUser] = useState<GitHubUser | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [accessError, setAccessError] = useState<string | null>(null);

  useEffect(() => {
    if (githubService.isAuthenticated()) {
      loadUserData();
    }

    const urlParams = new URLSearchParams(window.location.search);
    const code = urlParams.get('code');
    const state = urlParams.get('state');
    
    if (code && state) {
      handleOAuthCallback(code, state);
    }
  }, []);

  const loadUserData = async () => {
    try {
      setLoading(true);
      setError(null);
      setAccessError(null);
      const userData = await githubService.getCurrentUser();
      setUser(userData);
      onAuthChange(true);

      const err = await githubService.validateAccess();
      if (err) {
        setAccessError(err);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load user data');
      onAuthChange(false);
    } finally {
      setLoading(false);
    }
  };

  const handleOAuthCallback = async (code: string, state: string) => {
    try {
      setLoading(true);
      setError(null);
      setAccessError(null);
      
      window.history.replaceState({}, document.title, "/admin");
      window.dispatchEvent(new PopStateEvent('popstate'));
      
      const userData = await githubService.handleCallback(code, state);
      setUser(userData);
      onAuthChange(true);

      const err = await githubService.validateAccess();
      if (err) {
        setAccessError(err);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
      onAuthChange(false);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = () => {
    setError(null);
    setAccessError(null);
    if (!GitHubService.isConfigured()) {
      setError("GitHub OAuth is not configured. Set VITE_GITHUB_CLIENT_ID in your .env file.");
      return;
    }
    githubService.initiateLogin();
  };

  const handleLogout = () => {
    githubService.logout();
    setUser(null);
    setAccessError(null);
    onAuthChange(false);
  };

  if (loading) {
    return (
      <div className="flex items-center gap-2 text-gray-600">
        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
        <span>Loading...</span>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="space-y-4">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-start gap-2">
            <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
            <span className="whitespace-pre-line">{error}</span>
          </div>
        )}
        <button
          onClick={handleLogin}
          className="bg-gray-900 hover:bg-gray-800 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2"
        >
          <Github className="w-4 h-4" />
          Login with GitHub
        </button>
        <p className="text-sm text-gray-600">
          Connect your GitHub account to manage redirects in the <code className="bg-gray-100 px-1 rounded">{config.repo}</code> repository.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <img
            src={user.avatar_url}
            alt={user.name}
            className="w-8 h-8 rounded-full"
          />
          <div>
            <div className="font-medium text-gray-900">{user.name}</div>
            <div className="text-sm text-gray-500">@{user.login}</div>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="text-gray-400 hover:text-red-600 transition-colors"
          title="Logout"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>

      {accessError ? (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-start gap-2">
          <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
          <div className="whitespace-pre-line">{accessError}</div>
        </div>
      ) : (
        <div className={`border rounded-lg p-3 ${isDirty ? 'bg-orange-50 border-orange-200' : 'bg-green-50 border-green-200'}`}>
          <div className={`text-sm ${isDirty ? 'text-orange-800' : 'text-green-800'}`}>
            <strong>Repository:</strong> {config.repo}
          </div>
          <div className={`text-sm ${isDirty ? 'text-orange-700' : 'text-green-700'}`}>
            <strong>Branch:</strong> {config.branch}
          </div>
          {isDirty && (
            <div className="mt-2 text-xs text-orange-600">
              You have unsaved changes
            </div>
          )}
          {onSaveToGitHub && (
            <button
              onClick={onSaveToGitHub}
              disabled={!isDirty}
              className={`mt-2 px-3 py-1 rounded text-sm font-medium transition-colors flex items-center gap-1 ${
                isDirty
                  ? 'bg-orange-600 hover:bg-orange-700 text-white'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }`}
            >
              <Save className="w-3 h-3" />
              {isDirty ? 'Commit Changes' : 'No Changes'}
            </button>
          )}
        </div>
      )}
    </div>
  );
}