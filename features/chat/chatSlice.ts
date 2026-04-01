import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { ChatState, Message, ActiveView, Conversation } from '@/types/chat';
import { sendMessageThunk, retryMessageThunk } from './chatThunks';

// Helper to interact with LocalStorage
const STORAGE_KEY = 'chatbox_data';

const getInitialState = (): ChatState => {
  const defaultState: ChatState = {
    messages: [],
    loading: false,
    error: null,
    conversationId: null,
    activeView: 'conversations',
    conversations: [],
  };

  if (typeof window !== 'undefined') {
    try {
      const storedData = localStorage.getItem(STORAGE_KEY);
      if (storedData) {
        const parsed = JSON.parse(storedData);
        return {
          ...defaultState,
          conversations: parsed.conversations || [],
          activeView: parsed.activeView || 'conversations',
        };
      }
    } catch (e) {
      console.error('Failed to parse stored chat data:', e);
    }
  }

  return defaultState;
};

const saveToStorage = (conversations: Conversation[], activeView: ActiveView) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ conversations, activeView }));
  }
};

const chatSlice = createSlice({
  name: 'chat',
  initialState: getInitialState(),
  reducers: {
    setActiveView: (state, action: PayloadAction<ActiveView>) => {
      state.activeView = action.payload;
      saveToStorage(state.conversations, state.activeView);
    },
    resetChat: (state) => {
      state.messages = [];
      state.error = null;
      state.conversationId = null;
      saveToStorage(state.conversations, state.activeView);
    },
    setConversations: (state, action: PayloadAction<Conversation[]>) => {
      state.conversations = action.payload;
      saveToStorage(state.conversations, state.activeView);
    },
    setConversationId: (state, action: PayloadAction<string | null>) => {
      state.conversationId = action.payload;
    },
    loadConversation: (state, action: PayloadAction<string | null>) => {
      if (!action.payload) {
          state.messages = [];
          state.conversationId = null;
          return;
      }
      const conv = state.conversations.find(c => c.id === action.payload);
      if (conv) {
        state.messages = conv.messages || [];
        state.conversationId = conv.id;
        state.activeView = 'conversations';
      }
    },
    deleteConversation: (state, action: PayloadAction<string>) => {
      state.conversations = state.conversations.filter(c => c.id !== action.payload);
      if (state.conversationId === action.payload) {
        state.messages = [];
        state.conversationId = null;
      }
      saveToStorage(state.conversations, state.activeView);
    },
    clearError: (state) => {
      state.error = null;
    },
    addMessage: (state, action: PayloadAction<Message>) => {
      state.messages.push(action.payload);
      
      // Ensure we have a conversationId
      if (!state.conversationId && action.payload.role === 'user') {
        state.conversationId = `conv-${Date.now()}`;
      }

      // Update or add to conversations history
      const existingConvIndex = state.conversations.findIndex(c => c.id === state.conversationId);
      if (existingConvIndex !== -1) {
        state.conversations[existingConvIndex].messages = state.messages;
        state.conversations[existingConvIndex].updatedAt = Date.now();
      } else if (state.conversationId) {
        // Create new conversation entry if it's the first message
        const title = action.payload.role === 'user' ? action.payload.content.slice(0, 30) + (action.payload.content.length > 30 ? '...' : '') : 'New Chat';
        state.conversations.unshift({
          id: state.conversationId,
          title: title,
          messages: state.messages,
          updatedAt: Date.now()
        });
      }
      saveToStorage(state.conversations, state.activeView);
    },
    updateMessage: (state, action: PayloadAction<{ id: string; content: string }>) => {
      const message = state.messages.find((m) => m.id === action.payload.id);
      if (message) {
        message.content = action.payload.content;
      }
      
      // Keep conversation entry in sync
      const conv = state.conversations.find(c => c.id === state.conversationId);
      if (conv) {
        conv.messages = state.messages;
        conv.updatedAt = Date.now();
      }
      saveToStorage(state.conversations, state.activeView);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(sendMessageThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(sendMessageThunk.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(sendMessageThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(retryMessageThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(retryMessageThunk.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(retryMessageThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { 
    setActiveView, 
    resetChat, 
    clearError, 
    addMessage, 
    updateMessage, 
    loadConversation, 
    setConversations, 
    setConversationId,
    deleteConversation
} = chatSlice.actions;

export default chatSlice.reducer;
