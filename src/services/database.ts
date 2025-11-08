import { supabase } from '../lib/supabase';
import { ChatMessage, ChatSession, ChartData } from '../types';

export const createOrGetSession = async (sessionId: string): Promise<ChatSession | null> => {
  const { data: existingSession } = await supabase
    .from('chat_sessions')
    .select('*')
    .eq('session_id', sessionId)
    .maybeSingle();

  if (!existingSession) {
    const { data, error } = await supabase
      .from('chat_sessions')
      .insert({ session_id: sessionId, is_active: true })
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to create session: ${error.message}`);
    }

    return data as ChatSession;
  }

  return existingSession as ChatSession;
};

export const updateSessionTimestamp = async (sessionId: string): Promise<void> => {
  const { error } = await supabase
    .from('chat_sessions')
    .update({ updated_at: new Date().toISOString() })
    .eq('session_id', sessionId);

  if (error) {
    throw new Error(`Failed to update session timestamp: ${error.message}`);
  }
};

export const saveMessage = async (
  sessionId: string,
  role: 'user' | 'assistant',
  messageText: string,
  chartData?: ChartData | null,
  inputType?: 'text' | 'voice_raw',
  transcribedText?: string
): Promise<ChatMessage> => {
  const { data, error } = await supabase
    .from('chat_messages')
    .insert({
      session_id: sessionId,
      role,
      message_text: messageText,
      chart_data: chartData || null,
      input_type: inputType || null,
      transcribed_text: transcribedText || null,
    })
    .select()
    .single();

  if (error || !data) {
    throw new Error(`Failed to save message: ${error?.message || 'Unknown error'}`);
  }

  await updateSessionTimestamp(sessionId);

  return data as ChatMessage;
};

export const getMessages = async (sessionId: string): Promise<ChatMessage[]> => {
  const { data, error } = await supabase
    .from('chat_messages')
    .select('*')
    .eq('session_id', sessionId)
    .order('created_at', { ascending: true });

  if (error) {
    throw new Error(`Failed to fetch messages: ${error.message}`);
  }

  return (data || []) as ChatMessage[];
};

export const getAllSessions = async (): Promise<ChatSession[]> => {
  const { data, error } = await supabase
    .from('chat_sessions')
    .select('*')
    .order('updated_at', { ascending: false });

  if (error) {
    throw new Error(`Failed to fetch sessions: ${error.message}`);
  }

  return (data || []) as ChatSession[];
};

export const deleteSession = async (sessionId: string): Promise<void> => {
  const { error } = await supabase
    .from('chat_sessions')
    .delete()
    .eq('session_id', sessionId);

  if (error) {
    throw new Error(`Failed to delete session: ${error.message}`);
  }
};

export const endSession = async (sessionId: string): Promise<void> => {
  const { error } = await supabase
    .from('chat_sessions')
    .update({
      is_active: false,
      ended_at: new Date().toISOString(),
    })
    .eq('session_id', sessionId);

  if (error) {
    throw new Error(`Failed to end session: ${error.message}`);
  }
};

export const getSessionStatus = async (sessionId: string): Promise<boolean> => {
  const { data, error } = await supabase
    .from('chat_sessions')
    .select('is_active')
    .eq('session_id', sessionId)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to get session status: ${error.message}`);
  }

  return data?.is_active ?? true;
};
