import { RootState } from '@/lib/store';

export const selectMessages = (state: RootState) => state.chat.messages;
export const selectLoading = (state: RootState) => state.chat.loading;
export const selectError = (state: RootState) => state.chat.error;
export const selectConversationId = (state: RootState) =>
  state.chat.conversationId;
export const selectActiveView = (state: RootState) => state.chat.activeView;
export const selectConversations = (state: RootState) => state.chat.conversations;
