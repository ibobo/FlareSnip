import React, { useState } from 'react';
import { Edit2, Trash2, ExternalLink, Copy, Download, Search, Github } from 'lucide-react';
import { Shorturl } from '../types';

interface ShorturlListProps {
  shorturls: Shorturl[];
  onEdit: (shorturl: Shorturl) => void;
  onDelete: (id: string) => void;
  onExportRedirects: () => void;
  showGitHubSave?: boolean;
  onSaveToGitHub?: () => void;
  isDirty?: boolean;
}

export default function ShorturlList({ 
  shorturls, 
  onEdit, 
  onDelete, 
  onExportRedirects, 
  showGitHubSave = false, 
  onSaveToGitHub,
  isDirty = false
}: ShorturlListProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [copySuccess, setCopySuccess] = useState<string | null>(null);

  const filteredShorturls = shorturls.filter(item =>
    item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.shorturl.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.fullUrl.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const copyToClipboard = async (text: string, type: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopySuccess(type);
      setTimeout(() => setCopySuccess(null), 2000);
    } catch (err) {
      console.error('Failed to copy: ', err);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (shorturls.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
        <div className="text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <ExternalLink className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No shorturls yet</h3>
          <p className="text-gray-500">Create your first shorturl using the form above.</p>
          {showGitHubSave && (
            <p className="text-sm text-gray-400 mt-2">
              Redirects will be saved to your GitHub repository.
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200">
      <div className="p-6 border-b border-gray-200">
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-semibold text-gray-900">
              Your Shorturls ({shorturls.length})
            </h2>
            {isDirty && (
              <span 
                className="w-2 h-2 bg-orange-500 rounded-full animate-pulse" 
                title="Unsaved changes"
              />
            )}
          </div>
          <div className="flex gap-2 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-64">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search shorturls..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <button
              onClick={onExportRedirects}
              className="px-3 py-2 bg-gray-100 hover:bg-gray-200 border border-gray-300 rounded-lg transition-colors flex items-center gap-2 whitespace-nowrap"
              title="Export _redirects file"
            >
              <Download className="w-4 h-4" />
              <span className="hidden sm:inline">Export</span>
            </button>
            {showGitHubSave && onSaveToGitHub && (
              <button
                onClick={onSaveToGitHub}
                disabled={!isDirty}
                className={`px-3 py-2 rounded-lg transition-all flex items-center gap-2 whitespace-nowrap ${
                  isDirty 
                    ? 'bg-orange-600 hover:bg-orange-700 text-white shadow-lg' 
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }`}
                title={isDirty ? 'Commit changes to GitHub' : 'No changes to commit'}
              >
                <Github className="w-4 h-4" />
                <span className="hidden sm:inline">
                  {isDirty ? 'Commit Changes' : 'No Changes'}
                </span>
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Name
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Short URL
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Full URL
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Created
              </th>
              <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {filteredShorturls.map((item) => (
              <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-medium text-gray-900">{item.name}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center gap-2">
                    <code className="text-sm bg-blue-50 text-blue-700 px-2 py-1 rounded">
                      /{item.shorturl}
                    </code>
                    <button
                     onClick={() => copyToClipboard(`${window.location.origin}/${item.shorturl}`, `short-${item.id}`)}
                      className="text-gray-400 hover:text-gray-600 transition-colors"
                      title="Copy shorturl"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                    {copySuccess === `short-${item.id}` && (
                      <span className="text-xs text-green-600">Copied!</span>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <div className="text-sm text-gray-900 truncate max-w-xs" title={item.fullUrl}>
                      {item.fullUrl}
                    </div>
                    <button
                     onClick={() => copyToClipboard(item.fullUrl, `full-${item.id}`)}
                      className="text-gray-400 hover:text-gray-600 transition-colors flex-shrink-0"
                      title="Copy full URL"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                    {copySuccess === `full-${item.id}` && (
                      <span className="text-xs text-green-600 flex-shrink-0">Copied!</span>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {formatDate(item.createdAt)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-center">
                  <div className="flex items-center justify-center gap-2">
                    <button
                      onClick={() => window.open(item.fullUrl, '_blank')}
                      className="text-gray-400 hover:text-blue-600 transition-colors"
                      title="Open URL"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onEdit(item)}
                      className="text-gray-400 hover:text-yellow-600 transition-colors"
                      title="Edit"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onDelete(item.id)}
                      className="text-gray-400 hover:text-red-600 transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      {filteredShorturls.length === 0 && searchTerm && (
        <div className="p-8 text-center">
          <p className="text-gray-500">No shorturls match your search.</p>
        </div>
      )}
    </div>
  );
}
