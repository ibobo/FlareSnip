import React, { useState, useEffect, useCallback } from "react";
import { Plus, X, CheckCircle, AlertCircle, Github } from "lucide-react";
import { Shorturl, FormData } from "../types";
import { ensureHttpProtocol } from "../utils/urlUtils";
import { GitHubService } from "../utils/github";
import generateRedirectsFile from "../utils/generateRedirectsFile";
import ShorturlForm from "./ShorturlForm";
import ShorturlList from "./ShorturlList";
import GitHubAuth from "./GitHubAuth";
import { APP_NAME } from "../const";

type NotificationType = "success" | "error";

interface Notification {
  type: NotificationType;
  message: string;
}

export default function AdminPanel() {
  // Data state
  const [shorturls, setShorturls] = useState<Shorturl[]>([]);
  const [initialShorturls, setInitialShorturls] = useState<Shorturl[]>([]);
  
  // Dirty tracking
  const [isDirty, setIsDirty] = useState(false);
  
  // UI state
  const [showForm, setShowForm] = useState(true);
  const [editingShorturl, setEditingShorturl] = useState<Shorturl | null>(null);
  const [notification, setNotification] = useState<Notification | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  // GitHub state
  const [githubService] = useState(() => new GitHubService());
  const [isGitHubAuthenticated, setIsGitHubAuthenticated] = useState(false);

  // Check GitHub authentication status
  useEffect(() => {
    setIsGitHubAuthenticated(githubService.isAuthenticated());
  }, [githubService]);

  // Load data from GitHub when authenticated
  useEffect(() => {
    const loadData = async () => {
      if (isGitHubAuthenticated) {
        try {
          setIsLoading(true);
          const data = await githubService.loadRedirectsFromGitHub();
          setShorturls(data);
          setInitialShorturls(JSON.parse(JSON.stringify(data)));
          
          if (data.length > 0) {
            setShowForm(false);
          }
        } catch (error) {
          console.error("Failed to load from GitHub:", error);
          showNotification("error", "Failed to load redirects from GitHub");
        } finally {
          setIsLoading(false);
        }
      } else {
        setIsLoading(false);
      }
    };
    
    loadData();
  }, [githubService, isGitHubAuthenticated]);

  // Calculate dirty state whenever shorturls or initialShorturls change
  useEffect(() => {
    const isDifferent = JSON.stringify(shorturls) !== JSON.stringify(initialShorturls);
    setIsDirty(isDifferent);
  }, [shorturls, initialShorturls]);

  // Beforeunload protection - warn user about unsaved changes
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault();
        e.returnValue = "";
        return "";
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty]);

  const showNotification = (type: NotificationType, message: string) => {
    setNotification({ type, message });
  };

  const handleCreateShorturl = (formData: FormData) => {
    try {
      const now = new Date();
      const newShorturl: Shorturl = {
        id: crypto.randomUUID(),
        shorturl: formData.shorturl,
        fullUrl: ensureHttpProtocol(formData.fullUrl),
        name: formData.name,
        createdAt: now.toISOString(),
        updatedAt: now.toISOString(),
      };

      const updatedShorturls = [...shorturls, newShorturl];
      setShorturls(updatedShorturls);

      setShowForm(false);
      showNotification("success", "Shorturl created! Commit to save to GitHub.");
    } catch (error) {
      console.error("Failed to create shorturl:", error);
      showNotification("error", "Failed to create shorturl. Please try again.");
    }
  };

  const handleUpdateShorturl = (formData: FormData) => {
    if (!editingShorturl) return;

    try {
      const updatedShorturls = shorturls.map((item) =>
        item.id === editingShorturl.id
          ? {
              ...item,
              shorturl: formData.shorturl,
              fullUrl: ensureHttpProtocol(formData.fullUrl),
              name: formData.name,
              updatedAt: new Date().toISOString(),
            }
          : item
      );

      setShorturls(updatedShorturls);
      setEditingShorturl(null);
      showNotification("success", "Shorturl updated! Commit to save to GitHub.");
    } catch (error) {
      console.error("Failed to update shorturl:", error);
      showNotification("error", "Failed to update shorturl. Please try again.");
    }
  };

  const handleEditShorturl = (shorturl: Shorturl) => {
    setEditingShorturl(shorturl);
    setShowForm(false);
  };

  const handleDeleteShorturl = (id: string) => {
    if (window.confirm("Are you sure you want to delete this shorturl?")) {
      try {
        const updatedShorturls = shorturls.filter((item) => item.id !== id);
        setShorturls(updatedShorturls);
        showNotification("success", "Shorturl deleted! Commit to save to GitHub.");
      } catch (error) {
        console.error("Failed to delete shorturl:", error);
        showNotification(
          "error",
          "Failed to delete shorturl. Please try again."
        );
      }
    }
  };

  const handleExportRedirects = () => {
    try {
      const redirectsContent = generateRedirectsFile(shorturls);
      const blob = new Blob([redirectsContent], { type: "text/plain" });
      const url = URL.createObjectURL(blob);

      const a = document.createElement("a");
      a.href = url;
      a.download = "_redirects";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      showNotification("success", "_redirects file downloaded successfully!");
    } catch (error) {
      console.error("Failed to export _redirects file:", error);
      showNotification("error", "Failed to export _redirects file.");
    }
  };

  const handleSaveToGitHub = async () => {
    try {
      await githubService.saveRedirectsFile(shorturls);
      setInitialShorturls(JSON.parse(JSON.stringify(shorturls)));
      setIsDirty(false);
      showNotification("success", "Changes committed to GitHub successfully!");
    } catch (error) {
      console.error("Failed to save to GitHub:", error);
      showNotification(
        "error",
        error instanceof Error ? error.message : "Failed to commit to GitHub"
      );
    }
  };

  const handleGitHubAuthChange = useCallback((authenticated: boolean) => {
    setIsGitHubAuthenticated(authenticated);
    if (!authenticated) {
      setShorturls([]);
      setInitialShorturls([]);
    }
  }, []);

  const existingShorturls = shorturls
    .filter((item) => (editingShorturl ? item.id !== editingShorturl.id : true))
    .map((item) => item.shorturl);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex items-center gap-3 text-gray-600">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
          <span className="text-lg">Loading from GitHub...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-gray-900">
                {APP_NAME} Admin
              </h1>
              {isDirty && (
                <span
                  className="w-2.5 h-2.5 bg-orange-500 rounded-full animate-pulse"
                  title="Unsaved changes"
                />
              )}
              {isGitHubAuthenticated && (
                <div className="flex items-center gap-1 bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs font-medium">
                  <Github className="w-3 h-3" />
                  Connected
                </div>
              )}
            </div>
            <div className="flex items-center gap-2">
              {!showForm && !editingShorturl && (
                <button
                  onClick={() => setShowForm(true)}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  New Shorturl
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* GitHub Authentication Section */}
        <div className="mb-8 bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Github className="w-5 h-5" />
            GitHub Integration
          </h2>
          <GitHubAuth
            githubService={githubService}
            onAuthChange={handleGitHubAuthChange}
            onSaveToGitHub={isGitHubAuthenticated && isDirty ? handleSaveToGitHub : undefined}
            isDirty={isDirty}
          />
        </div>

        {/* Notification */}
        {notification && (
          <div
            className={`mb-6 p-4 rounded-lg border flex items-start gap-3 ${
              notification.type === "success"
                ? "bg-green-50 border-green-200 text-green-800"
                : "bg-red-50 border-red-200 text-red-800"
            }`}
          >
            {notification.type === "success" ? (
              <CheckCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            )}
            <span className="whitespace-pre-line">{notification.message}</span>
            <button
              onClick={() => setNotification(null)}
              className="ml-auto text-current hover:opacity-70"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {isGitHubAuthenticated && (
          <div className="space-y-8">
            {/* Form Section */}
            {(showForm || editingShorturl) && (
              <ShorturlForm
                existingShorturls={existingShorturls}
                onSubmit={
                  editingShorturl ? handleUpdateShorturl : handleCreateShorturl
                }
                onCancel={() => {
                  setShowForm(false);
                  setEditingShorturl(null);
                }}
                editData={editingShorturl}
                isEditing={!!editingShorturl}
              />
            )}

            {/* List Section */}
            <ShorturlList
              shorturls={shorturls}
              onEdit={handleEditShorturl}
              onDelete={handleDeleteShorturl}
              onExportRedirects={handleExportRedirects}
              showGitHubSave={isGitHubAuthenticated}
              onSaveToGitHub={handleSaveToGitHub}
              isDirty={isDirty}
            />
          </div>
        )}
      </main>
    </div>
  );
}