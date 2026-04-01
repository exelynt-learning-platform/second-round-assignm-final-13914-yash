const INTERNAL_API_URL = '/api/chat';

interface OpenAIMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

interface OpenAIRequest {
  model: string;
  messages: OpenAIMessage[];
  temperature?: number;
  max_tokens?: number;
  stream?: boolean;
}

let conversationHistory: OpenAIMessage[] = [
  { role: 'system', content: 'You are a helpful and polite chat assistant.' }
];

export async function sendChatMessageStream(
  userMessage: string, 
  onChunk: (chunk: string) => void
): Promise<string> {
  if (!userMessage || userMessage.trim().length === 0) {
    throw new Error('Message cannot be empty');
  }

  conversationHistory.push({
    role: 'user',
    content: userMessage.trim(),
  });

  const payload: any = {
    model: 'gpt-3.5-turbo',
    messages: conversationHistory,
    temperature: 0.7,
    max_tokens: 1000,
    stream: true,
  };

  try {
    const response = await fetch(INTERNAL_API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error?.message || 'API request failed');
    }

    const reader = response.body?.getReader();
    if (!reader) throw new Error('Response body is null');

    const decoder = new TextDecoder();
    let assistantMessage = '';
    let lineBuffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      lineBuffer += decoder.decode(value, { stream: true });
      const lines = lineBuffer.split('\n');
      
      // Keep the last part (potentially incomplete) in the buffer
      lineBuffer = lines.pop() || '';

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || trimmed === 'data: [DONE]') continue;

        if (trimmed.startsWith('data: ')) {
          const data = trimmed.slice(6);
          try {
            const parsed = JSON.parse(data);
            const content = parsed.choices?.[0]?.delta?.content || '';
            if (content) {
              assistantMessage += content;
              onChunk(assistantMessage);
            }
          } catch (e) {
            console.error('[DEBUG] Failed to parse JSON line:', trimmed, e);
          }
        }
      }
    }

    if (assistantMessage.length === 0) {
      throw new Error('AI Provider returned an empty response. Please check your API key permissions and model availability.');
    }

    conversationHistory.push({ role: 'assistant', content: assistantMessage });
    return assistantMessage;

  } catch (error) {
    conversationHistory.pop();
    throw error;
  }
}

export function resetConversation(): void {
  conversationHistory = [
    { role: 'system', content: 'You are a helpful and polite chat assistant.' }
  ];
}

export function setConversationHistory(messages: OpenAIMessage[]) {
    conversationHistory = [
        { role: 'system', content: 'You are a helpful and polite chat assistant.' },
        ...messages
    ];
}
