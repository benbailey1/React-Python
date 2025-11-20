import { useState, useRef, useEffect } from 'react';
import { Send, Bot, AlertCircle } from 'lucide-react'; // TODO: Use User icon? 
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { chatAPI } from '@/services/api';
import type { ChatMessage as ChatMessageType } from '@/types';
import ChatMessage from './ChatMessage';

interface ChatInterfaceProps {
    documentIds: string[];
    hasDocuments: boolean;
}

function ChatInterface({ documentIds, hasDocuments }: ChatInterfaceProps) {
  const [messages, setMessages] = useState<ChatMessageType[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);  
  
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!input.trim() || isLoading) return;

    // add usr msg to chat
    const userMessage: ChatMessageType = {
        role: 'user',
        content: input.trim(),
        timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
        const response = await chatAPI.sendMessage({
            message: userMessage.content,
            document_ids: documentIds.length > 0 ? documentIds : undefined,
        });

        // add assistant response to chat
        const assistantMessage: ChatMessageType = {
            role: 'assistant',
            content: response.response,
            timestamp: new Date().toISOString(),
        };

        setMessages((prev) => [...prev, assistantMessage]);

    } catch (error) {
        console.error('Chat erro: ', error);

        const errorMessage: ChatMessageType = {
            role: 'assistant',
            content: `Sorry, I encountered an error: ${error}. Please try again.`,
            timestamp: new Date().toISOString(),
        };

        setMessages((prev) => [...prev, errorMessage]);
    } finally {
        setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSendMessage(e);
    }
  };
  
  // auto scroll to bottom when new message arrives
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  return (
    <div className="lg:col-span-2 flex flex-col h-full max-h-[85vh] shadow-lg rounded-xl bg-white">
      <Card className="flex flex-col h-full">
        {/* Header */}
        <CardHeader>
          <CardTitle className="flex items-center">
            <Bot className="h-5 w-5 mr-2 text-blue-600" />
            Chat Assistant
          </CardTitle>
          <CardDescription>
            Ask questions about your uploaded documents
          </CardDescription>
        </CardHeader>

        {/* Main Chat Layout */}
        <CardContent className="flex-1 flex flex-col overflow-hidden p-0">

          {/* Messages Scroll Area */}
          <div className="flex-1 overflow-y-auto px-4 py-3 space-y-4">
            {messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center">
                {hasDocuments ? (
                  <>
                    <Bot className="h-16 w-16 text-gray-400 mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                      Ready to help!
                    </h3>
                    <p className="text-sm text-gray-500 max-w-sm">
                      Ask me anything about your documents. I'll search through them
                      to find relevant information.
                    </p>
                  </>
                ) : (
                  <>
                    <AlertCircle className="h-16 w-16 text-amber-400 mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                      No documents yet
                    </h3>
                    <p className="text-sm text-gray-500 max-w-sm">
                      Upload some documents first to start chatting with your
                      knowledge base.
                    </p>
                  </>
                )}
              </div>
            ) : (
              <>
                {messages.map((message, index) => (
                  <ChatMessage key={index} message={message} />
                ))}

                {isLoading && (
                  <div className="flex items-start space-x-3">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                      <Bot className="h-5 w-5 text-blue-600" />
                    </div>
                    <div className="flex-1 bg-gray-100 rounded-lg p-4">
                      <div className="flex space-x-2">
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-100" />
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-200" />
                      </div>
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </>
            )}
          </div>

          {/* Input Footer */}
          <div className="border-t p-3">
            <form onSubmit={handleSendMessage} className="flex space-x-2">
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder={
                  hasDocuments
                    ? 'Ask a question about your documents...'
                    : 'Upload documents to start chatting...'
                }
                disabled={isLoading || !hasDocuments}
                className="flex-1"
              />
              <Button
                type="submit"
                disabled={!input.trim() || isLoading || !hasDocuments}
                size="icon"
              >
                <Send className="h-4 w-4" />
              </Button>
            </form>
          </div>

        </CardContent>
      </Card>
    </div>
  );


  // return (
  //   <Card className="flex flex-col h-full max-h-[90vh]">
  //     <CardHeader>
  //       <CardTitle className="flex items-center">
  //         <Bot className="h-5 w-5 mr-2 text-blue-600" />
  //         Chat Assistant
  //       </CardTitle>
  //       <CardDescription>
  //         Ask questions about your uploaded documents
  //       </CardDescription>
  //     </CardHeader>
      
  //     <CardContent className="flex-1 flex flex-col overflow-hidden p-0">
  //       {/* Messages Container */}
  //       <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
  //         {messages.length === 0 ? (
  //           <div className="flex flex-col items-center justify-center h-full text-center">
  //             {hasDocuments ? (
  //               <>
  //                 <Bot className="h-16 w-16 text-gray-400 mb-4" />
  //                 <h3 className="text-lg font-medium text-gray-900 mb-2">
  //                   Ready to help!
  //                 </h3>
  //                 <p className="text-sm text-gray-500 max-w-sm">
  //                   Ask me anything about your documents. I'll search through them
  //                   to find relevant information.
  //                 </p>
  //               </>
  //             ) : (
  //               <>
  //                 <AlertCircle className="h-16 w-16 text-amber-400 mb-4" />
  //                 <h3 className="text-lg font-medium text-gray-900 mb-2">
  //                   No documents yet
  //                 </h3>
  //                 <p className="text-sm text-gray-500 max-w-sm">
  //                   Upload some documents first to start chatting with your
  //                   knowledge base.
  //                 </p>
  //               </>
  //             )}
  //           </div>
  //         ) : (
  //           <>
  //             {messages.map((message, index) => (
  //               <ChatMessage key={index} message={message} />
  //             ))}
  //             {isLoading && (
  //               <div className="flex items-start space-x-3">
  //                 <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
  //                   <Bot className="h-5 w-5 text-blue-600" />
  //                 </div>
  //                 <div className="flex-1 bg-gray-100 rounded-lg p-4">
  //                   <div className="flex space-x-2">
  //                     <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
  //                     <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-100" />
  //                     <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-200" />
  //                   </div>
  //                 </div>
  //               </div>
  //             )}
  //             <div ref={messagesEndRef} />
  //           </>
  //         )}
  //       </div>

  //       {/* Input Container */}
  //       <div className="border-t p-4">
  //         <form onSubmit={handleSendMessage} className="flex space-x-2">
  //           <Input
  //             value={input}
  //             onChange={(e) => setInput(e.target.value)}
  //             onKeyPress={handleKeyPress}
  //             placeholder={
  //               hasDocuments
  //                 ? 'Ask a question about your documents...'
  //                 : 'Upload documents to start chatting...'
  //             }
  //             disabled={isLoading || !hasDocuments}
  //             className="flex-1"
  //           />
  //           <Button
  //             type="submit"
  //             disabled={!input.trim() || isLoading || !hasDocuments}
  //             size="icon"
  //           >
  //             <Send className="h-4 w-4" />
  //           </Button>
  //         </form>
  //       </div>
  //     </CardContent>
  //   </Card>
  // );

}

export default ChatInterface;