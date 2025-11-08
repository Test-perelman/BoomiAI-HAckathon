import { v4 as uuidv4 } from 'uuid';

const SESSION_KEY = 'cloak_session_id';

export const getOrCreateSessionId = (): string => {
  const existingSessionId = localStorage.getItem(SESSION_KEY);

  if (existingSessionId) {
    return existingSessionId;
  }

  const newSessionId = uuidv4();
  localStorage.setItem(SESSION_KEY, newSessionId);
  return newSessionId;
};

export const setSessionId = (sessionId: string): void => {
  localStorage.setItem(SESSION_KEY, sessionId);
};

export const clearSessionId = (): void => {
  localStorage.removeItem(SESSION_KEY);
};
