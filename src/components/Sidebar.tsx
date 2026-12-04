import { useState } from 'react';
import type { Project } from '../types';
import { timeAgo } from '../lib/format';
import { Logo, Icon } from './Icons';

interface SidebarProps {
  projects: Project[];
  activeId: string;
  open: boolean;
  runtime: string;
  routeLabel: string;
  onClose: () => void;
  onSelect: (id: string) => void;
  onNew: () => void;
  onDelete: (id: string) => void;
  onSettings: () => void;
  onPalette: () => void;
}

export default function Sidebar({
  projects,
  activeId,
  open,
  runtime,
  routeLabel,
  onClose,
  onSelect,
  onNew,
  onDelete,
  onSettings,
  onPalette,
}: SidebarProps) {
  const [query, setQuery] = useState('');
  const sorted = [...projects].sort((a, b) => b.updatedAt - a.updatedAt);
  const needle = query.trim().toLowerCase();
  const filtered = needle
    ? sorted.filter((project) => (project.name || 'Untitled project').toLowerCase().includes(needle))
    : sorted;

  return (
    <>
      <div className={'rail-backdrop' + (open ? ' show' : '')} onClick={onClose} />
      <aside className={'rail' + (open ? ' open' : '')}>
        <div className="rail-head">
          <div className="brand">
            <Logo />
            <div>
              <div className="brand-name">CodeFly AI</div>
              <div className="brand-sub">agentic app builder</div>
            </div>
          </div>
          <button className="icon-btn rail-close" onClick={onClose} aria-label="Close menu">
            <Icon name="close" />
          </button>
        </div>

        <button className="rail-command" onClick={onPalette} type="button">
          <Icon name="search" size={15} />
          <span>Search &amp; commands</span>
          <kbd>⌘K</kbd>
        </button>

        <button className="new-project" onClick={onNew} type="button">
          <Icon name="plus" size={16} />
          New project
        </button>

        <div className="rail-label">
          <span>Projects</span>
          <span className="rail-count">{needle ? filtered.length + '/' + projects.length : projects.length}</span>
        </div>

        <div className="rail-search">
          <Icon name="search" size={14} />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Find a project…"
            aria-label="Search projects"
            spellCheck={false}
          />
          {query && (
            <button onClick={() => setQuery('')} aria-label="Clear project search" type="button">
              <Icon name="close" size={12} />
            </button>
          )}
        </div>

        <nav className="project-list" aria-label="Projects">
          {filtered.map((project) => {
            const fileCount = Object.keys(project.files).length;
            return (
              <div
                key={project.id}
                className={'project-row' + (project.id === activeId ? ' active' : '')}
              >
                <button className="project-main" onClick={() => onSelect(project.id)}>
                  <span className="project-dot" />
                  <span className="project-copy">
                    <span className="project-name">{project.name || 'Untitled project'}</span>
                    <span className="project-meta">
                      {fileCount === 0 ? 'empty' : fileCount + ' file' + (fileCount === 1 ? '' : 's')}
                      {' · '}
                      {timeAgo(project.updatedAt)}
                    </span>
                  </span>
                </button>
                <button
                  className="icon-btn project-delete"
                  onClick={(event) => {
                    event.stopPropagation();
                    onDelete(project.id);
                  }}
                  aria-label={'Delete ' + project.name}
                  title="Delete project"
                >
                  <Icon name="trash" size={15} />
                </button>
              </div>
            );
          })}
          {filtered.length === 0 && (
            <div className="rail-empty">
              <Icon name="search" size={17} />
              <span>No project matches “{query.trim()}”.</span>
            </div>
          )}
        </nav>

        <div className="rail-foot">
          <button className="rail-chip" onClick={onSettings} title="Change AI route and limits">
            <span className="live-dot" />
            <span className="rail-chip-label">{routeLabel}</span>
            <Icon name="settings" size={15} />
          </button>
          <div className="rail-note">
            <Icon name="bolt" size={13} />
            keyless · {runtime}
          </div>
        </div>
      </aside>
    </>
  );
}
