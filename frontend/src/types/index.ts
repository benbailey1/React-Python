// ============== Document types ================
export interface Document {
    id: string;
    filename: string;
    uploaded_at: string;
    file_size: number;
    chunk_count?: number;
}

export interface DocumentUploadResponse {
    document_id: string;
    filename: string;
    chunks_created: number;
    message: string;
}

// ============== Chat Types ======================
export interface ChatMessage {
    role: 'user' | 'assistant';
    content: string;
    timestamp?: string;
}

export interface ChatRequest {
    message: string;
    document_ids?: string[];
}

export interface ChatResponse {
    response: string;
    sources: Source[] | null;
    timestamp: string;
}

export interface Source {
    document_id: string;
    filename: string;
    chunk_text: string;
    similarity_score: number;
}

// ============== API Error Types ======================
export interface APIError {
    detail: string;
}
