import { MessageSquare, XCircle, PlusCircle, Trash2 } from 'lucide-react';

interface ControlBarProps {
  isSessionActive: boolean;
  onEndSession: () => void;
  onStartNewSession: () => void;
  onClearChat: () => void;
}

export const ControlBar = ({
  isSessionActive,
  onEndSession,
  onStartNewSession,
  onClearChat,
}: ControlBarProps) => {
  return (
    <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 py-2 flex items-center justify-between transition-colors">
      <div className="flex items-center gap-2">
        <button className="flex items-center gap-2 px-3 py-1.5 text-sm text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-900/20 rounded-md border border-primary-200 dark:border-primary-800 font-medium">
          <MessageSquare size={16} />
          <span>Chat</span>
        </button>
        <button
          onClick={onClearChat}
          className="flex items-center gap-2 px-3 py-1.5 text-sm text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md border border-gray-300 dark:border-gray-600 transition-colors"
        >
          <Trash2 size={16} />
          <span>Clear Chat</span>
        </button>
      </div>

      <div className="flex items-center gap-2">
        {isSessionActive && (
          <button
            onClick={onEndSession}
            className="flex items-center gap-2 px-3 py-1.5 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-md border border-red-300 dark:border-red-800 transition-colors"
          >
            <XCircle size={16} />
            <span>End Session</span>
          </button>
        )}
        <button
          onClick={onStartNewSession}
          className="flex items-center gap-2 px-3 py-1.5 text-sm text-white bg-gradient-to-br from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 rounded-md font-medium transition-all"
        >
          <PlusCircle size={16} />
          <span>Start New Session</span>
        </button>
      </div>
    </div>
  );
};
