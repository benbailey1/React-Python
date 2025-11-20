from typing import List, Optional

from langchain_classic.schema import HumanMessage, SystemMessage
from langchain_openai import ChatOpenAI

from config import settings
from services.storage_service import storage


class ChatService:
    """Service for handling chat interactions with LLM"""

    def __init__(self):
        self.storage = storage

        # Initialize the LLM
        # Check if API key is set
        if not settings.OPENAI_API_KEY:
            print("WARNING: OPENAI_API_KEY not set. Using mock responses!")
            self.llm: Optional[ChatOpenAI] = None
        else:
            self.llm = ChatOpenAI(
                model=settings.LLM_MODEL,
                temperature=settings.LLM_TEMPERATURE,
                max_completion_tokens=settings.MAX_TOKENS
            )
    
    async def get_response(self, user_message: str) -> str:
        """
        Get a response from the LLM based on the user's message and document context

        Args: 
            user_message: The user's question/message

        Returns:
            LLM response as string
        """
        # If no LLM configured, return mock response
        if self.llm is None:
            return self._get_mock_response(user_message)
        
        try:
            # Get all document content as context
            document_context = self.storage.get_all_document_content()

            if not document_context.strip():
                return "I don't have any documents to reference. Please upload some documents first!"
            
            # Create the prompt
            response = await self._query_llm(user_message, document_context)

            return response
        
        except Exception as e:
            error_msg = f"Error getting LLM response: {str(e)}"
            print(error_msg)
            return f"I encountered an error processing your request. Please try again. Error: {str(e)}"
        
    async def _query_llm(self, question: str, context: str) -> str:
        """
        Query the LLM w/ context from documents

        Args:
            question: User's question
            context: Document content as context

        Returns:
            LLM response
        """

        if self.llm is None:
            return self._get_mock_response(question)

        # Create a prompt template
        system_prompt = """You are a helpful assistant that answers questions based on the provided document context.
        
Guidelines:
- Answer questions using ONLY the information from the provided documents
- If the answer is not in the documents, say "I cannot find that information in the uploaded documents."
- Be consise but thorough
- If you reference specific information, try to indicate which part of the documents it comes from 
- Use a friendly, professional tone

Document Context:
{context}
"""

        # Format the message 
        messages = [
            SystemMessage(content=system_prompt.format(context=context)),
            HumanMessage(content=question)
        ]

        # Get response from LLM
        # LangChain's invoke method is synchronous, but we're in an async function...??
        response = self.llm.invoke(messages)

        # response.content can be str | list[str | dict] so handling both types
        if isinstance(response.content, str):
            return response.content
        elif isinstance(response.content, list):
            # If list, join string parts
            parts = []
            for item in response.content:
                if isinstance(item, str):
                    parts.append(item)
                elif isinstance(item, dict):
                    # Handle dict items -- since we'll only have text responses, we shouldn't hit this 
                    parts.append(str(item))
            return " ".join(parts)
        else:
            return str(response.content)
    
    def _get_mock_response(self, user_message: str) -> str:
        """
        Generate a mock response when no LLM is configured
        
        Args: 
            user_message: User's question

        Returns:
            Mock response
        """

        document_context = self.storage.get_all_document_content()

        if not document_context.strip():
            return "No documents uploaded yet. Please upload documents to ask questions about them."

        # Get a preview of the documents
        preview = document_context[:500] + "..." if len(document_context) > 500 else document_context

        return f"""[MOCK RESPONSE - No API Key Configured]"
    
Your question: "{user_message}"

Once the API key is configured, I will analyze your uploaded documents and provide a relevant answer.

For now, here's a preview of your document:

{preview}

To get real AI-powered responses, please set your API key in the .env file"""

    def get_chat_history(self) -> List[dict]:
        return self.storage.get_chat_history()
    
    def clear_history(self) -> None:
        self.storage.clear_chat_history()