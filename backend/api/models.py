from pydantic import BaseModel, Field, AliasChoices, field_validator
from typing import Optional, List
from datetime import datetime
from uuid import UUID

# ========================= Document Models =========================
class DocumentResponse(BaseModel):
    """Response model for a document."""
    id: str
    filename: str
    content_preview: str
    file_size: int
    uploaded_at: str
    file_type: str

    model_config = {
        "json_schema_extra": {
            "example": {
                "id": "123e4567-e89b-12d3-a456-426614174000",
                "filename": "document.txt",
                "content_preview": "This is the beginning of the document...",
                "file_size": 1024,
                "uploaded_at": "2024-11-08T10:30:00",
                "file_type": "txt"
            }
        }
    }

class DocumentListResponse(BaseModel):
    """Response model for a list of documents."""
    documents: List[DocumentResponse]
    total_count: int


    model_config = {
        "json_schema_extra": {
            "example": {
                "documents": [
                    {
                        "id": "29325191-30fb-44b6-ae2e-178feb2cea2e",
                        "filename": "C949 - Data Structures and Algorithms Notes.txt",
                        "content_preview": "C949 - Data Structures and Algorithms Notes\r\n\r\n\r\n1. Why Data Structures Matter\r\n   1. The Array\r\n      1. Data structures are used in 4 basic ways\r\n         1. Read\r\n            1. Looking something ...",
                        "file_size": 2850,
                        "uploaded_at": "2025-11-10T00:48:38.550729",
                        "file_type": "txt"
                    },
                    {
                        "id": "123e4567-e89b-12d3-a456-426614174000",
                        "filename": "document.txt",
                        "content_preview": "This is the beginning of the document...",
                        "file_size": 1024,
                        "uploaded_at": "2024-11-08T10:30:00",
                        "file_type": "txt"
                    }
                ],
                "total_count": 2
            }
        }
    }

class DeleteDocumentResponse(BaseModel):
    """Response model for document deletion."""
    success: bool
    message: str
    deleted_id: str

# ========================= Chat Models =============================

class ChatRequest(BaseModel):
    """Request model for chat endpoint"""
    message: str = Field(
        ...,
        min_length=1, 
        max_length=2000,
        validation_alias=AliasChoices("message", "question")
    )
    document_ids: Optional[List[UUID]] = Field(
        default=None,
        description="If provided, restricts context to these document Ids." # TODO: currently doesn't actually do this. Implement if time allows. 
    )

    @field_validator("document_ids")
    @classmethod
    def dedupe(cls, ids):
        return list(dict.fromkeys(ids)) if ids else ids


    model_config ={
        "populate_by_name": True,
        "json_schema_extra": {
            "examples": [
                {
                    "message": "Please summarize my document",
                    "document_ids": [
                        "c457eeea-af88-4b26-bfe1-e22018febe35",
                        "179f3f2c-ce48-4940-808a-0de03ff2dc45"
                    ]
                },
                {
                    "question": "Summarize all documents (no IDs provided)."
                }              
            ]
        },
    }


class ChatResponse(BaseModel):
    """Response model for chat endpoint"""
    response: str
    sources: Optional[List[str]] = None # List of document IDs used as sources
    timestamp: str

    model_config = {
        "json_schema_extra": {
            "example": {
                "response": "The document discusses the importance of data privacy...",
                "sources": ["doc-id-1", "doc-id-2"],
                "timestamp": "2024-11-08T10:35:00"
            }
        }
    }


# ========================= General Models ==========================

class HealthResponse(BaseModel):
    """Health check response model"""
    status: str
    app_name: str
    version: str
    timestamp: str

class ErrorResponse(BaseModel):
    """Error response model"""
    error: str
    detail: Optional[str] = None
    timestamp: str