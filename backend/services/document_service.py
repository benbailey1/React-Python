from typing import Optional
import os
from datetime import datetime

from services.storage_service import storage, Document
from config import settings

class DocumentService:
    """Service for processing and managing docs"""

    def __init__(self):
        self.storage = storage

    async def process_upload(
            self,
            filename: str, 
            content: bytes,
            file_type: str
    ) -> Document:
        """
        Process an uploaded file and store it

        Args: 
            filename: Name of the uploaded file
            content: Raw file content as bytes
            file_type: Allowed file extensions (.txt, .md, .pdf)

        Returns:
            Document object
        """
        # Extract text content based on file type
        text_content = await self._extract_text(content, file_type)

        # Create document object
        document = Document(
            filename=filename,
            content=text_content,
            file_type=file_type.lstrip('.'), # remove leading dot
            file_size=len(content)
        )

        # Store doc
        self.storage.add_document(document)

        return document
    
    async def _extract_text(self, content: bytes, file_type: str) -> str:
        """
        Extract text from file content based on file type

        Args: 
            content: Raw file bytes
            file_type: File extension

        Returns:
            Extracted text content
        """
        file_type = file_type.lower()

        if file_type in ['.txt', '.md']:
            # simple txt files - decode directly
            try:
                return content.decode('utf-8')
            except UnicodeDecodeError:
                # Try w/ latin-1 encoding as fallback
                return content.decode('latin-1')
            
        elif file_type == '.pdf':
            return await self._extract_pdf_text(content)
        
        else:
            raise ValueError(f"Unsupported file type: {file_type}")
        
    async def _extract_pdf_text(self, content: bytes) -> str:
        """
        Extract text from PDF content

        Args: 
            content: PDF file bytes

        Returns:
            Extracted text
        """

        try:
            from PyPDF2 import PdfReader
            from io import BytesIO

            # Create file like object from bytes
            pdf_file = BytesIO(content)

            # Read pdf
            reader = PdfReader(pdf_file)

            # Extract text from all pages
            text_parts = []
            for page_num, page in enumerate(reader.pages):
                page_text = page.extract_text()
                if page_text.strip(): #Only add non-empty pages
                    text_parts.append(f"--- Page {page_num + 1} ---\n{page_text}")
            
            full_text = "\n\n".join(text_parts)

            if not full_text.strip():
                return "PDF file appears to be empty or contains only images."
            
            return full_text
        
        except Exception as e:
            return f"Error extracting PDF content: {str(e)}\nThe file may be corrupt or contain only images."
        

    def get_document_by_id(self, doc_id: str) -> Optional[Document]:
        """Get a document by ID"""
        return self.storage.get_document(doc_id)

    def get_all_documents(self) -> list:
        """Get all documents"""
        return self.storage.get_all_documents()

    def delete_document(self, doc_id: str) -> bool:
        """Delete a document"""
        return self.storage.delete_document(doc_id)

    def chunk_text(self, text: str, chunk_size: int = 1000, overlap: int = 200) -> list[str]:
        """
        Split text into overlapping chunks for better context in LLM
        Especially useful once vector stores are implemented

        Args:
            text: Text to chunk
            chunk_size: Maximum size of each chunk
            overlap: Number of characters to overlap between chunks
        
        Returns:
            List of text chunks
        """

        if len(text) <= chunk_size:
            return [text]
        
        chunks = []
        start = 0

        while start < len(text):
            end = start + chunk_size

            #Try to break at a sentence or after a word
            if end < len(text):
                #Look for sentence endings near chunk boundary
                for delimiter in ['. ', '.\n', '! ', '?\n', '\n\n']:
                    last_delim = text.rfind(delimiter, start, end)
                    if last_delim != -1:
                        end = last_delim + len(delimiter)
                        break
            
            chunk = text[start:end].strip()
            if chunk:
                chunks.append(chunk)

            # Move start forward, account for overlap
            start = end - overlap if end < len(text) else len(text)
        
        return chunks