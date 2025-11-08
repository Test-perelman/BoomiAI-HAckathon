import { Shield, Download, Sun, Moon } from 'lucide-react';
import { SessionHistory } from './SessionHistory';
import { useTheme } from '../contexts/ThemeContext';

interface HeaderProps {
  currentSessionId: string;
  onSelectSession: (sessionId: string) => void;
  onNewSession: () => void;
  onDownloadHistory: () => void;
  isTestMode: boolean;
  onToggleMode: () => void;
}

export const Header = ({
  currentSessionId,
  onSelectSession,
  onNewSession,
  onDownloadHistory,
  isTestMode,
  onToggleMode,
}: HeaderProps) => {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 shadow-sm transition-colors">
      <div className="px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-10 h-10 bg-gradient-to-br from-primary-500 to-accent-600 rounded-lg shadow-md">
            <Shield className="text-white" size={22} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">Cloak</h1>
              <span className={`text-xs font-semibold px-2 py-0.5 rounded ${
                isTestMode
                  ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
                  : 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
              }`}>
                {isTestMode ? 'TEST' : 'PROD'}
              </span>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400">AI Analytics Assistant</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onToggleMode}
            className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors border-2"
            style={{
              backgroundColor: isTestMode ? '#fef3c7' : '#d1fae5',
              borderColor: isTestMode ? '#f59e0b' : '#10b981',
              color: isTestMode ? '#92400e' : '#065f46',
            }}
            title={isTestMode ? 'Switch to Production Mode' : 'Switch to Test Mode'}
          >
            <span>{isTestMode ? 'Test Mode' : 'Prod Mode'}</span>
          </button>
          <button
            onClick={toggleTheme}
            className="flex items-center justify-center w-10 h-10 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
            title={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
          >
            {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
          </button>
          <SessionHistory
            currentSessionId={currentSessionId}
            onSelectSession={onSelectSession}
            onNewSession={onNewSession}
          />
          <button
            onClick={onDownloadHistory}
            className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
          >
            <Download size={18} />
            <span>Export</span>
          </button>
        </div>
      </div>
    </header>
  );
};
