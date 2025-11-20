import type { Document, DocumentUploadResponse, ChatRequest, ChatResponse } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';
// const isApiDoc = (d: any): d is Document =>
//     d && typeof d.id === 'string' && typeof d.filename === 'string';

// const mapToDocument = (d: Document): Document => ({

// })

async function fetchAPI<T>(
    endpoint: string,
    options?: RequestInit
): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;

    try {
        const response = await fetch(url, {
            ...options,
            headers: {
                ...options?.headers,
            },
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({
                detail: `HTTP Error status: ${response.status}`
            }));
            throw new Error(errorData.detail || `Request failed with status ${response.status}`);
        }

        return await response.json();

    } catch (error) {
        console.error('API request failed: ', error);
        throw error;
    }
}

// ============= Document API Calls ======================
export const documentAPI = {
    /**
     * Upload a document file
     */
    async upload(file: File): Promise<DocumentUploadResponse> {
        const formData = new FormData();
        formData.append('file', file);

        return fetchAPI<DocumentUploadResponse>('/api/documents/upload', {
            method: 'POST',
            body: formData,
        });
    },


    /**
     * Gets all documents uploaded to api
     */
    async getAll(): Promise<Document[]> {
        const data = await fetchAPI<unknown>('/api/documents');

        if (data == null) return [];

        if (Array.isArray(data)) {
            return data as Document[];
        }

        if (typeof data === 'object') {
            const obj = data as { documents?: unknown; items?: unknown };
            const fromDocuments = obj.documents;
            const fromItems = obj.items;

            if (Array.isArray(fromDocuments)) return fromDocuments as Document[];
            if (Array.isArray(fromItems)) return fromItems as Document[];
        }

        // if api returns {} when empty, just return an empty array
        return [];
    },

    /**
     * Delete a previously uploaded document by ID
     */
    async delete(documentId: string): Promise<{ message: string }> {
        return fetchAPI(`/api/documents/${documentId}`, {
            method: 'DELETE',
        });
    },
};

// ================ Chat API calls ===================
export const chatAPI = {
    /**
     * Send a chat message and get a response
     */
    async sendMessage(request: ChatRequest): Promise<ChatResponse> {
        return fetchAPI<ChatResponse>('/api/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(request),
        });
    },

    // TODO: Implement getMessageHistory 
};

// ================ Health Check =======================
export const healthCheck = async (): Promise<{ status: string }> => {
    return fetchAPI('/health');
}
