from fastapi import APIRouter, UploadFile, File, HTTPException, status
from datetime import datetime
from typing import List
import os

from api.models import (
    DocumentResponse,
    DocumentListResponse,
    DeleteDocumentResponse,
    ChatRequest,
    ChatResponse,
    ErrorResponse
)
from services.storage_service import storage, Document
from services.document_service import DocumentService
from services.chat_service import ChatService
from config import settings

# Create router
router = APIRouter(tags=["api"])

# Init services 
document_service = DocumentService()
chat_service = ChatService()

# ==================== Document Endpoints =======================================

@router.post(
    "/documents/upload",
    response_model=DocumentResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Upload a document"
)
async def upload_document(file: UploadFile = File(...)):
    """
    Upload a document (.txt, .md, .pdf)
    """
    try:
        # Check if filename exists
        if not file.filename:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="No filename provided"
            )
        

        file_ext = os.path.splitext(file.filename)[1].lower()

        # Validate file extension
        if file_ext not in settings.ALLOWED_EXTENSIONS:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"File type {file_ext} not allowed. Allowed types: {settings.ALLOWED_EXTENSIONS}"
            )
        
        # Read file content
        content = await file.read()
        file_size = len(content)

        # Check file size
        if file_size > settings.MAX_FILE_SIZE:
            raise HTTPException(
                status_code=status.HTTP_413_CONTENT_TOO_LARGE,
                detail=f"File size exceeds maximum allowed size of {settings.MAX_FILE_SIZE} bytes"
            )
        
        # Check for empty file
        if file_size == 0:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="File is empty"
            )
        
        #Process document
        document = await document_service.process_upload(
            filename=file.filename,
            content=content,
            file_type=file_ext
        )

        return DocumentResponse(
            id=document.id,
            filename=document.filename,
            content_preview=document.content[:200] + "..." if len(document.content) > 200 else document.content,
            file_size=document.file_size,
            uploaded_at=document.uploaded_at,
            file_type=document.file_type
        )

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error processing file: {str(e)}"
        )

@router.get(
    "/documents",
    response_model=DocumentListResponse,
    summary="Get all documents"
)
async def get_documents():
    """
    Get list of all uploaded documents
    """

    documents = storage.get_all_documents()

    document_responses = [
        DocumentResponse(
            id=doc.id,
            filename=doc.filename,
            content_preview=doc.content[:200] + "..." if len(doc.content) > 200 else doc.content,
            file_size=doc.file_size,
            uploaded_at=doc.uploaded_at,
            file_type=doc.file_type
        )
        for doc in documents
    ]

    return DocumentListResponse(
        documents=document_responses,
        total_count=len(document_responses)
    )

@router.delete(
    "/documents/{document_id}",
    response_model=DeleteDocumentResponse,
    summary="Delete a document"
)
async def delete_document(document_id: str):
    """
    Delete a document by ID
    """

    if not storage.document_exists(document_id):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Document with ID {document_id} not found"
        )
    
    success = storage.delete_document(document_id)

    return DeleteDocumentResponse(
        success=success,
        message="Document deleted successfully" if success else "Failed to delete document",
        deleted_id=document_id
    )

# ==================== Chat Endpoints =======================================

@router.post(
    "/chat",
    response_model=ChatResponse,
    summary="Send a chat message"
)
async def chat(request: ChatRequest):
    """
    Send a message and get AI response based on uploaded documents
    """

    try:
        # Check if there are any documents
        if len(storage.get_all_documents()) == 0:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="No documents uploaded. Please upload documents before chatting."
            )
        
        # Get response from chat service
        response_text = await chat_service.get_response(request.message)

        # Store in chat history
        storage.add_chat_message("user", request.message)
        storage.add_chat_message("assistant", response_text)

        return ChatResponse(
            response=response_text,
            sources=None, # TODO: Implement this if time allows
            timestamp=datetime.now().isoformat()
        )

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error processing chat: {str(e)}"
        )
    
@router.get(
    "/chat/history",
    summary="Get chat history"
)
async def get_chat_history():
    """Get all chat messages"""
    return {
        "messages": storage.get_chat_history(),
        "total_count": len(storage.get_chat_history())
    }