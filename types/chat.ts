export type ActiveView = 'conversations';

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  fileMetadata?: {
    name: string;
    type: string;
    content: string;
  };
}

export interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  updatedAt: number;
}

export interface ChatState {
  messages: Message[];
  loading: boolean;
  error: string | null;
  conversationId: string | null;
  activeView: ActiveView;
  conversations: Conversation[];
}
