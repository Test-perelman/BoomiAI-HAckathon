import { useState, KeyboardEvent, useRef, useEffect } from 'react';
import { Send, Mic } from 'lucide-react';
import { AudioRecorder } from '../utils/audioRecorder';

const TEST_QUERIES = [
  "What are my top 5 selling products?",
  "Show me total orders this week.",
  "What is my average order value this month?",
  "Which city had the highest revenue last quarter?",
  "List the top categories by sales."
];

interface ChatInputProps {
  onSendMessage: (message: string, isRandomTestQuery?: boolean) => void;
  onSendVoice: (audioBlob: Blob) => void;
  disabled?: boolean;
  isTranscribing?: boolean;
  isTestMode?: boolean;
}

export const ChatInput = ({ onSendMessage, onSendVoice, disabled, isTranscribing, isTestMode }: ChatInputProps) => {
  const [message, setMessage] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const audioRecorderRef = useRef<AudioRecorder>(new AudioRecorder());

  useEffect(() => {
    return () => {
      audioRecorderRef.current.cleanup();
    };
  }, []);

  const handleSend = () => {
    if (disabled || isTranscribing) return;

    if (isTestMode) {
      if (message.trim()) {
        onSendMessage(message.trim(), false);
        setMessage('');
      } else {
        const randomQuery = TEST_QUERIES[Math.floor(Math.random() * TEST_QUERIES.length)];
        onSendMessage(randomQuery, true);
        setMessage('');
      }
    } else {
      if (message.trim()) {
        onSendMessage(message.trim(), false);
        setMessage('');
      }
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleMicClick = async () => {
    if (disabled || isTranscribing) return;

    if (isRecording) {
      try {
        const audioBlob = await audioRecorderRef.current.stopRecording();
        setIsRecording(false);
        onSendVoice(audioBlob);
      } catch (error) {
        console.error('Error stopping recording:', error);
        setIsRecording(false);
      }
    } else {
      try {
        await audioRecorderRef.current.startRecording();
        setIsRecording(true);
      } catch (error) {
        console.error('Error starting recording:', error);
        alert('Failed to access microphone. Please check your browser permissions.');
      }
    }
  };

  return (
    <div className="border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4 transition-colors">
      <div className="flex items-end gap-3">
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={isTestMode ? "Type query or press Enter for random..." : "Type your message..."}
          disabled={disabled || isRecording || isTranscribing}
          rows={1}
          className="flex-1 resize-none rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent disabled:bg-gray-100 dark:disabled:bg-gray-900 disabled:cursor-not-allowed placeholder:text-gray-400 dark:placeholder:text-gray-500"
          style={{ minHeight: '44px', maxHeight: '120px' }}
        />
        <button
          onClick={handleMicClick}
          disabled={disabled || isTranscribing}
          className={`flex items-center justify-center w-11 h-11 rounded-xl transition-all duration-200 flex-shrink-0 ${
            isRecording
              ? 'bg-red-600 text-white animate-pulse hover:bg-red-700'
              : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
          } disabled:bg-gray-200 dark:disabled:bg-gray-800 disabled:cursor-not-allowed`}
        >
          <Mic size={20} />
        </button>
        <button
          onClick={handleSend}
          disabled={(!isTestMode && !message.trim()) || disabled || isRecording || isTranscribing}
          className="flex items-center justify-center w-11 h-11 rounded-xl bg-gradient-to-br from-primary-500 to-primary-600 text-white hover:from-primary-600 hover:to-primary-700 disabled:bg-gray-300 dark:disabled:bg-gray-700 disabled:cursor-not-allowed transition-all duration-200 flex-shrink-0"
        >
          <Send size={20} />
        </button>
      </div>
      <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
        {disabled && !isRecording && !isTranscribing
          ? 'Session ended. Start a new session to continue.'
          : isTranscribing
          ? 'Transcribing audio...'
          : isRecording
          ? 'Recording... Click mic again to stop'
          : isTestMode
          ? 'TEST MODE: Type your query or press Enter for random test query'
          : 'Press Enter to send, Shift+Enter for new line, or use mic for voice'}
      </p>
    </div>
  );
};
