'use client';

import {
  Sparkles,
  Video,
  Wallet,
  Bookmark,
  Book,
  Plus,
  Settings,
} from 'lucide-react';
import { useState } from 'react';

const TOOLS = [
  { icon: Sparkles, label: 'AI Tools' },
  { icon: Video,    label: 'Video' },
  { icon: Wallet,   label: 'Wallet' },
  { icon: Bookmark, label: 'Bookmarks' },
  { icon: Book,     label: 'Knowledge' },
  { icon: Plus,     label: 'New Tool' },
];

export function RightSidebar() {
  const [activeIdx, setActiveIdx] = useState(0);

  return (
    <nav
      className="flex-shrink-0 flex flex-col items-center py-5 gap-1"
      style={{
        width: 56,
        background: 'var(--bg-base)',
        borderLeft: '1px solid var(--border-soft)',
      }}
    >
      {/* Tool icons */}
      <div className="flex flex-col items-center gap-1 flex-1">
        {TOOLS.map(({ icon: Icon, label }, i) => {
          const isActive = i === activeIdx;
          return (
            <div key={label} className="relative group">
              <button
                onClick={() => setActiveIdx(i)}
                title={label}
                className="flex items-center justify-center transition-all duration-150 active:scale-90"
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 'var(--radius-sm)',
                  border: isActive ? '1px solid var(--accent-border)' : '1px solid transparent',
                  background: isActive ? 'var(--accent-muted)' : 'transparent',
                  color: isActive ? 'var(--accent)' : 'var(--text-muted)',
                  position: 'relative',
                }}
                onMouseEnter={(e) => {
                  if (!isActive) {
                    (e.currentTarget as HTMLButtonElement).style.background = 'var(--bg-raised)';
                    (e.currentTarget as HTMLButtonElement).style.color = 'var(--text-secondary)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isActive) {
                    (e.currentTarget as HTMLButtonElement).style.background = 'transparent';
                    (e.currentTarget as HTMLButtonElement).style.color = 'var(--text-muted)';
                  }
                }}
              >
                {/* Amber active bar on left edge */}
                {isActive && (
                  <span
                    className="absolute left-0 top-2 bottom-2 w-[2px] rounded-full"
                    style={{ background: 'var(--accent)' }}
                  />
                )}
                <Icon className="w-4 h-4" />
              </button>

              {/* Tooltip */}
              <div
                className="pointer-events-none absolute right-[calc(100%+10px)] top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-150 whitespace-nowrap z-50"
                style={{
                  padding: '4px 10px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-hard)',
                  background: 'var(--bg-overlay)',
                  color: 'var(--text-secondary)',
                  fontSize: 10,
                  fontWeight: 700,
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                  fontFamily: 'var(--font-mono)',
                }}
              >
                {label}
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom: settings + avatar */}
      <div className="flex flex-col items-center gap-3">
        <button
          title="Settings"
          className="flex items-center justify-center transition-all duration-150 active:scale-90"
          style={{
            width: 36,
            height: 36,
            borderRadius: 'var(--radius-sm)',
            color: 'var(--text-muted)',
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLButtonElement).style.color = 'var(--text-secondary)';
            (e.currentTarget as HTMLButtonElement).style.background = 'var(--bg-raised)';
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLButtonElement).style.color = 'var(--text-muted)';
            (e.currentTarget as HTMLButtonElement).style.background = 'transparent';
          }}
        >
          <Settings className="w-4 h-4" />
        </button>

        {/* User avatar */}
        <div
          className="flex items-center justify-center text-[11px] font-bold"
          style={{
            width: 32,
            height: 32,
            borderRadius: 'var(--radius-sm)',
            background: 'var(--accent)',
            color: '#080808',
            letterSpacing: '-0.01em',
          }}
        >
          U
        </div>
      </div>
    </nav>
  );
}
