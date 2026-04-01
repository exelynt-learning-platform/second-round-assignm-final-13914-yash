'use client';

import { memo } from 'react';
import { Message } from '@/types/chat';
import { motion } from 'framer-motion';
import { User, Zap, Copy, RefreshCw, CheckCheck, FileText } from 'lucide-react';
import { useState } from 'react';

interface MessageBubbleProps {
  message: Message;
  onRetry?: (messageId: string) => void;
}

export const MessageBubble = memo(
  function MessageBubble({ message, onRetry }: MessageBubbleProps) {
    const isUser  = message.role === 'user';
    const [copied, setCopied] = useState(false);

    const handleCopy = async () => {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    };

    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
        className="w-full group"
      >
        {isUser ? (
          /* ── User message: left-pinned, minimal ─ */
          <div className="flex justify-start">
            <div style={{ maxWidth: '72%' }}>
              {/* Role label */}
              <div
                className="flex items-center justify-start gap-1.5 mb-1.5 pl-1"
              >
                <User className="w-3 h-3" style={{ color: 'var(--text-ghost)' }} />
                <span
                  className="text-[9px] font-bold uppercase tracking-[0.16em]"
                  style={{ color: 'var(--text-ghost)', fontFamily: 'var(--font-mono)' }}
                >
                  You
                </span>
              </div>

              {/* Bubble — Rounded Pill Style */}
              <div
                className="text-[14px] leading-[1.65] font-medium transition-all duration-200"
                style={{
                  padding: '12px 18px',
                  background: 'var(--bg-raised)',
                  borderRadius: '16px',
                  color: 'var(--text-primary)',
                  wordBreak: 'break-word',
                  whiteSpace: 'pre-wrap',
                  boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
                }}
              >
                {message.fileMetadata && (
                  <div 
                    className="flex items-center gap-3 mb-3 p-2.5 rounded-[12px] bg-white/[0.03] border border-white/10"
                    style={{ minWidth: '220px', maxWidth: '300px' }}
                  >
                    <div 
                      className="flex items-center justify-center flex-shrink-0"
                      style={{ 
                        width: 40, 
                        height: 40, 
                        borderRadius: '10px', 
                        background: '#ef4444' // Match user image red
                      }}
                    >
                      <FileText className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex flex-col min-w-0 overflow-hidden">
                      <span className="text-[12px] font-bold text-white leading-tight truncate">
                        {message.fileMetadata.name}
                      </span>
                      <span className="text-[10px] text-white/40 uppercase font-mono mt-0.5">
                        {message.fileMetadata.type}
                      </span>
                    </div>
                  </div>
                )}
                {message.content && <p>{message.content}</p>}
                {!message.content && !message.fileMetadata && <span>...</span>}
              </div>
            </div>
          </div>
        ) : (
          /* ── AI message: right-anchored, full-width feel ─ */
          <div className="flex justify-end">
            <div className="flex flex-col items-end gap-2" style={{ maxWidth: '88%' }}>
              {/* Role row */}
              <div className="flex items-center gap-2 mb-0.5 mr-2">
                <span
                  className="text-[9px] font-bold uppercase tracking-[0.16em]"
                  style={{ color: 'var(--accent)', fontFamily: 'var(--font-mono)' }}
                >
                  Assistant
                </span>
                <div
                  className="flex items-center justify-center flex-shrink-0"
                  style={{
                    width: 22,
                    height: 22,
                    background: 'var(--accent)',
                    borderRadius: '11px',
                  }}
                >
                  <Zap className="w-3 h-3" style={{ color: '#080808', strokeWidth: 2.5 }} />
                </div>
              </div>

            {/* Content block — Rounded Style */}
            <div
              className="text-[14px] leading-[1.75] relative transition-all duration-200"
              style={{
                padding: '16px 24px',
                background: 'var(--bg-surface)',
                border: '1px solid rgba(255, 255, 255, 0.15)',
                borderRadius: '24px',
                color: 'var(--text-secondary)',
                wordBreak: 'break-word',
                whiteSpace: 'pre-wrap',
                boxShadow: '0 4px 24px rgba(0,0,0,0.4)',
              }}
            >
              {message.content}
            </div>

            {/* Action row — hover-reveal */}
            <div className="flex items-center justify-end gap-3 pr-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
              <button
                onClick={() => onRetry?.(message.id)}
                className="flex items-center gap-1.5 transition-colors duration-150"
                style={{ color: 'var(--text-ghost)' }}
                onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.color = 'var(--text-secondary)'; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.color = 'var(--text-ghost)'; }}
              >
                <span className="text-[9px] font-bold uppercase tracking-[0.12em]" style={{ fontFamily: 'var(--font-mono)' }}>
                  Retry
                </span>
                <RefreshCw className="w-3 h-3" />
              </button>
              <button
                onClick={handleCopy}
                className="flex items-center gap-1.5 transition-colors duration-150"
                style={{ color: 'var(--text-ghost)' }}
                onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.color = 'var(--accent)'; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.color = 'var(--text-ghost)'; }}
              >
                <span className="text-[9px] font-bold uppercase tracking-[0.12em]" style={{ fontFamily: 'var(--font-mono)' }}>
                  {copied ? 'Copied' : 'Copy'}
                </span>
                {copied
                  ? <CheckCheck className="w-3 h-3" />
                  : <Copy className="w-3 h-3" />}
              </button>
            </div>
          </div>
        </div>
        )}
      </motion.div>
    );
  },
  (prev, next) =>
    prev.message.content === next.message.content &&
    prev.message.id === next.message.id
);
