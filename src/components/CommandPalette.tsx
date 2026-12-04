import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react';
import type { Theme } from '../types';
import { Icon, type IconName } from './Icons';

export interface PaletteAction {
  id: string;
  label: string;
  hint?: string;
  icon: IconName;
  keywords?: string;
  run: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  theme: Theme;
  actions: PaletteAction[];
  onClose: () => void;
}

export default function CommandPalette({ open, theme, actions, onClose }: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return actions;
    return actions.filter((action) =>
      [action.label, action.hint ?? '', action.keywords ?? '']
        .join(' ')
        .toLowerCase()
        .includes(needle),
    );
  }, [actions, query]);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setActive(0);
    const timer = window.setTimeout(() => inputRef.current?.focus(), 30);
    return () => window.clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    setActive(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const choose = (action: PaletteAction | undefined) => {
    if (!action) return;
    onClose();
    action.run();
  };

  const onInputKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActive((value) => (filtered.length === 0 ? 0 : (value + 1) % filtered.length));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActive((value) =>
        filtered.length === 0 ? 0 : (value - 1 + filtered.length) % filtered.length,
      );
    } else if (event.key === 'Enter') {
      event.preventDefault();
      choose(filtered[active]);
    }
  };

  return (
    <div
      className="palette-overlay"
      data-theme={theme}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="palette" role="dialog" aria-modal="true" aria-label="Command menu">
        <div className="palette-search">
          <Icon name="search" size={17} />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={onInputKeyDown}
            placeholder="Search commands, views and projects…"
            aria-label="Search commands"
            spellCheck={false}
          />
          <kbd>Esc</kbd>
        </div>
        <div className="palette-list" role="listbox" aria-label="Commands">
          {filtered.length === 0 ? (
            <div className="palette-empty">
              <Icon name="search" size={22} />
              <strong>No matching command</strong>
              <span>Try “theme”, “preview”, “export” or “settings”.</span>
            </div>
          ) : (
            filtered.map((action, index) => (
              <button
                key={action.id}
                type="button"
                role="option"
                aria-selected={index === active}
                className={'palette-item' + (index === active ? ' active' : '')}
                onMouseEnter={() => setActive(index)}
                onClick={() => choose(action)}
              >
                <span className="palette-item-icon">
                  <Icon name={action.icon} size={16} />
                </span>
                <span className="palette-item-copy">
                  <span className="palette-item-label">{action.label}</span>
                  {action.hint && <span className="palette-item-hint">{action.hint}</span>}
                </span>
                <span className="palette-enter">↵</span>
              </button>
            ))
          )}
        </div>
        <div className="palette-foot">
          <span>
            <kbd className="palette-kbd">↑</kbd>
            <kbd className="palette-kbd">↓</kbd> navigate
          </span>
          <span>
            <kbd className="palette-kbd">↵</kbd> run
          </span>
          <span>
            <kbd className="palette-kbd">Esc</kbd> close
          </span>
        </div>
      </div>
    </div>
  );
}
