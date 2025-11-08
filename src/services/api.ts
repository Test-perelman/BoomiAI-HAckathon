import { ApiResponse, ChatMessage } from '../types';
import { parseWebhookResponse } from '../utils/responseParser';

const TEST_API_URL = 'https://n8n.352674918.xyz/webhook-test/ai-boomi';
const PROD_API_URL = 'https://n8n.352674918.xyz/webhook/ai-boomi';

export const sendMessage = async (
  sessionId: string,
  userMessage: string,
  inputType: string = 'text',
  isTestMode: boolean = false,
  previousMessages: ChatMessage[] = []
): Promise<ApiResponse> => {
  try {
    const apiUrl = isTestMode ? TEST_API_URL : PROD_API_URL;

    const previousConversation = previousMessages.map(msg => ({
      role: msg.role,
      message: msg.message_text
    }));

    const payload = {
      session_id: sessionId,
      user_message: userMessage,
      present_query: userMessage,
      previous_conversation: previousConversation,
      input_type: inputType,
    };

    console.log('=== SENDING WEBHOOK REQUEST ===');
    console.log('URL:', apiUrl);
    console.log('Mode:', isTestMode ? 'TEST' : 'PROD');
    console.log('Payload:', JSON.stringify(payload, null, 2));

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 120000);

    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    console.log('=== WEBHOOK RESPONSE RECEIVED ===');
    console.log('Status:', response.status);
    console.log('OK:', response.ok);
    console.log('Content-Type:', response.headers.get('content-type'));

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Error response:', errorText);
      throw new Error(`Webhook request failed with status ${response.status}`);
    }

    // Get the raw text first to see what we're getting
    const rawText = await response.text();
    console.log('=== RAW RESPONSE TEXT ===');
    console.log('Length:', rawText.length);
    console.log('First 500 chars:', rawText.substring(0, 500));
    console.log('Full text:', rawText);

    // Check if response is empty
    if (!rawText || rawText.trim().length === 0) {
      console.error('=== EMPTY RESPONSE ===');
      console.error('The webhook returned a 200 OK but with no data.');
      console.error('This usually means:');
      console.error('1. The n8n workflow timed out before responding');
      console.error('2. Missing "Respond to Webhook" node in the workflow');
      console.error('3. The response node is not configured correctly');
      console.error('Please check your n8n workflow configuration.');
      throw new Error('Webhook returned empty response. Please check your n8n workflow configuration - ensure you have a "Respond to Webhook" node that returns JSON data.');
    }

    // Try to parse as JSON
    let rawData;
    try {
      rawData = JSON.parse(rawText);
    } catch (jsonError) {
      console.error('=== JSON PARSE ERROR ===');
      console.error('Error:', jsonError);
      console.error('Raw text that failed to parse:', rawText);
      throw new Error(`Invalid JSON response from webhook: ${jsonError instanceof Error ? jsonError.message : 'Unknown error'}`);
    }

    console.log('=== RAW WEBHOOK DATA ===');
    console.log(JSON.stringify(rawData, null, 2));

    const parsedResponse = parseWebhookResponse(rawData);
    console.log('=== PARSED RESPONSE ===');
    console.log(JSON.stringify(parsedResponse, null, 2));

    return parsedResponse;

  } catch (error) {
    console.error('=== WEBHOOK ERROR ===');
    if (error instanceof Error) {
      console.error('Error:', error.message);
      if (error.name === 'AbortError') {
        throw new Error('Request timed out after 120 seconds');
      }
    }
    throw error;
  }
};
