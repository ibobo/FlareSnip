import React, { useState, useEffect } from 'react';
import { RefreshCw, Save, X, Link, Globe, Tag } from 'lucide-react';
import { FormData, ValidationErrors, Shorturl } from '../types';
import { generateUniqueShorturl, isValidShorturlCharacters } from '../utils/shorturlGenerator';
import { isValidUrl, extractDomainName, ensureHttpProtocol } from '../utils/urlUtils';

interface ShorturlFormProps {
  existingShorturls: string[];
  onSubmit: (data: FormData) => void;
  onCancel?: () => void;
  editData?: Shorturl | null;
  isEditing?: boolean;
}

export default function ShorturlForm({ 
  existingShorturls, 
  onSubmit, 
  onCancel, 
  editData, 
  isEditing = false 
}: ShorturlFormProps) {
  const [formData, setFormData] = useState<FormData>({
    shorturl: '',
    fullUrl: '',
    name: ''
  });
  
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isEditing && editData) {
      setFormData({
        shorturl: editData.shorturl,
        fullUrl: editData.fullUrl,
        name: editData.name
      });
    } else {
      // Auto-generate shorturl on form load for new entries
      generateNewShorturl();
    }
  }, [isEditing, editData]);

  const generateNewShorturl = () => {
    const newShorturl = generateUniqueShorturl(existingShorturls);
    setFormData(prev => ({ ...prev, shorturl: newShorturl }));
    setErrors(prev => ({ ...prev, shorturl: undefined }));
  };

  const handleFullUrlChange = (url: string) => {
    const processedUrl = ensureHttpProtocol(url);
    const domainName = extractDomainName(processedUrl);
    
    setFormData(prev => ({
      ...prev,
      fullUrl: url,
      name: domainName || prev.name
    }));
    
    setErrors(prev => ({ 
      ...prev, 
      fullUrl: undefined,
      name: undefined 
    }));
  };

  const validateForm = (): boolean => {
    const newErrors: ValidationErrors = {};

    if (!formData.shorturl.trim()) {
      newErrors.shorturl = 'Shorturl is required';
    } else if (!isValidShorturlCharacters(formData.shorturl)) {
      newErrors.shorturl = 'Only lowercase letters, numbers, underscores, and hyphens allowed';
    } else if (formData.shorturl === 'admin') {
      newErrors.shorturl = 'Cannot use "admin" as shorturl';
    } else if (!isEditing && existingShorturls.includes(formData.shorturl)) {
      newErrors.shorturl = 'This shorturl already exists';
    }

    if (!formData.fullUrl.trim()) {
      newErrors.fullUrl = 'Full URL is required';
    } else if (!isValidUrl(ensureHttpProtocol(formData.fullUrl))) {
      newErrors.fullUrl = 'Please enter a valid URL';
    }

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setIsSubmitting(true);
    
    try {
      await new Promise(resolve => setTimeout(resolve, 500)); // Simulate async operation
      onSubmit(formData);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
          <Link className="w-5 h-5 text-blue-600" />
          {isEditing ? 'Edit Shorturl' : 'Create New Shorturl'}
        </h2>
        {isEditing && onCancel && (
          <button
            onClick={onCancel}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="shorturl" className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
            <Link className="w-4 h-4" />
            Short URL
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              id="shorturl"
              value={formData.shorturl}
              onChange={(e) => setFormData(prev => ({ ...prev, shorturl: e.target.value.toLowerCase() }))}
              className={`flex-1 px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-shadow ${
                errors.shorturl ? 'border-red-300' : 'border-gray-300'
              }`}
              placeholder="my_awesome_link"
            />
            <button
              type="button"
              onClick={generateNewShorturl}
              className="px-3 py-2 bg-gray-100 hover:bg-gray-200 border border-gray-300 rounded-lg transition-colors flex items-center gap-2"
              title="Generate new shorturl"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
          {errors.shorturl && (
            <p className="mt-1 text-sm text-red-600">{errors.shorturl}</p>
          )}
          <p className="mt-1 text-xs text-gray-500">
            Only lowercase letters, numbers, underscores, and hyphens allowed
          </p>
        </div>

        <div>
          <label htmlFor="fullUrl" className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
            <Globe className="w-4 h-4" />
            Full URL
          </label>
          <input
            type="text"
            id="fullUrl"
            value={formData.fullUrl}
            onChange={(e) => handleFullUrlChange(e.target.value)}
            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-shadow ${
              errors.fullUrl ? 'border-red-300' : 'border-gray-300'
            }`}
            placeholder="https://example.com/very/long/url"
          />
          {errors.fullUrl && (
            <p className="mt-1 text-sm text-red-600">{errors.fullUrl}</p>
          )}
        </div>

        <div>
          <label htmlFor="name" className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
            <Tag className="w-4 h-4" />
            Name
          </label>
          <input
            type="text"
            id="name"
            value={formData.name}
            onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-shadow ${
              errors.name ? 'border-red-300' : 'border-gray-300'
            }`}
            placeholder="Friendly name for this URL"
          />
          {errors.name && (
            <p className="mt-1 text-sm text-red-600">{errors.name}</p>
          )}
          <p className="mt-1 text-xs text-gray-500">
            Auto-populated from domain name, but can be customized
          </p>
        </div>

        <div className="flex gap-3 pt-4 border-t border-gray-200">
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
          >
            <Save className="w-4 h-4" />
            {isSubmitting ? 'Saving...' : (isEditing ? 'Update' : 'Create')}
          </button>
          {isEditing && onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
          )}
        </div>
      </form>
    </div>
  );
}