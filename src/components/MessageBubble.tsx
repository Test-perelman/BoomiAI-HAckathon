import { ChatMessage } from '../types';
import { Mic } from 'lucide-react';
import { marked } from 'marked';
import { useMemo } from 'react';

interface MessageBubbleProps {
  message: ChatMessage;
}

export const MessageBubble = ({ message }: MessageBubbleProps) => {
  const isUser = message.role === 'user';
  const isVoiceInput = message.input_type === 'voice_raw';

  const formattedMessage = useMemo(() => {
    if (isUser) {
      return message.message_text;
    }
    try {
      return marked.parse(message.message_text, { breaks: true, gfm: true });
    } catch (error) {
      console.error('Error parsing markdown:', error);
      console.error('Message text:', message.message_text);
      // Return plain text as fallback
      return message.message_text;
    }
  }, [message.message_text, isUser]);

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4`}>
      <div className={`max-w-[75%] ${isUser ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
        <div
          className={`px-4 py-3 rounded-2xl ${
            isUser
              ? 'bg-gradient-to-br from-primary-500 to-primary-600 text-white rounded-br-sm'
              : 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-gray-100 rounded-bl-sm'
          } shadow-sm`}
        >
          {isUser ? (
            <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">
              {formattedMessage}
            </p>
          ) : (
            <div
              className="text-sm leading-relaxed markdown-content"
              dangerouslySetInnerHTML={{ __html: formattedMessage as string }}
            />
          )}
        </div>
        {isUser && isVoiceInput && message.transcribed_text && (
          <div className="flex items-center gap-1 px-2 text-xs text-gray-500 dark:text-gray-400">
            <Mic size={12} />
            <span>You said: {message.transcribed_text}</span>
          </div>
        )}
        {!isUser && isVoiceInput && (
          <div className="flex items-center gap-1 px-2 py-1 bg-accent-50 dark:bg-accent-900/20 rounded-md">
            <Mic size={12} className="text-accent-600 dark:text-accent-400" />
            <span className="text-xs text-accent-700 dark:text-accent-300">Processed from voice</span>
          </div>
        )}
      </div>
    </div>
  );
};
