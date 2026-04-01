import { render, screen } from '@testing-library/react';
import { MessageBubble } from './MessageBubble';
import { Message } from '@/types/chat';

describe('MessageBubble', () => {
    const userMessage: Message = {
        id: '1',
        role: 'user',
        content: 'hello there',
        timestamp: Date.now()
    };

    const assistantMessage: Message = {
        id: '2',
        role: 'assistant',
        content: 'how can I help?',
        timestamp: Date.now()
    };

    test('renders user message correctly', () => {
        render(<MessageBubble message={userMessage} />);
        expect(screen.getByText('You')).toBeVisible();
        expect(screen.getByText('hello there')).toBeVisible();
    });

    test('renders assistant message correctly', () => {
        render(<MessageBubble message={assistantMessage} />);
        expect(screen.getByText('Assistant')).toBeVisible();
        expect(screen.getByText('how can I help?')).toBeVisible();
    });

    test('shows "..." when no content', () => {
        const emptyMsg: Message = { ...userMessage, content: '' };
        render(<MessageBubble message={emptyMsg} />);
        expect(screen.getByText('...')).toBeVisible();
    });
});
