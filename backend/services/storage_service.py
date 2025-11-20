import uuid
from datetime import datetime
from typing import Dict, List, Optional


class Document:
    """Document model for storage"""

    def __init__(
        self,
        filename: str,
        content: str,
        file_type: str,
        file_size: int,
    ):
        self.id = str(uuid.uuid4())
        self.filename = filename
        self.content = content
        self.file_type = file_type
        self.file_size = file_size
        self.uploaded_at = datetime.now().isoformat()
        self.chunks: List[str] = []  # TODO: For later use with vector store if time permits


class StorageService:
    """In-memory storage service (singleton pattern)"""

    _instance = None

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super(StorageService, cls).__new__(cls)
            cls._instance._initialized = False
        return cls._instance

    def __init__(self):
        if self._initialized:
            return

        self._documents: Dict[str, Document] = {}
        self._chat_history: List[Dict] = []
        self._initialized = True

    # ======================== Document Operations ========================

    def add_document(self, document: Document) -> Document:
        """Adds a doc to storage"""
        self._documents[document.id] = document
        return document

    def get_document(self, doc_id: str) -> Optional[Document]:
        """Gets a doc by ID"""
        return self._documents.get(doc_id)

    def get_all_documents(self) -> List[Document]:
        """Gets all docs"""
        return list(self._documents.values())

    def delete_document(self, doc_id: str) -> bool:
        """Deletes a doc by ID"""
        if doc_id in self._documents:
            del self._documents[doc_id]
            return True
        return False

    def document_exists(self, doc_id: str) -> bool:
        """Check if document exists"""
        return doc_id in self._documents

    def get_all_document_content(self) -> str:
        """Get concatenated content for all docs"""
        contents = [doc.content for doc in self._documents.values()]
        return "\n\n---\n\n".join(contents)

    # ======================== Chat History Operations =====================

    def add_chat_message(self, role: str, content: str) -> None:
        """Add a message to chat history"""
        message = {"role": role, "content": content, "timestamp": datetime.now().isoformat()}
        self._chat_history.append(message)

    def get_chat_history(self) -> List[Dict]:
        """Gets all chat history"""
        return self._chat_history

    def clear_chat_history(self) -> None:
        """Clear chat history"""
        self._chat_history = []

    # ========================= Utility Methods =============================

    def get_stats(self) -> Dict:
        """Get storage stats"""
        return {
            "total_documents": len(self._documents),
            "total_messages": len(self._chat_history),
            "total_content_size": sum(doc.file_size for doc in self._documents.values()),
        }


# Create the singleton instance
storage = StorageService()
