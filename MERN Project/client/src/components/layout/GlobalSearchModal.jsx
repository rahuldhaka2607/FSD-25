import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Calendar,
  ClipboardList,
  Clock,
  Megaphone,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { api } from '@/services/api';
import { Badge } from '@/components/ui/Badge';
import { useAuth } from '@/contexts/AuthContext';

const RECENT_KEY = 'campusplus_recent_searches';

export function GlobalSearchModal({ open, onClose }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [recent, setRecent] = useState(() => {
    try {
      return JSON.parse(window.localStorage.getItem(RECENT_KEY) || '[]');
    } catch {
      return [];
    }
  });
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return undefined;
    const trimmed = query.trim();
    if (!trimmed) {
      setResults(null);
      return undefined;
    }

    const timer = window.setTimeout(async () => {
      setLoading(true);
      try {
        const res = await api.get('/dashboard/search', { params: { q: trimmed } });
        setResults(res.data.data);
      } catch {
        setResults(null);
      } finally {
        setLoading(false);
      }
    }, 220);

    return () => window.clearTimeout(timer);
  }, [query, open]);

  const handleSelect = (to, label) => {
    const next = [label, ...recent.filter((item) => item !== label)].slice(0, 5);
    setRecent(next);
    try {
      window.localStorage.setItem(RECENT_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage error
    }
    onClose?.();
    navigate(to);
  };

  const assignmentRoute = user?.role === 'faculty' ? '/faculty/assignments' : '/assignments';
  const resourceRoute = user?.role === 'faculty' ? '/faculty/resources' : '/resources';

  const hasAny =
    results &&
    (results.assignments?.length ||
      results.subjects?.length ||
      results.resources?.length ||
      results.events?.length ||
      results.announcements?.length);

  return (
    <AnimatePresence>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Global campus search"
          className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh] px-4"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#111B1D]/45 backdrop-blur-[2px]"
          />

          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.16 }}
            className="relative z-10 w-full max-w-2xl overflow-hidden rounded-card border border-line bg-surface shadow-elevated"
          >
            <div className="flex items-center gap-3 border-b border-line-divider px-4 py-3">
              <Search className="h-4 w-4 text-ink-muted shrink-0" aria-hidden="true" />
              <input
                autoFocus
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search assignments, subjects, study resources, events, or notices..."
                className="flex-1 bg-transparent text-sm text-ink-primary placeholder:text-ink-muted focus:outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close search"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-ink-muted hover:bg-surface-secondary hover:text-ink-primary"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-[60vh] overflow-y-auto campus-scrollbar p-4 space-y-4">
              {!query.trim() ? (
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                    Recent searches
                  </p>
                  {recent.length === 0 ? (
                    <p className="mt-3 text-sm text-ink-secondary">
                      Start typing to search across your academic workspace.
                    </p>
                  ) : (
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {recent.map((term) => (
                        <button
                          key={term}
                          type="button"
                          onClick={() => setQuery(term)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface-secondary px-3 py-1.5 text-xs font-medium text-ink-primary hover:border-brand/40"
                        >
                          <Clock className="h-3 w-3 text-ink-muted" />
                          <span>{term}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ) : loading ? (
                <p className="py-8 text-center text-sm text-ink-secondary">Searching workspace...</p>
              ) : !hasAny ? (
                <div className="py-8 text-center">
                  <p className="text-sm font-medium text-ink-primary">
                    No matches found for &ldquo;{query}&rdquo;
                  </p>
                  <p className="mt-1 text-xs text-ink-muted">
                    Try searching by subject code, assignment title, or event category.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {results.assignments?.length > 0 && (
                    <ResultGroup
                      label="Assignments"
                      icon={ClipboardList}
                      items={results.assignments.map((a) => ({
                        id: a._id,
                        title: a.title,
                        meta: a.subject?.code || 'Assignment',
                        to: assignmentRoute,
                      }))}
                      onSelect={handleSelect}
                    />
                  )}
                  {results.subjects?.length > 0 && (
                    <ResultGroup
                      label="Subjects"
                      icon={Calendar}
                      items={results.subjects.map((s) => ({
                        id: s._id,
                        title: s.name,
                        meta: s.code,
                        to: user?.role === 'student' ? '/attendance' : '/timetable',
                      }))}
                      onSelect={handleSelect}
                    />
                  )}
                  {results.resources?.length > 0 && (
                    <ResultGroup
                      label="Study Resources"
                      icon={BookOpen}
                      items={results.resources.map((r) => ({
                        id: r._id,
                        title: r.title,
                        meta: r.category,
                        to: resourceRoute,
                      }))}
                      onSelect={handleSelect}
                    />
                  )}
                  {results.events?.length > 0 && (
                    <ResultGroup
                      label="Campus Events"
                      icon={Sparkles}
                      items={results.events.map((ev) => ({
                        id: ev._id,
                        title: ev.title,
                        meta: ev.venue,
                        to: '/events',
                      }))}
                      onSelect={handleSelect}
                    />
                  )}
                  {results.announcements?.length > 0 && (
                    <ResultGroup
                      label="Announcements"
                      icon={Megaphone}
                      items={results.announcements.map((an) => ({
                        id: an._id,
                        title: an.title,
                        meta: an.scope,
                        to: '/announcements',
                      }))}
                      onSelect={handleSelect}
                    />
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

function ResultGroup({ label, icon: Icon, items, onSelect }) {
  return (
    <div>
      <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
        {label}
      </p>
      <ul className="space-y-1">
        {items.map((item) => (
          <li key={item.id}>
            <button
              type="button"
              onClick={() => onSelect(item.to, item.title)}
              className="flex w-full items-center justify-between gap-3 rounded-control px-3 py-2 text-left hover:bg-surface-secondary transition-colors"
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <Icon className="h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
                <span className="truncate text-sm font-medium text-ink-primary">{item.title}</span>
              </span>
              <Badge variant="neutral">{item.meta}</Badge>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
