import { createAsyncThunk } from '@reduxjs/toolkit';
import { Message } from '@/types/chat';
import { sendChatMessageStream } from '@/lib/openaiService';
import { addMessage, updateMessage } from './chatSlice';

export const sendMessageThunk = createAsyncThunk<
  void,
  { content: string; fileMetadata?: { name: string; type: string; content: string } },
  {
    rejectValue: string;
  }
>(
  'chat/sendMessage',
  async ({ content, fileMetadata }, { dispatch, rejectWithValue }) => {
    try {
      const userMessage: Message = {
        id: `msg-${Date.now()}-user`,
        role: 'user',
        content,
        timestamp: Date.now(),
        fileMetadata,
      };

      // Add user message to state immediately
      dispatch(addMessage(userMessage));

      const assistantId = `msg-${Date.now()}-assistant`;
      const assistantMessage: Message = {
        id: assistantId,
        role: 'assistant',
        content: '', // Start empty
        timestamp: Date.now() + 1,
      };

      // Add assistant placeholder to state
      dispatch(addMessage(assistantMessage));
      
      const combinedContent = fileMetadata 
        ? `${content}\n\n[File Attached: ${fileMetadata.name}]\n${fileMetadata.content}` 
        : content;
      
      // Fetch and stream content
      let lastUpdateTime = 0;
      let latestContent = '';
      const THROTTLE_MS = 32; // ~30fps for smooth updates

      await sendChatMessageStream(
        combinedContent, 
        (chunkContent) => {
            latestContent = chunkContent;
            const now = Date.now();
            if (now - lastUpdateTime > THROTTLE_MS) {
              dispatch(updateMessage({ id: assistantId, content: latestContent }));
              lastUpdateTime = now;
            }
        }
      );

      // Ensure final content is dispatched after stream finishes
      dispatch(updateMessage({ id: assistantId, content: latestContent }));

    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Failed to send message';
      return rejectWithValue(errorMessage);
    }
  }
);

export const retryMessageThunk = createAsyncThunk<
  void,
  { assistantId: string; content: string; fileMetadata?: { name: string; type: string; content: string } },
  {
    rejectValue: string;
  }
>(
  'chat/retryMessage',
  async ({ assistantId, content, fileMetadata }, { dispatch, rejectWithValue }) => {
    try {
      // Clear the assistant message content first to show it's re-generating
      dispatch(updateMessage({ id: assistantId, content: '' }));

      const combinedContent = fileMetadata 
        ? `${content}\n\n[File Attached: ${fileMetadata.name}]\n${fileMetadata.content}` 
        : content;
      
      let lastUpdateTime = 0;
      let latestContent = '';
      const THROTTLE_MS = 32;

      await sendChatMessageStream(
        combinedContent, 
        (chunkContent) => {
            latestContent = chunkContent;
            const now = Date.now();
            if (now - lastUpdateTime > THROTTLE_MS) {
              dispatch(updateMessage({ id: assistantId, content: latestContent }));
              lastUpdateTime = now;
            }
        }
      );

      // Ensure final content is dispatched after stream finishes
      dispatch(updateMessage({ id: assistantId, content: latestContent }));

    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Failed to retry message';
      return rejectWithValue(errorMessage);
    }
  }
);
