import { useState, useEffect, useMemo } from 'react';
import { toast } from 'sonner';
import ErrorBoundary from '../components/error/ErrorBoundary';
import ComponentErrorFallback from '../components/error/ComponentErrorFallback';
import DocumentUpload from '../components/documents/DocumentUpload';
import DocumentList from '../components/documents/DocumentList';
import ChatInterface from '../components/chat/ChatInterface';
import { documentAPI } from '../services/api';
import type{ Document } from '../types';

function Dashboard() {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Fetch docs on mount
  useEffect(() => {
    fetchDocuments();
  }, []);

  const fetchDocuments = async () => {
    try {

        setIsLoading(true);
        const docs = await documentAPI.getAll();

        // TODO: DELETE -- DEBUG LOGGING
        console.log('DEBUG -- API normalized docs: ', docs);
        console.log('DEBUG -- Is array? ', Array.isArray(docs));

        setDocuments(docs);

    } catch (error) {
        console.error('Failed to fetch documents:', error);
        setDocuments([]);
        toast.error('Failed to fetch documents. Please try again.');
    } finally {
        setIsLoading(false);
    }
  };

  // handler passed down to DocumentUpload
  const handleUploadSuccess = () => {
    fetchDocuments(); // refresh list
    toast.success('Document uploaded successfully!');
  };

  // Handler passed down to DocumentList
  const handleDeleteDocument = async (id: string) => {
    try {
        await documentAPI.delete(id);
        toast.success('Document deleted successfully!');
        fetchDocuments(); //refresh list
    } catch (error) {
        console.error('Failed to delete document: ', error);
        toast.error('Failed to delete document. Please try again.');
    }
  };

  const documentIds = useMemo(() => {
    if (!documents || !Array.isArray(documents)) {
      console.warn('documents is not an array: ', documents);
      return [];
    }
    return documents.map((d) => d.id);
  }, [documents]);

  const hasDocuments = useMemo(() => {
    return Array.isArray(documents) && documents.length > 0;
  }, [documents]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            ClonebookLM Document Chat
          </h1>
          <p className="text-gray-600">
            Upload documents and chat with your knowledge base
          </p>
        </div>

        {/* Main Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[90vh]">
          {/* Left Column: Document Management */}
          <div className="lg:col-span-1 space-y-6 overflow-y-auto pb-8">
            <ErrorBoundary
              fallback={
                <ComponentErrorFallback
                  error={new Error('Document upload failed')}
                  resetError={() => window.location.reload()}
                  componentName="Document Upload"
                />
              }
            >
              <DocumentUpload onUploadSuccess={handleUploadSuccess} />
            </ErrorBoundary>

            <ErrorBoundary
              fallback={
                <ComponentErrorFallback
                  error={new Error('Document list failed to load')}
                  resetError={() => window.location.reload()}
                  componentName="Document List"
                />
              }
            >
              <DocumentList
                documents={documents}
                onDelete={handleDeleteDocument}
                isLoading={isLoading}
              />
            </ErrorBoundary>
          </div>

          {/* Right Column: Chat Interface */}
          <div className="lg:col-span-2 flex flex-col h-full">
            <ErrorBoundary
              fallback={
                <ComponentErrorFallback 
                  error={new Error('Chat interface failed to load')}
                  resetError={() => window.location.reload()}
                  componentName="Chat Interface"
                />
              }
            >
            <ChatInterface 
                documentIds={documentIds}
                hasDocuments={hasDocuments}
              />
            </ErrorBoundary>
          </div>
        </div>
      </div>
    </div>
  );  

}

export default Dashboard;