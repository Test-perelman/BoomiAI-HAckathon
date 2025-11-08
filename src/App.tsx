import { useState, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Header } from './components/Header';
import { ControlBar } from './components/ControlBar';
import { ChatWindow } from './components/ChatWindow';
import { ChatInput } from './components/ChatInput';
import { ChartPanel } from './components/ChartPanel';
import { ChatMessage, ChartData } from './types';
import { getOrCreateSessionId, setSessionId, clearSessionId } from './utils/session';
import { sendMessage } from './services/api';
import {
  createOrGetSession,
  saveMessage,
  getMessages,
  endSession,
} from './services/database';
import { transcribeAudio } from './services/gemini';

function App() {
  const [sessionId, setCurrentSessionId] = useState<string>('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [currentChart, setCurrentChart] = useState<ChartData | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);
  const [isSessionActive, setIsSessionActive] = useState(true);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [isTestMode, setIsTestMode] = useState<boolean>(() => {
    const savedMode = localStorage.getItem('cloak_mode');
    return savedMode === 'test';
  });

  const initializeSession = async (newSessionId?: string) => {
    try {
      const sid = newSessionId || getOrCreateSessionId();
      setCurrentSessionId(sid);

      const session = await createOrGetSession(sid);
      setIsSessionActive(session?.is_active ?? true);

      const existingMessages = await getMessages(sid);
      setMessages(existingMessages);

      const lastMessageWithChart = existingMessages
        .slice()
        .reverse()
        .find((msg) => msg.chart_data);
      if (lastMessageWithChart && lastMessageWithChart.chart_data) {
        setCurrentChart(lastMessageWithChart.chart_data);
      } else {
        setCurrentChart(null);
      }
    } catch (error) {
      console.error('Error initializing session:', error);
    } finally {
      setIsInitializing(false);
    }
  };

  useEffect(() => {
    initializeSession();
  }, []);

  const handleToggleMode = () => {
    const newMode = !isTestMode;
    setIsTestMode(newMode);
    localStorage.setItem('cloak_mode', newMode ? 'test' : 'prod');
  };

  const handleSendMessage = async (userMessage: string, isRandomTestQuery: boolean = false) => {
    if (!sessionId || isLoading) return;

    setIsLoading(true);

    try {
      const userMessageData = await saveMessage(
        sessionId,
        'user',
        userMessage,
        null,
        'text'
      );
      setMessages((prev) => [...prev, userMessageData]);

      const inputType = isRandomTestQuery ? 'test_auto' : 'text';
      const response = await sendMessage(sessionId, userMessage, inputType, isTestMode, messages);

      console.log('=== RECEIVED RESPONSE ===');
      console.log('Response object:', response);
      console.log('Has text?', !!response?.text);
      console.log('Text length:', response?.text?.length);
      console.log('Has chart_data?', !!response?.chart_data);

      if (!response || !response.text) {
        console.error('Invalid response structure:', {
          response,
          hasResponse: !!response,
          responseKeys: response ? Object.keys(response) : [],
        });
        throw new Error('Invalid response from webhook - missing text field');
      }

      const assistantMessageData = await saveMessage(
        sessionId,
        'assistant',
        response.text,
        response.chart_data,
        response.input_type,
        response.transcribed_text
      );

      setMessages((prev) => [...prev, assistantMessageData]);

      if (response.chart_data) {
        setCurrentChart(response.chart_data);
      }
    } catch (error) {
      console.error('Error sending message:', error);
      console.error('Error details:', error instanceof Error ? error.message : error);

      const errorMessage: ChatMessage = {
        id: `error-${Date.now()}`,
        session_id: sessionId,
        role: 'assistant',
        message_text:
          'Sorry, I encountered an error processing your request. Please try again.',
        created_at: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendVoice = async (audioBlob: Blob) => {
    if (!sessionId || isLoading || isTranscribing) return;

    setIsTranscribing(true);

    const transcribingMessageId = `transcribing-${Date.now()}`;
    const transcribingMessage: ChatMessage = {
      id: transcribingMessageId,
      session_id: sessionId,
      role: 'user',
      message_text: 'Transcribing...',
      created_at: new Date().toISOString(),
      input_type: 'voice_raw',
    };
    setMessages((prev) => [...prev, transcribingMessage]);

    try {
      const transcribedText = await transcribeAudio(audioBlob);

      setMessages((prev) => prev.filter((msg) => msg.id !== transcribingMessageId));

      const userMessageData = await saveMessage(
        sessionId,
        'user',
        transcribedText,
        null,
        'text'
      );
      setMessages((prev) => [...prev, userMessageData]);

      setIsTranscribing(false);
      setIsLoading(true);

      const response = await sendMessage(sessionId, transcribedText, 'text', isTestMode, messages);

      const assistantMessageData = await saveMessage(
        sessionId,
        'assistant',
        response.text,
        response.chart_data,
        response.input_type,
        response.transcribed_text
      );

      setMessages((prev) => [...prev, assistantMessageData]);

      if (response.chart_data) {
        setCurrentChart(response.chart_data);
      }
    } catch (error) {
      console.error('Error transcribing voice message:', error);

      setMessages((prev) =>
        prev.filter((msg) => msg.id === transcribingMessageId ? false : true)
      );

      const errorMessage: ChatMessage = {
        id: `error-${Date.now()}`,
        session_id: sessionId,
        role: 'assistant',
        message_text: 'Voice transcription failed. Please try again.',
        created_at: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsTranscribing(false);
      setIsLoading(false);
    }
  };

  const handleNewSession = () => {
    clearSessionId();
    setMessages([]);
    setCurrentChart(null);
    setIsSessionActive(true);
    initializeSession();
  };

  const handleEndSession = async () => {
    if (!sessionId) return;

    try {
      await endSession(sessionId);
      setIsSessionActive(false);

      const endMessage: ChatMessage = {
        id: `system-${Date.now()}`,
        session_id: sessionId,
        role: 'assistant',
        message_text: 'This session has ended. Start a new session to continue.',
        created_at: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, endMessage]);
    } catch (error) {
      console.error('Error ending session:', error);
    }
  };

  const handleStartNewSession = () => {
    const newId = uuidv4();
    setSessionId(newId);
    setMessages([]);
    setCurrentChart(null);
    setIsSessionActive(true);
    initializeSession(newId);
  };

  const handleClearChat = () => {
    clearSessionId();
    setMessages([]);
    setCurrentChart(null);
    setIsSessionActive(true);
    initializeSession();
  };

  const handleSelectSession = async (newSessionId: string) => {
    setSessionId(newSessionId);
    await initializeSession(newSessionId);
  };

  const handleDownloadHistory = () => {
    const exportData = {
      session_id: sessionId,
      exported_at: new Date().toISOString(),
      messages: messages.map((msg) => ({
        role: msg.role,
        message: msg.message_text,
        chart_data: msg.chart_data,
        timestamp: msg.created_at,
      })),
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `cloak-session-${sessionId.slice(0, 8)}-${Date.now()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  if (isInitializing) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center transition-colors">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Initializing Cloak...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-gray-50 dark:bg-gray-900 transition-colors">
      <Header
        currentSessionId={sessionId}
        onSelectSession={handleSelectSession}
        onNewSession={handleNewSession}
        onDownloadHistory={handleDownloadHistory}
        isTestMode={isTestMode}
        onToggleMode={handleToggleMode}
      />

      <ControlBar
        isSessionActive={isSessionActive}
        onEndSession={handleEndSession}
        onStartNewSession={handleStartNewSession}
        onClearChat={handleClearChat}
      />

      <div className="flex-1 flex overflow-hidden">
        <div className="flex-1 lg:w-[65%] flex flex-col bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700">
          <ChatWindow messages={messages} isLoading={isLoading} />
          <ChatInput
            onSendMessage={handleSendMessage}
            onSendVoice={handleSendVoice}
            disabled={isLoading || !isSessionActive}
            isTranscribing={isTranscribing}
            isTestMode={isTestMode}
          />
        </div>

        <div className="hidden lg:block lg:w-[35%] overflow-hidden">
          <ChartPanel chartData={currentChart} />
        </div>
      </div>
    </div>
  );
}

export default App;
