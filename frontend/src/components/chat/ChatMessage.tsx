import { Bot, User } from 'lucide-react';
import type { ChatMessage as ChatMessageType } from '@/types';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm'
import remarkBreaks from 'remark-breaks'

interface ChatMessageProps {
    message: ChatMessageType;
}

function ChatMessage({ message }: ChatMessageProps) {
    const isUser = message.role === 'user';

    const formatTime = (timestamp?: string) => {
        if (!timestamp) return '';
        const date = new Date(timestamp);
        return date.toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    return (
        <div className={`flex items-start space-x-3 ${isUser ? 'flex-row-reverse space-x-reverse' : ''}`}>
        {/* Avatar */}
        <div
            className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
            isUser ? 'bg-blue-600' : 'bg-gray-200'
            }`}
        >
            {isUser ? 
            ( <User className="h-5 w-5 text-white" /> ) 
            : 
            ( <Bot className="h-5 w-5 text-gray-700" /> )
            }
        </div>

        {/* Message Content */}
        <div className={`flex-1 ${isUser ? 'flex flex-col items-end' : ''}`}>
            <div
                className={`rounded-lg p-4 max-w-[80%] ${
                    isUser
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-900'
                }`}
            >
                <div
                    className={`rounded-lg p-4 max-w-[80%] ${
                        isUser ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-900'
                    }`}
                >
                    <div className="prose prose-sm max-w-none break-words text-inherit">
                        <Markdown
                            remarkPlugins={[remarkGfm, remarkBreaks]}
                        >
                            {message.content}
                        </Markdown>
                    </div>
                </div>
            </div>
            {message.timestamp && (
            <span className="text-xs text-gray-500 mt-1">
                {formatTime(message.timestamp)}
            </span>
            )}
        </div>
        </div>
    );
}

export default ChatMessage;
