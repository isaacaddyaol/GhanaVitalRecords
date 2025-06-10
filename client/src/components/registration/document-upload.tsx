
import React, { useState, useCallback } from 'react';
import { Upload, X, FileText, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { apiRequest } from '@/lib/queryClient';

interface DocumentFile {
  name: string;
  type: string;
  size: number;
  url: string;
}

interface DocumentUploadProps {
  onDocumentsChange: (documents: DocumentFile[]) => void;
  error?: string;
}

export function DocumentUpload({ onDocumentsChange, error }: DocumentUploadProps) {
  const [documents, setDocuments] = useState<DocumentFile[]>([]);
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const handleFiles = useCallback(async (files: FileList) => {
    if (files.length + documents.length > 5) {
      alert('Maximum 5 documents allowed');
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      Array.from(files).forEach(file => {
        formData.append('documents', file);
      });

      const response = await apiRequest('POST', '/api/upload', formData, {
        'Content-Type': undefined // Let browser set content type for FormData
      });
      
      const result = await response.json();
      const newDocuments = [...documents, ...result.files];
      setDocuments(newDocuments);
      onDocumentsChange(newDocuments);
    } catch (error) {
      console.error('Upload error:', error);
      alert('Failed to upload files');
    } finally {
      setUploading(false);
    }
  }, [documents, onDocumentsChange]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFiles(e.dataTransfer.files);
    }
  }, [handleFiles]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
  }, []);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFiles(e.target.files);
    }
  }, [handleFiles]);

  const removeDocument = (index: number) => {
    const newDocuments = documents.filter((_, i) => i !== index);
    setDocuments(newDocuments);
    onDocumentsChange(newDocuments);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">Required Documents</h3>
        <span className="text-sm text-gray-500">
          {documents.length}/5 files uploaded (3-5 required)
        </span>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <Card 
        className={`border-2 border-dashed transition-colors ${
          dragActive 
            ? 'border-ghana-red bg-red-50' 
            : 'border-gray-300 hover:border-gray-400'
        }`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
      >
        <CardContent className="p-8 text-center">
          <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <p className="text-lg font-medium text-gray-900 mb-2">
            Upload Supporting Documents
          </p>
          <p className="text-sm text-gray-500 mb-4">
            Drag and drop files here, or click to select files
          </p>
          <p className="text-xs text-gray-400 mb-4">
            Supported formats: PDF, JPG, PNG, DOC, DOCX (Max 5MB each)
          </p>
          <input
            type="file"
            multiple
            accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
            onChange={handleFileInput}
            className="hidden"
            id="document-upload"
            disabled={uploading || documents.length >= 5}
          />
          <Button
            asChild
            variant="outline"
            disabled={uploading || documents.length >= 5}
            className="cursor-pointer"
          >
            <label htmlFor="document-upload">
              {uploading ? 'Uploading...' : 'Select Files'}
            </label>
          </Button>
        </CardContent>
      </Card>

      {documents.length > 0 && (
        <div className="space-y-2">
          <h4 className="font-medium text-gray-900">Uploaded Documents</h4>
          {documents.map((doc, index) => (
            <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-3">
                <FileText className="h-5 w-5 text-gray-500" />
                <div>
                  <p className="text-sm font-medium text-gray-900">{doc.name}</p>
                  <p className="text-xs text-gray-500">{formatFileSize(doc.size)}</p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => removeDocument(index)}
                className="text-red-600 hover:text-red-800"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
      )}

      <div className="text-sm text-gray-600 bg-blue-50 p-3 rounded-lg">
        <p className="font-medium mb-1">Required Documents May Include:</p>
        <ul className="list-disc list-inside space-y-1 text-xs">
          <li>Parent's identification documents (Ghana Card, Passport)</li>
          <li>Birth notification from hospital/clinic</li>
          <li>Medical certificate or hospital record</li>
          <li>Witness statements or affidavits</li>
          <li>Marriage certificate (if applicable)</li>
        </ul>
      </div>
    </div>
  );
}
