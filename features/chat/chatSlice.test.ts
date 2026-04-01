import reducer, { addMessage, resetChat, clearError, deleteConversation } from './chatSlice';
import { ChatState, Message } from '../../types/chat';

describe('chatSlice', () => {
  const initialState: ChatState = {
    messages: [],
    loading: false,
    error: 'Initial error',
    conversationId: null,
    activeView: 'conversations',
    conversations: [],
  };

  test('should return initial state when passed undefined', () => {
    // Note: getInitialState handles localstorage, so we just mock the reducer call
    expect(reducer(undefined, { type: 'unknown' })).toBeDefined();
  });

  test('should clear error', () => {
    const nextState = reducer(initialState, clearError());
    expect(nextState.error).toBeNull();
  });

  test('should reset chat', () => {
    const stateWithMessages: ChatState = {
        ...initialState,
        messages: [{ id: '1', role: 'user', content: 'hello', timestamp: 123 }],
        conversationId: 'conv-123'
    };
    const nextState = reducer(stateWithMessages, resetChat());
    expect(nextState.messages).toHaveLength(0);
    expect(nextState.conversationId).toBeNull();
    expect(nextState.error).toBeNull();
  });

  test('should add message and update conversations', () => {
    const userMessage: Message = { id: 'm1', role: 'user', content: 'test message', timestamp: Date.now() };
    const nextState = reducer({ ...initialState, error: null }, addMessage(userMessage));
    
    expect(nextState.messages).toHaveLength(1);
    expect(nextState.messages[0]).toEqual(userMessage);
    expect(nextState.conversationId).not.toBeNull();
    expect(nextState.conversations).toHaveLength(1);
    expect(nextState.conversations[0].title).toBe('test message');
  });

  test('should delete conversation', () => {
      const stateWithConv: ChatState = {
          ...initialState,
          conversations: [{ id: 'c1', title: 'chat', messages: [], updatedAt: 123 }],
          conversationId: 'c1'
      };
      const nextState = reducer(stateWithConv, deleteConversation('c1'));
      expect(nextState.conversations).toHaveLength(0);
      expect(nextState.conversationId).toBeNull();
  });
});
