import React, { useContext, useEffect, useMemo, useState } from 'react';
import { ThemeContext } from '../context/ThemeContext';
import { PortfolioContext } from '../context/PortfolioContext';
import { getBackendUrl } from './ChatbotPage';
import { LOGO_OPTIONS } from '../utils/logoMap';

const TOKEN_STORAGE_KEY = 'portfolio_admin_token';

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: 'grid' },
  { id: 'messages', label: 'Messages', icon: 'mail' },
  { id: 'header', label: 'Header', icon: 'user' },
  { id: 'about', label: 'About', icon: 'sparkles' },
  { id: 'experience', label: 'Experience', icon: 'briefcase' },
  { id: 'projects', label: 'Projects', icon: 'code' },
  { id: 'skills', label: 'Skills', icon: 'layers' },
  { id: 'education', label: 'Education', icon: 'cap' },
  { id: 'certificates', label: 'Certificates', icon: 'award' },
];

const DOT_COLOR_OPTIONS = ['blue', 'orange', 'emerald', 'violet', 'cyan', 'pink'];
const SKILL_COLOR_OPTIONS = [
  { value: 'text-blue-500', label: 'Blue' },
  { value: 'text-emerald-500', label: 'Emerald' },
  { value: 'text-violet-500', label: 'Violet' },
  { value: 'text-orange-500', label: 'Orange' },
  { value: 'text-cyan-500', label: 'Cyan' },
  { value: 'text-pink-500', label: 'Pink' },
];

const nextId = (items) => {
  const numericIds = (items || []).map((x) => Number(x.id)).filter((n) => !Number.isNaN(n));
  return numericIds.length ? Math.max(...numericIds) + 1 : 1;
};

const moveItem = (arr, index, delta) => {
  const target = index + delta;
  if (target < 0 || target >= arr.length) return arr;
  const copy = [...arr];
  const [item] = copy.splice(index, 1);
  copy.splice(target, 0, item);
  return copy;
};

const linesToArray = (value) => value.split('\n').map((s) => s.trim()).filter(Boolean);
const commaToArray = (value) => value.split(',').map((s) => s.trim()).filter(Boolean);

const formatRelativeDate = (iso) => {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  const diffSec = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diffSec < 60) return 'Just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  if (diffSec < 604800) return `${Math.floor(diffSec / 86400)}d ago`;
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
};

const NavIcon = ({ name, className = 'w-4 h-4' }) => {
  const props = { className, fill: 'none', viewBox: '0 0 24 24', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' };
  switch (name) {
    case 'grid':
      return <svg {...props}><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></svg>;
    case 'mail':
      return <svg {...props}><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" /><polyline points="22,6 12,13 2,6" /></svg>;
    case 'user':
      return <svg {...props}><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>;
    case 'sparkles':
      return <svg {...props}><path d="M12 3l1.9 5.8a2 2 0 0 0 1.3 1.3L21 12l-5.8 1.9a2 2 0 0 0-1.3 1.3L12 21l-1.9-5.8a2 2 0 0 0-1.3-1.3L3 12l5.8-1.9a2 2 0 0 0 1.3-1.3L12 3z" /></svg>;
    case 'briefcase':
      return <svg {...props}><rect x="2" y="7" width="20" height="14" rx="2" /><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" /></svg>;
    case 'code':
      return <svg {...props}><polyline points="16 18 22 12 16 6" /><polyline points="8 6 2 12 8 18" /></svg>;
    case 'layers':
      return <svg {...props}><polygon points="12 2 2 7 12 12 22 7 12 2" /><polyline points="2 17 12 22 22 17" /><polyline points="2 12 12 17 22 12" /></svg>;
    case 'cap':
      return <svg {...props}><path d="M22 10L12 5 2 10l10 5 10-5z" /><path d="M6 12v5c3 3 9 3 12 0v-5" /></svg>;
    case 'award':
      return <svg {...props}><circle cx="12" cy="8" r="6" /><path d="M15.477 12.89L17 22l-5-3-5 3 1.523-9.11" /></svg>;
    default:
      return null;
  }
};

export default function AdminPage({ onExit }) {
  const { theme, toggleTheme } = useContext(ThemeContext);
  const { refreshPortfolio } = useContext(PortfolioContext);

  const [token, setToken] = useState(() => sessionStorage.getItem(TOKEN_STORAGE_KEY) || '');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [draft, setDraft] = useState(null);
  const [originalSnapshot, setOriginalSnapshot] = useState('');
  const [activeTab, setActiveTab] = useState('overview');
  const [githubConfigured, setGithubConfigured] = useState(false);
  const [repoInfo, setRepoInfo] = useState('');
  const [loadingData, setLoadingData] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  // Messages inbox state
  const [messages, setMessages] = useState([]);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [messageFilter, setMessageFilter] = useState('all'); // 'all' | 'unread' | 'read'
  const [messageSearch, setMessageSearch] = useState('');
  const [confirmDeleteMsgId, setConfirmDeleteMsgId] = useState(null);

  // Editor UX state
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedKeys, setExpandedKeys] = useState({});
  const [confirmDeleteKey, setConfirmDeleteKey] = useState(null);

  const isDirty = useMemo(() => {
    if (!draft || !originalSnapshot) return false;
    return JSON.stringify(draft) !== originalSnapshot;
  }, [draft, originalSnapshot]);

  const unreadCount = useMemo(
    () => messages.filter((m) => !m.read).length,
    [messages]
  );

  const totalRoles = useMemo(
    () => (draft?.experience || []).reduce((sum, e) => sum + (e.roles?.length || 0), 0),
    [draft]
  );

  const totalSkills = useMemo(
    () => (draft?.skills || []).reduce((sum, c) => sum + (c.skills?.length || 0), 0),
    [draft]
  );

  const showToast = (type, message) => {
    setToast({ type, message });
    window.clearTimeout(window.__adminToastTimer);
    window.__adminToastTimer = window.setTimeout(() => setToast(null), 5000);
  };

  const isDark = theme === 'dark';
  const pageBg = isDark ? 'bg-[#0f0f0e] text-[#e8e6e1]' : 'bg-gray-100 text-gray-900';
  const panelBg = isDark ? 'bg-[#1a1a18] border-[#2a2a28]' : 'bg-white border-gray-200';
  const subCardBg = isDark ? 'bg-[#21211e] border-[#2e2e2a]' : 'bg-gray-50/90 border-gray-200';
  const dividerCls = isDark ? 'border-[#2a2a28]' : 'border-gray-200';
  const inputCls = isDark
    ? 'w-full rounded-lg border border-[#34342f] bg-[#141412] px-3 py-2 text-xs text-[#e8e6e1] placeholder-[#6b665c] focus:outline-none focus:border-orange-500/70 transition-colors'
    : 'w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-xs text-gray-900 placeholder-gray-400 focus:outline-none focus:border-[#179cf0] transition-colors';
  const labelCls = `block text-[10px] font-semibold uppercase tracking-wider mb-1 ${isDark ? 'text-[#9e988c]' : 'text-gray-500'}`;
  const mutedCls = isDark ? 'text-[#857f72]' : 'text-gray-500';
  const primaryBtn = isDark
    ? 'bg-orange-500 hover:bg-orange-600 text-white shadow-sm shadow-orange-500/20'
    : 'bg-[#179cf0] hover:bg-[#0f7fd4] text-white shadow-sm shadow-blue-500/20';
  const ghostBtn = isDark
    ? 'border border-[#32322e] text-[#c8c4bc] hover:bg-[#242420]'
    : 'border border-gray-300 text-gray-700 hover:bg-gray-100';
  const accentText = isDark ? 'text-orange-400' : 'text-[#179cf0]';

  const handleLogout = () => {
    sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    setToken('');
    setDraft(null);
    setMessages([]);
    setOriginalSnapshot('');
    setToast(null);
  };

  const loadAdminPortfolio = async (activeToken) => {
    setLoadingData(true);
    try {
      const res = await fetch(`${getBackendUrl()}/api/admin/portfolio`, {
        headers: { Authorization: `Bearer ${activeToken}` },
        cache: 'no-store',
      });
      if (res.status === 401) {
        handleLogout();
        setLoginError('Session expired. Please log in again.');
        return;
      }
      if (!res.ok) throw new Error(`Failed to load portfolio (${res.status})`);
      const payload = await res.json();
      setDraft(payload.data);
      setOriginalSnapshot(JSON.stringify(payload.data));
      setGithubConfigured(Boolean(payload.github_configured));
      setRepoInfo(`${payload.repo} · ${payload.branch}`);
    } catch (err) {
      showToast('error', err.message);
    } finally {
      setLoadingData(false);
    }
  };

  const loadMessages = async (activeToken) => {
    setMessagesLoading(true);
    try {
      const res = await fetch(`${getBackendUrl()}/api/admin/messages`, {
        headers: { Authorization: `Bearer ${activeToken}` },
        cache: 'no-store',
      });
      if (res.status === 401) return;
      if (!res.ok) throw new Error(`Failed to load messages (${res.status})`);
      const payload = await res.json();
      setMessages(Array.isArray(payload.messages) ? payload.messages : []);
    } catch (err) {
      showToast('error', err.message);
    } finally {
      setMessagesLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      loadAdminPortfolio(token);
      loadMessages(token);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  // Ctrl+S / Cmd+S shortcut to save
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        if (token && draft && isDirty && !saving) {
          e.preventDefault();
          handleSave();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  // Reset search & delete confirmation when switching tabs
  useEffect(() => {
    setSearchQuery('');
    setConfirmDeleteKey(null);
  }, [activeTab]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    try {
      const res = await fetch(`${getBackendUrl()}/api/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.detail || `Login failed (${res.status})`);
      sessionStorage.setItem(TOKEN_STORAGE_KEY, data.token);
      setToken(data.token);
      setPassword('');
    } catch (err) {
      setLoginError(err.message);
    } finally {
      setLoggingIn(false);
    }
  };

  const handleSave = async () => {
    if (!draft) return;
    setSaving(true);
    try {
      const res = await fetch(`${getBackendUrl()}/api/admin/portfolio`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(draft),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) {
        handleLogout();
        setLoginError('Session expired. Please log in again.');
        return;
      }
      if (!res.ok) throw new Error(data.detail || `Save failed (${res.status})`);
      setOriginalSnapshot(JSON.stringify(draft));
      await refreshPortfolio();

      if (data.github_status === 'committed') {
        showToast(
          'success',
          `Saved & committed ${(data.commits || []).length} files to GitHub.${data.rag_reingest_scheduled ? ' RAG re-index running.' : ''}`
        );
      } else if (data.github_status === 'skipped_no_token') {
        showToast('warning', 'Saved live locally. Set GITHUB_TOKEN to auto-commit to GitHub.');
      } else {
        showToast('warning', 'Saved live locally, but some GitHub commits returned warnings.');
      }
    } catch (err) {
      showToast('error', err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDiscard = () => {
    if (!originalSnapshot) return;
    setDraft(JSON.parse(originalSnapshot));
    showToast('info', 'Unsaved changes discarded.');
  };

  const handleExportJson = () => {
    if (!draft) return;
    const blob = new Blob([JSON.stringify(draft, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `portfolio-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('success', 'Downloaded portfolio JSON backup.');
  };

  const handleToggleMessageRead = async (msg) => {
    try {
      const res = await fetch(`${getBackendUrl()}/api/admin/messages/${msg.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ read: !msg.read }),
      });
      if (!res.ok) throw new Error('Failed to update message.');
      setMessages((prev) => prev.map((m) => (m.id === msg.id ? { ...m, read: !m.read } : m)));
    } catch (err) {
      showToast('error', err.message);
    }
  };

  const handleDeleteMessage = async (msgId) => {
    try {
      const res = await fetch(`${getBackendUrl()}/api/admin/messages/${msgId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Failed to delete message.');
      setMessages((prev) => prev.filter((m) => m.id !== msgId));
      setConfirmDeleteMsgId(null);
      showToast('success', 'Message deleted.');
    } catch (err) {
      showToast('error', err.message);
    }
  };

  const updateSection = (section, value) => {
    setDraft((prev) => ({ ...prev, [section]: value }));
  };

  const toggleExpanded = (key) => {
    setExpandedKeys((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const setAllExpanded = (prefix, ids, open) => {
    setExpandedKeys((prev) => {
      const next = { ...prev };
      ids.forEach((id) => {
        next[`${prefix}-${id}`] = open;
      });
      return next;
    });
  };

  const handleConfirmDelete = (key, onDelete) => {
    if (confirmDeleteKey === key) {
      onDelete();
      setConfirmDeleteKey(null);
    } else {
      setConfirmDeleteKey(key);
      window.setTimeout(() => {
        setConfirmDeleteKey((curr) => (curr === key ? null : curr));
      }, 4000);
    }
  };

  const filteredMessages = useMemo(() => {
    const q = messageSearch.trim().toLowerCase();
    return messages.filter((m) => {
      if (messageFilter === 'unread' && m.read) return false;
      if (messageFilter === 'read' && !m.read) return false;
      if (!q) return true;
      return (
        (m.name || '').toLowerCase().includes(q) ||
        (m.email || '').toLowerCase().includes(q) ||
        (m.message || '').toLowerCase().includes(q)
      );
    });
  }, [messages, messageFilter, messageSearch]);

  const query = searchQuery.trim().toLowerCase();

  // ── Login Screen ──
  if (!token) {
    return (
      <div className={`min-h-screen flex items-center justify-center p-4 ${pageBg}`}>
        <div className={`w-full max-w-sm border rounded-2xl p-6 shadow-2xl ${panelBg}`}>
          <div className="flex items-start justify-between mb-5">
            <div>
              <div className="inline-flex items-center gap-2 mb-1">
                <span className={`w-2 h-2 rounded-full ${isDark ? 'bg-orange-500' : 'bg-[#179cf0]'}`} />
                <span className={`text-[10px] font-bold uppercase tracking-widest ${accentText}`}>Master Control</span>
              </div>
              <h1 className="text-lg font-bold tracking-tight">Portfolio Admin</h1>
              <p className={`text-xs mt-0.5 ${mutedCls}`}>Manage content, RAG sync &amp; inbox messages</p>
            </div>
            <button type="button" onClick={toggleTheme} className={`px-2.5 py-1 rounded-lg text-[11px] cursor-pointer ${ghostBtn}`}>
              {isDark ? 'Light' : 'Dark'}
            </button>
          </div>

          <form onSubmit={handleLogin} className="space-y-3">
            <div>
              <label className={labelCls}>Master Password</label>
              <input
                type="password"
                className={inputCls}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter ADMIN_PASSWORD"
                autoFocus
                required
              />
            </div>

            {loginError && (
              <div className="text-xs px-3 py-2 rounded-lg border border-red-500/40 bg-red-500/10 text-red-400">
                {loginError}
              </div>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className={`w-full py-2.5 rounded-lg text-xs font-semibold transition-all cursor-pointer disabled:opacity-60 ${primaryBtn}`}
            >
              {loggingIn ? 'Authenticating...' : 'Unlock Dashboard'}
            </button>
          </form>

          <button
            type="button"
            onClick={onExit}
            className={`w-full mt-3 py-2 rounded-lg text-xs font-medium cursor-pointer ${ghostBtn}`}
          >
            Back to Portfolio
          </button>
        </div>
      </div>
    );
  }

  // ── Main Dashboard ──
  return (
    <div className={`min-h-screen ${pageBg}`}>
      {/* Toast notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 max-w-sm animate-fade-in">
          <div
            className={`px-4 py-3 rounded-xl border shadow-xl text-xs font-medium flex items-start gap-2.5 backdrop-blur-md ${
              toast.type === 'success'
                ? isDark ? 'bg-emerald-950/90 border-emerald-700/60 text-emerald-300' : 'bg-emerald-50 border-emerald-300 text-emerald-800'
                : toast.type === 'warning'
                  ? isDark ? 'bg-amber-950/90 border-amber-700/60 text-amber-300' : 'bg-amber-50 border-amber-300 text-amber-800'
                  : toast.type === 'info'
                    ? isDark ? 'bg-[#242420]/95 border-[#3a3a35] text-[#e8e6e1]' : 'bg-white border-gray-300 text-gray-800'
                    : isDark ? 'bg-red-950/90 border-red-700/60 text-red-300' : 'bg-red-50 border-red-300 text-red-800'
            }`}
          >
            <span className="flex-1 leading-relaxed">{toast.message}</span>
            <button type="button" onClick={() => setToast(null)} className="opacity-70 hover:opacity-100 cursor-pointer">×</button>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto p-3 sm:p-5 space-y-4">
        {/* Sticky Top Header Bar */}
        <header className={`sticky top-3 z-30 border rounded-2xl px-4 py-3 shadow-lg backdrop-blur-md flex flex-wrap items-center justify-between gap-3 ${panelBg}`}>
          <div className="flex items-center gap-3 min-w-0">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm text-white shrink-0 ${
              isDark ? 'bg-gradient-to-br from-orange-500 to-amber-600' : 'bg-gradient-to-br from-[#179cf0] to-[#0f7fd4]'
            }`}>
              AK
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-sm font-bold tracking-tight">Portfolio Master Console</h1>
                {isDirty ? (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/15 text-amber-500 border border-amber-500/30">
                    Unsaved changes
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/15 text-emerald-500 border border-emerald-500/30">
                    Up to date
                  </span>
                )}
              </div>
              <p className={`text-[11px] truncate ${mutedCls}`}>
                {githubConfigured ? `GitHub Sync Active · ${repoInfo}` : 'Local Mode · Set GITHUB_TOKEN to auto-commit'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isDirty && (
              <button type="button" onClick={handleDiscard} className={`px-3 py-1.5 rounded-lg text-xs cursor-pointer ${ghostBtn}`}>
                Discard
              </button>
            )}
            <button type="button" onClick={handleExportJson} className={`px-3 py-1.5 rounded-lg text-xs cursor-pointer hidden sm:inline-flex ${ghostBtn}`}>
              Export JSON
            </button>
            <button type="button" onClick={toggleTheme} className={`px-3 py-1.5 rounded-lg text-xs cursor-pointer ${ghostBtn}`}>
              {isDark ? 'Light' : 'Dark'}
            </button>
            <button type="button" onClick={onExit} className={`px-3 py-1.5 rounded-lg text-xs cursor-pointer ${ghostBtn}`}>
              View Site
            </button>
            <button type="button" onClick={handleLogout} className={`px-3 py-1.5 rounded-lg text-xs cursor-pointer ${ghostBtn}`}>
              Logout
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving || !draft || !isDirty}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all disabled:opacity-50 ${primaryBtn}`}
              title="Ctrl+S / Cmd+S"
            >
              {saving ? 'Syncing...' : 'Save & Sync'}
            </button>
          </div>
        </header>

        {/* Layout: Sidebar + Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-[220px_1fr] gap-4 items-start">
          {/* Sidebar Navigation */}
          <aside className={`border rounded-2xl p-2.5 lg:sticky lg:top-24 ${panelBg}`}>
            <nav className="flex lg:flex-col gap-1 overflow-x-auto no-scrollbar">
              {NAV_ITEMS.map((item) => {
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap cursor-pointer transition-all ${
                      active
                        ? isDark
                          ? 'bg-orange-500/15 text-orange-400 border border-orange-500/30'
                          : 'bg-blue-50 text-[#179cf0] border border-blue-200'
                        : isDark
                          ? 'text-[#c8c4bc] border border-transparent hover:bg-[#242420]'
                          : 'text-gray-600 border border-transparent hover:bg-gray-100'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <NavIcon name={item.icon} className="w-3.5 h-3.5 shrink-0" />
                      {item.label}
                    </span>
                    {item.id === 'messages' && unreadCount > 0 && (
                      <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold leading-none ${
                        isDark ? 'bg-orange-500 text-white' : 'bg-[#179cf0] text-white'
                      }`}>
                        {unreadCount}
                      </span>
                    )}
                    {item.id === 'projects' && draft && (
                      <span className={`text-[10px] ${mutedCls}`}>{draft.projects.length}</span>
                    )}
                    {item.id === 'experience' && draft && (
                      <span className={`text-[10px] ${mutedCls}`}>{draft.experience.length}</span>
                    )}
                  </button>
                );
              })}
            </nav>
          </aside>

          {/* Main Workspace */}
          <main className={`border rounded-2xl p-4 sm:p-5 min-h-[540px] ${panelBg}`}>
            {loadingData || !draft ? (
              <div className={`py-16 text-center text-xs ${mutedCls}`}>Loading dashboard...</div>
            ) : (
              <>
                {/* ── OVERVIEW ── */}
                {activeTab === 'overview' && (
                  <div className="space-y-5">
                    <div>
                      <h2 className="text-base font-bold">Welcome back, {draft.header?.name?.split(' ')[0] || 'Ayush'}</h2>
                      <p className={`text-xs mt-0.5 ${mutedCls}`}>
                        Tip: Press <kbd className={`px-1.5 py-0.5 rounded border text-[10px] ${dividerCls}`}>Ctrl+S</kbd> anytime to save &amp; commit changes to GitHub and refresh your RAG chatbot.
                      </p>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      {[
                        { label: 'Unread Messages', value: unreadCount, sub: `${messages.length} total`, tab: 'messages', highlight: unreadCount > 0 },
                        { label: 'Projects', value: draft.projects.length, sub: 'Case studies', tab: 'projects' },
                        { label: 'Experience', value: draft.experience.length, sub: `${totalRoles} roles`, tab: 'experience' },
                        { label: 'Skills', value: totalSkills, sub: `${draft.skills.length} categories`, tab: 'skills' },
                      ].map((stat) => (
                        <button
                          key={stat.label}
                          type="button"
                          onClick={() => setActiveTab(stat.tab)}
                          className={`text-left p-4 rounded-xl border transition-all hover:-translate-y-0.5 cursor-pointer ${subCardBg} ${
                            stat.highlight
                              ? isDark ? 'border-orange-500/50' : 'border-blue-400'
                              : ''
                          }`}
                        >
                          <p className={`text-[10px] font-semibold uppercase tracking-wider ${mutedCls}`}>{stat.label}</p>
                          <p className={`text-2xl font-bold mt-1 ${stat.highlight ? accentText : ''}`}>{stat.value}</p>
                          <p className={`text-[11px] mt-0.5 ${mutedCls}`}>{stat.sub}</p>
                        </button>
                      ))}
                    </div>

                    {/* Recent Messages Preview */}
                    <div className={`border rounded-xl p-4 space-y-3 ${subCardBg}`}>
                      <div className="flex items-center justify-between">
                        <h3 className="text-xs font-bold uppercase tracking-wider">Recent Messages</h3>
                        <button type="button" onClick={() => setActiveTab('messages')} className={`text-xs font-medium cursor-pointer ${accentText}`}>
                          Open Inbox →
                        </button>
                      </div>
                      {messages.length === 0 ? (
                        <p className={`text-xs ${mutedCls}`}>No messages yet. Messages sent from your portfolio contact form will appear here.</p>
                      ) : (
                        <div className="space-y-2">
                          {messages.slice(0, 4).map((m) => (
                            <div key={m.id} className={`p-3 rounded-lg border flex items-start justify-between gap-3 ${panelBg}`}>
                              <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                  {!m.read && <span className={`w-2 h-2 rounded-full shrink-0 ${isDark ? 'bg-orange-500' : 'bg-[#179cf0]'}`} />}
                                  <span className="text-xs font-semibold truncate">{m.name}</span>
                                  <span className={`text-[10px] ${mutedCls}`}>{m.email}</span>
                                </div>
                                <p className={`text-xs mt-1 line-clamp-2 ${mutedCls}`}>{m.message}</p>
                              </div>
                              <span className={`text-[10px] shrink-0 ${mutedCls}`}>{formatRelativeDate(m.createdAt)}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Quick Actions */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          const newId = nextId(draft.projects);
                          updateSection('projects', [
                            { id: newId, title: 'New Project', liveUrl: '', githubUrl: '', videoUrl: '', problem: '', architecture: '', outcome: '', technologies: [] },
                            ...draft.projects,
                          ]);
                          setExpandedKeys((p) => ({ ...p, [`proj-${newId}`]: true }));
                          setActiveTab('projects');
                        }}
                        className={`p-3.5 rounded-xl border text-left transition-all hover:-translate-y-0.5 cursor-pointer ${subCardBg}`}
                      >
                        <p className={`text-xs font-bold ${accentText}`}>+ Add Project</p>
                        <p className={`text-[11px] mt-0.5 ${mutedCls}`}>Publish a new case study &amp; sync RAG</p>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const newId = nextId(draft.experience);
                          updateSection('experience', [
                            { id: newId, company: 'New Company', logo: null, roles: [{ title: 'Role Title', period: '', location: '', bullets: [] }] },
                            ...draft.experience,
                          ]);
                          setExpandedKeys((p) => ({ ...p, [`exp-${newId}`]: true }));
                          setActiveTab('experience');
                        }}
                        className={`p-3.5 rounded-xl border text-left transition-all hover:-translate-y-0.5 cursor-pointer ${subCardBg}`}
                      >
                        <p className={`text-xs font-bold ${accentText}`}>+ Add Experience</p>
                        <p className={`text-[11px] mt-0.5 ${mutedCls}`}>Add internship or job role</p>
                      </button>
                      <button
                        type="button"
                        onClick={() => loadMessages(token)}
                        className={`p-3.5 rounded-xl border text-left transition-all hover:-translate-y-0.5 cursor-pointer ${subCardBg}`}
                      >
                        <p className={`text-xs font-bold ${accentText}`}>↻ Refresh Inbox</p>
                        <p className={`text-[11px] mt-0.5 ${mutedCls}`}>Check for new contact submissions</p>
                      </button>
                    </div>
                  </div>
                )}

                {/* ── MESSAGES INBOX ── */}
                {activeTab === 'messages' && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h2 className="text-base font-bold">Messages Inbox</h2>
                        <p className={`text-xs ${mutedCls}`}>{messages.length} total · {unreadCount} unread</p>
                      </div>
                      <button type="button" onClick={() => loadMessages(token)} className={`px-3 py-1.5 rounded-lg text-xs cursor-pointer ${ghostBtn}`}>
                        {messagesLoading ? 'Refreshing...' : '↻ Refresh'}
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-2 items-center">
                      <div className="flex gap-1">
                        {['all', 'unread', 'read'].map((f) => (
                          <button
                            key={f}
                            type="button"
                            onClick={() => setMessageFilter(f)}
                            className={`px-3 py-1.5 rounded-lg text-xs capitalize cursor-pointer transition-colors ${
                              messageFilter === f ? primaryBtn : ghostBtn
                            }`}
                          >
                            {f} {f === 'unread' ? `(${unreadCount})` : ''}
                          </button>
                        ))}
                      </div>
                      <div className="flex-1 min-w-[200px]">
                        <input
                          className={inputCls}
                          placeholder="Search name, email, or message..."
                          value={messageSearch}
                          onChange={(e) => setMessageSearch(e.target.value)}
                        />
                      </div>
                    </div>

                    {filteredMessages.length === 0 ? (
                      <div className={`py-14 text-center rounded-xl border border-dashed ${dividerCls}`}>
                        <p className={`text-xs ${mutedCls}`}>
                          {messages.length === 0 ? 'No messages received yet.' : 'No messages match your filter.'}
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {filteredMessages.map((msg) => (
                          <div
                            key={msg.id}
                            className={`p-4 rounded-xl border transition-all ${subCardBg} ${
                              !msg.read ? (isDark ? 'border-orange-500/40' : 'border-blue-300') : ''
                            }`}
                          >
                            <div className="flex flex-wrap items-start justify-between gap-2">
                              <div className="min-w-0">
                                <div className="flex items-center gap-2 flex-wrap">
                                  {!msg.read && (
                                    <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider ${
                                      isDark ? 'bg-orange-500/20 text-orange-400' : 'bg-blue-100 text-[#179cf0]'
                                    }`}>
                                      New
                                    </span>
                                  )}
                                  <h3 className="text-sm font-bold">{msg.name}</h3>
                                  <a href={`mailto:${msg.email}`} className={`text-xs hover:underline ${accentText}`}>
                                    {msg.email}
                                  </a>
                                </div>
                                <p className={`text-[10px] mt-0.5 ${mutedCls}`} title={msg.createdAt}>
                                  {formatRelativeDate(msg.createdAt)} · {msg.createdAt ? new Date(msg.createdAt).toLocaleString() : ''}
                                </p>
                              </div>
                              <div className="flex flex-wrap gap-1.5">
                                <a
                                  href={`mailto:${msg.email}?subject=${encodeURIComponent(`Re: Message from ${msg.name}`)}`}
                                  className={`px-2.5 py-1 rounded-lg text-[11px] font-medium ${primaryBtn}`}
                                >
                                  Reply
                                </a>
                                <button
                                  type="button"
                                  onClick={() => handleToggleMessageRead(msg)}
                                  className={`px-2.5 py-1 rounded-lg text-[11px] cursor-pointer ${ghostBtn}`}
                                >
                                  {msg.read ? 'Mark Unread' : 'Mark Read'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (confirmDeleteMsgId === msg.id) {
                                      handleDeleteMessage(msg.id);
                                    } else {
                                      setConfirmDeleteMsgId(msg.id);
                                      window.setTimeout(() => setConfirmDeleteMsgId((c) => (c === msg.id ? null : c)), 4000);
                                    }
                                  }}
                                  className={`px-2.5 py-1 rounded-lg text-[11px] border cursor-pointer ${
                                    confirmDeleteMsgId === msg.id
                                      ? 'bg-red-500 text-white border-red-500'
                                      : 'text-red-400 border-red-500/30 hover:bg-red-500/10'
                                  }`}
                                >
                                  {confirmDeleteMsgId === msg.id ? 'Confirm?' : 'Delete'}
                                </button>
                              </div>
                            </div>
                            <div className={`mt-3 pt-3 border-t text-xs leading-relaxed whitespace-pre-wrap ${dividerCls}`}>
                              {msg.message}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* ── HEADER ── */}
                {activeTab === 'header' && (
                  <div className="space-y-4">
                    <h2 className="text-base font-bold">Header &amp; Profile</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className={labelCls}>Full Name</label>
                        <input className={inputCls} value={draft.header.name || ''} onChange={(e) => updateSection('header', { ...draft.header, name: e.target.value })} />
                      </div>
                      <div>
                        <label className={labelCls}>Role Title</label>
                        <input className={inputCls} value={draft.header.title || ''} onChange={(e) => updateSection('header', { ...draft.header, title: e.target.value })} />
                      </div>
                      <div className="md:col-span-2">
                        <label className={labelCls}>Headline / Tagline</label>
                        <textarea rows={3} className={inputCls} value={draft.header.headline || ''} onChange={(e) => updateSection('header', { ...draft.header, headline: e.target.value })} />
                      </div>
                      <div className="md:col-span-2">
                        <label className={labelCls}>Skills Accent Line</label>
                        <input className={inputCls} value={draft.header.skillsLine || ''} onChange={(e) => updateSection('header', { ...draft.header, skillsLine: e.target.value })} />
                      </div>
                      <div>
                        <label className={labelCls}>Status Badges (comma-separated)</label>
                        <input className={inputCls} value={(draft.header.badges || []).join(', ')} onChange={(e) => updateSection('header', { ...draft.header, badges: commaToArray(e.target.value) })} />
                      </div>
                      <div>
                        <label className={labelCls}>Email</label>
                        <input className={inputCls} value={draft.header.email || ''} onChange={(e) => updateSection('header', { ...draft.header, email: e.target.value })} />
                      </div>
                      <div>
                        <label className={labelCls}>Phone</label>
                        <input className={inputCls} value={draft.header.phone || ''} onChange={(e) => updateSection('header', { ...draft.header, phone: e.target.value })} />
                      </div>
                      {['linkedin', 'github', 'x', 'instagram'].map((net) => (
                        <div key={net}>
                          <label className={labelCls}>{net} URL</label>
                          <input
                            className={inputCls}
                            value={draft.header.socials?.[net] || ''}
                            onChange={(e) =>
                              updateSection('header', {
                                ...draft.header,
                                socials: { ...(draft.header.socials || {}), [net]: e.target.value },
                              })
                            }
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* ── ABOUT ── */}
                {activeTab === 'about' && (
                  <div className="space-y-5">
                    <h2 className="text-base font-bold">About Section</h2>
                    <div className={`p-4 rounded-xl border space-y-3 ${subCardBg}`}>
                      <div className="flex items-center justify-between">
                        <h3 className="text-xs font-bold uppercase tracking-wider">Banner Paragraphs (**bold** supported)</h3>
                        <button
                          type="button"
                          onClick={() => updateSection('about', { ...draft.about, paragraphs: [...(draft.about.paragraphs || []), ''] })}
                          className={`px-2.5 py-1 rounded text-[11px] cursor-pointer ${ghostBtn}`}
                        >
                          + Add Paragraph
                        </button>
                      </div>
                      {(draft.about.paragraphs || []).map((p, i) => (
                        <div key={i} className="space-y-1">
                          <div className="flex justify-between items-center">
                            <span className={`text-[10px] ${mutedCls}`}>Paragraph {i + 1}</span>
                            <button
                              type="button"
                              onClick={() => updateSection('about', { ...draft.about, paragraphs: draft.about.paragraphs.filter((_, idx) => idx !== i) })}
                              className="text-[10px] text-red-400 cursor-pointer"
                            >
                              Remove
                            </button>
                          </div>
                          <textarea
                            rows={3}
                            className={inputCls}
                            value={p}
                            onChange={(e) => {
                              const next = [...draft.about.paragraphs];
                              next[i] = e.target.value;
                              updateSection('about', { ...draft.about, paragraphs: next });
                            }}
                          />
                        </div>
                      ))}
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <h3 className="text-xs font-bold uppercase tracking-wider">Bento Grid Cards</h3>
                        <button
                          type="button"
                          onClick={() =>
                            updateSection('about', {
                              ...draft.about,
                              cards: [...(draft.about.cards || []), { title: 'New Card', dotColor: 'blue', colSpan: 1, text: '' }],
                            })
                          }
                          className={`px-2.5 py-1 rounded text-[11px] cursor-pointer ${primaryBtn}`}
                        >
                          + Add Card
                        </button>
                      </div>
                      {(draft.about.cards || []).map((card, i) => (
                        <div key={i} className={`p-3.5 rounded-xl border space-y-2 ${subCardBg}`}>
                          <div className="flex flex-wrap gap-2 items-center justify-between">
                            <span className={`text-[11px] font-semibold ${mutedCls}`}>{card.title || `Card ${i + 1}`}</span>
                            <div className="flex gap-1.5">
                              <button type="button" onClick={() => updateSection('about', { ...draft.about, cards: moveItem(draft.about.cards, i, -1) })} className={`px-2 py-0.5 rounded text-[10px] cursor-pointer ${ghostBtn}`}>↑</button>
                              <button type="button" onClick={() => updateSection('about', { ...draft.about, cards: moveItem(draft.about.cards, i, 1) })} className={`px-2 py-0.5 rounded text-[10px] cursor-pointer ${ghostBtn}`}>↓</button>
                              <button
                                type="button"
                                onClick={() => handleConfirmDelete(`about-card-${i}`, () => updateSection('about', { ...draft.about, cards: draft.about.cards.filter((_, idx) => idx !== i) }))}
                                className={`px-2 py-0.5 rounded text-[10px] border cursor-pointer ${
                                  confirmDeleteKey === `about-card-${i}` ? 'bg-red-500 text-white border-red-500' : 'text-red-400 border-red-500/30'
                                }`}
                              >
                                {confirmDeleteKey === `about-card-${i}` ? 'Confirm?' : 'Delete'}
                              </button>
                            </div>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                            <input
                              className={inputCls}
                              placeholder="Title"
                              value={card.title}
                              onChange={(e) => {
                                const next = [...draft.about.cards];
                                next[i] = { ...card, title: e.target.value };
                                updateSection('about', { ...draft.about, cards: next });
                              }}
                            />
                            <select
                              className={inputCls}
                              value={card.dotColor}
                              onChange={(e) => {
                                const next = [...draft.about.cards];
                                next[i] = { ...card, dotColor: e.target.value };
                                updateSection('about', { ...draft.about, cards: next });
                              }}
                            >
                              {DOT_COLOR_OPTIONS.map((c) => <option key={c} value={c}>{c}</option>)}
                            </select>
                            <select
                              className={inputCls}
                              value={card.colSpan}
                              onChange={(e) => {
                                const next = [...draft.about.cards];
                                next[i] = { ...card, colSpan: Number(e.target.value) };
                                updateSection('about', { ...draft.about, cards: next });
                              }}
                            >
                              <option value={1}>Width: 1 col</option>
                              <option value={2}>Width: 2 cols</option>
                              <option value={3}>Width: Full (3 cols)</option>
                            </select>
                          </div>
                          <textarea
                            rows={2}
                            className={inputCls}
                            placeholder="Card text (**bold** supported)"
                            value={card.text}
                            onChange={(e) => {
                              const next = [...draft.about.cards];
                              next[i] = { ...card, text: e.target.value };
                              updateSection('about', { ...draft.about, cards: next });
                            }}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* ── EXPERIENCE ── */}
                {activeTab === 'experience' && (
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h2 className="text-base font-bold">Experience ({draft.experience.length})</h2>
                      <div className="flex flex-wrap gap-1.5">
                        <button type="button" onClick={() => setAllExpanded('exp', draft.experience.map((e) => e.id), true)} className={`px-2.5 py-1.5 rounded-lg text-[11px] cursor-pointer ${ghostBtn}`}>Expand All</button>
                        <button type="button" onClick={() => setAllExpanded('exp', draft.experience.map((e) => e.id), false)} className={`px-2.5 py-1.5 rounded-lg text-[11px] cursor-pointer ${ghostBtn}`}>Collapse All</button>
                        <button
                          type="button"
                          onClick={() => {
                            const newId = nextId(draft.experience);
                            updateSection('experience', [
                              { id: newId, company: 'New Company', logo: null, roles: [{ title: 'Role Title', period: '', location: '', bullets: [''] }] },
                              ...draft.experience,
                            ]);
                            setExpandedKeys((p) => ({ ...p, [`exp-${newId}`]: true }));
                          }}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${primaryBtn}`}
                        >
                          + Add Experience
                        </button>
                      </div>
                    </div>

                    <input className={inputCls} placeholder="Filter experience by company or role..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />

                    {draft.experience.map((entry, idx) => {
                      const matches = !query || entry.company.toLowerCase().includes(query) || (entry.roles || []).some((r) => (r.title || '').toLowerCase().includes(query));
                      if (!matches) return null;
                      const key = `exp-${entry.id}`;
                      const isOpen = Boolean(expandedKeys[key]);
                      return (
                        <div key={entry.id} className={`rounded-xl border overflow-hidden ${subCardBg}`}>
                          <div className="flex flex-wrap justify-between items-center gap-2 p-3.5 cursor-pointer" onClick={() => toggleExpanded(key)}>
                            <div className="min-w-0">
                              <p className="text-xs font-bold truncate">{entry.company || 'Untitled'}</p>
                              <p className={`text-[11px] truncate ${mutedCls}`}>
                                {(entry.roles || []).map((r) => r.title).filter(Boolean).join(' · ') || 'No roles'}
                              </p>
                            </div>
                            <div className="flex gap-1.5" onClick={(e) => e.stopPropagation()}>
                              <button type="button" onClick={() => updateSection('experience', moveItem(draft.experience, idx, -1))} className={`px-2 py-0.5 rounded text-[10px] cursor-pointer ${ghostBtn}`}>↑</button>
                              <button type="button" onClick={() => updateSection('experience', moveItem(draft.experience, idx, 1))} className={`px-2 py-0.5 rounded text-[10px] cursor-pointer ${ghostBtn}`}>↓</button>
                              <button type="button" onClick={() => toggleExpanded(key)} className={`px-2 py-0.5 rounded text-[10px] cursor-pointer ${ghostBtn}`}>{isOpen ? 'Hide' : 'Edit'}</button>
                              <button
                                type="button"
                                onClick={() => handleConfirmDelete(key, () => updateSection('experience', draft.experience.filter((_, i) => i !== idx)))}
                                className={`px-2 py-0.5 rounded text-[10px] border cursor-pointer ${
                                  confirmDeleteKey === key ? 'bg-red-500 text-white border-red-500' : 'text-red-400 border-red-500/30'
                                }`}
                              >
                                {confirmDeleteKey === key ? 'Confirm?' : 'Delete'}
                              </button>
                            </div>
                          </div>

                          {isOpen && (
                            <div className={`p-4 pt-3 border-t space-y-3 ${dividerCls}`}>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                <div>
                                  <label className={labelCls}>Company / Organization</label>
                                  <input className={inputCls} value={entry.company} onChange={(e) => { const next = [...draft.experience]; next[idx] = { ...entry, company: e.target.value }; updateSection('experience', next); }} />
                                </div>
                                <div>
                                  <label className={labelCls}>Logo</label>
                                  <select className={inputCls} value={entry.logo || ''} onChange={(e) => { const next = [...draft.experience]; next[idx] = { ...entry, logo: e.target.value || null }; updateSection('experience', next); }}>
                                    {LOGO_OPTIONS.map((opt) => <option key={opt.value || 'none'} value={opt.value}>{opt.label}</option>)}
                                  </select>
                                </div>
                              </div>

                              {(entry.roles || []).map((role, rIdx) => (
                                <div key={rIdx} className={`p-3 rounded-lg border space-y-2 ${panelBg}`}>
                                  <div className="flex justify-between items-center">
                                    <span className={`text-[10px] font-semibold uppercase ${mutedCls}`}>Role {rIdx + 1}</span>
                                    {entry.roles.length > 1 && (
                                      <button
                                        type="button"
                                        onClick={() => {
                                          const next = [...draft.experience];
                                          next[idx] = { ...entry, roles: entry.roles.filter((_, i) => i !== rIdx) };
                                          updateSection('experience', next);
                                        }}
                                        className="text-[10px] text-red-400 cursor-pointer"
                                      >
                                        Remove Role
                                      </button>
                                    )}
                                  </div>
                                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                                    <input className={inputCls} placeholder="Role title" value={role.title} onChange={(e) => { const next = [...draft.experience]; const roles = [...entry.roles]; roles[rIdx] = { ...role, title: e.target.value }; next[idx] = { ...entry, roles }; updateSection('experience', next); }} />
                                    <input className={inputCls} placeholder="Period" value={role.period} onChange={(e) => { const next = [...draft.experience]; const roles = [...entry.roles]; roles[rIdx] = { ...role, period: e.target.value }; next[idx] = { ...entry, roles }; updateSection('experience', next); }} />
                                    <input className={inputCls} placeholder="Location" value={role.location || ''} onChange={(e) => { const next = [...draft.experience]; const roles = [...entry.roles]; roles[rIdx] = { ...role, location: e.target.value }; next[idx] = { ...entry, roles }; updateSection('experience', next); }} />
                                  </div>
                                  <div>
                                    <label className={labelCls}>Bullet Points (one per line)</label>
                                    <textarea rows={4} className={inputCls} value={(role.bullets || []).join('\n')} onChange={(e) => { const next = [...draft.experience]; const roles = [...entry.roles]; roles[rIdx] = { ...role, bullets: linesToArray(e.target.value) }; next[idx] = { ...entry, roles }; updateSection('experience', next); }} />
                                  </div>
                                </div>
                              ))}
                              <button
                                type="button"
                                onClick={() => {
                                  const next = [...draft.experience];
                                  next[idx] = { ...entry, roles: [...(entry.roles || []), { title: '', period: '', location: '', bullets: [] }] };
                                  updateSection('experience', next);
                                }}
                                className={`px-2.5 py-1 rounded text-[11px] cursor-pointer ${ghostBtn}`}
                              >
                                + Add Role
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* ── PROJECTS ── */}
                {activeTab === 'projects' && (
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h2 className="text-base font-bold">Projects ({draft.projects.length})</h2>
                      <div className="flex flex-wrap gap-1.5">
                        <button type="button" onClick={() => setAllExpanded('proj', draft.projects.map((p) => p.id), true)} className={`px-2.5 py-1.5 rounded-lg text-[11px] cursor-pointer ${ghostBtn}`}>Expand All</button>
                        <button type="button" onClick={() => setAllExpanded('proj', draft.projects.map((p) => p.id), false)} className={`px-2.5 py-1.5 rounded-lg text-[11px] cursor-pointer ${ghostBtn}`}>Collapse All</button>
                        <button
                          type="button"
                          onClick={() => {
                            const newId = nextId(draft.projects);
                            updateSection('projects', [
                              { id: newId, title: 'New Project', liveUrl: '', githubUrl: '', videoUrl: '', problem: '', architecture: '', outcome: '', technologies: [] },
                              ...draft.projects,
                            ]);
                            setExpandedKeys((p) => ({ ...p, [`proj-${newId}`]: true }));
                          }}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${primaryBtn}`}
                        >
                          + Add Project
                        </button>
                      </div>
                    </div>

                    <input className={inputCls} placeholder="Filter projects by title or tech..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />

                    {draft.projects.map((proj, idx) => {
                      const matches = !query || proj.title.toLowerCase().includes(query) || (proj.technologies || []).join(' ').toLowerCase().includes(query);
                      if (!matches) return null;
                      const key = `proj-${proj.id}`;
                      const isOpen = Boolean(expandedKeys[key]);
                      return (
                        <div key={proj.id} className={`rounded-xl border overflow-hidden ${subCardBg}`}>
                          <div className="flex flex-wrap justify-between items-center gap-2 p-3.5 cursor-pointer" onClick={() => toggleExpanded(key)}>
                            <div className="min-w-0">
                              <p className="text-xs font-bold truncate">{proj.title || 'Untitled Project'}</p>
                              <p className={`text-[11px] truncate ${mutedCls}`}>{(proj.technologies || []).slice(0, 5).join(', ') || 'No tech tags'}</p>
                            </div>
                            <div className="flex gap-1.5" onClick={(e) => e.stopPropagation()}>
                              <button type="button" onClick={() => updateSection('projects', moveItem(draft.projects, idx, -1))} className={`px-2 py-0.5 rounded text-[10px] cursor-pointer ${ghostBtn}`}>↑</button>
                              <button type="button" onClick={() => updateSection('projects', moveItem(draft.projects, idx, 1))} className={`px-2 py-0.5 rounded text-[10px] cursor-pointer ${ghostBtn}`}>↓</button>
                              <button type="button" onClick={() => toggleExpanded(key)} className={`px-2 py-0.5 rounded text-[10px] cursor-pointer ${ghostBtn}`}>{isOpen ? 'Hide' : 'Edit'}</button>
                              <button
                                type="button"
                                onClick={() => handleConfirmDelete(key, () => updateSection('projects', draft.projects.filter((_, i) => i !== idx)))}
                                className={`px-2 py-0.5 rounded text-[10px] border cursor-pointer ${
                                  confirmDeleteKey === key ? 'bg-red-500 text-white border-red-500' : 'text-red-400 border-red-500/30'
                                }`}
                              >
                                {confirmDeleteKey === key ? 'Confirm?' : 'Delete'}
                              </button>
                            </div>
                          </div>

                          {isOpen && (
                            <div className={`p-4 pt-3 border-t grid grid-cols-1 md:grid-cols-2 gap-3 ${dividerCls}`}>
                              <div className="md:col-span-2">
                                <label className={labelCls}>Title</label>
                                <input className={inputCls} value={proj.title} onChange={(e) => { const next = [...draft.projects]; next[idx] = { ...proj, title: e.target.value }; updateSection('projects', next); }} />
                              </div>
                              <div>
                                <label className={labelCls}>GitHub URL</label>
                                <input className={inputCls} value={proj.githubUrl || ''} onChange={(e) => { const next = [...draft.projects]; next[idx] = { ...proj, githubUrl: e.target.value }; updateSection('projects', next); }} />
                              </div>
                              <div>
                                <label className={labelCls}>Live URL</label>
                                <input className={inputCls} value={proj.liveUrl || ''} onChange={(e) => { const next = [...draft.projects]; next[idx] = { ...proj, liveUrl: e.target.value }; updateSection('projects', next); }} />
                              </div>
                              <div>
                                <label className={labelCls}>Demo Video URL</label>
                                <input className={inputCls} value={proj.videoUrl || ''} onChange={(e) => { const next = [...draft.projects]; next[idx] = { ...proj, videoUrl: e.target.value }; updateSection('projects', next); }} />
                              </div>
                              <div>
                                <label className={labelCls}>Technologies (comma-separated)</label>
                                <input className={inputCls} value={(proj.technologies || []).join(', ')} onChange={(e) => { const next = [...draft.projects]; next[idx] = { ...proj, technologies: commaToArray(e.target.value) }; updateSection('projects', next); }} />
                              </div>
                              <div className="md:col-span-2">
                                <label className={labelCls}>Problem</label>
                                <textarea rows={2} className={inputCls} value={proj.problem || ''} onChange={(e) => { const next = [...draft.projects]; next[idx] = { ...proj, problem: e.target.value }; updateSection('projects', next); }} />
                              </div>
                              <div className="md:col-span-2">
                                <label className={labelCls}>Architecture</label>
                                <textarea rows={2} className={inputCls} value={proj.architecture || ''} onChange={(e) => { const next = [...draft.projects]; next[idx] = { ...proj, architecture: e.target.value }; updateSection('projects', next); }} />
                              </div>
                              <div className="md:col-span-2">
                                <label className={labelCls}>Outcome</label>
                                <textarea rows={2} className={inputCls} value={proj.outcome || ''} onChange={(e) => { const next = [...draft.projects]; next[idx] = { ...proj, outcome: e.target.value }; updateSection('projects', next); }} />
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* ── SKILLS ── */}
                {activeTab === 'skills' && (
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <h2 className="text-base font-bold">Skills ({totalSkills})</h2>
                      <button
                        type="button"
                        onClick={() => updateSection('skills', [...draft.skills, { label: 'New Category', color: 'text-blue-500', skills: [] }])}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${primaryBtn}`}
                      >
                        + Add Category
                      </button>
                    </div>

                    {draft.skills.map((cat, idx) => (
                      <div key={idx} className={`p-4 rounded-xl border space-y-2 ${subCardBg}`}>
                        <div className="flex justify-between items-center gap-2">
                          <span className="text-xs font-bold">{cat.label} ({(cat.skills || []).length})</span>
                          <div className="flex gap-1.5">
                            <button type="button" onClick={() => updateSection('skills', moveItem(draft.skills, idx, -1))} className={`px-2 py-0.5 rounded text-[10px] cursor-pointer ${ghostBtn}`}>↑</button>
                            <button type="button" onClick={() => updateSection('skills', moveItem(draft.skills, idx, 1))} className={`px-2 py-0.5 rounded text-[10px] cursor-pointer ${ghostBtn}`}>↓</button>
                            <button
                              type="button"
                              onClick={() => handleConfirmDelete(`skill-${idx}`, () => updateSection('skills', draft.skills.filter((_, i) => i !== idx)))}
                              className={`px-2 py-0.5 rounded text-[10px] border cursor-pointer ${
                                confirmDeleteKey === `skill-${idx}` ? 'bg-red-500 text-white border-red-500' : 'text-red-400 border-red-500/30'
                              }`}
                            >
                              {confirmDeleteKey === `skill-${idx}` ? 'Confirm?' : 'Delete'}
                            </button>
                          </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                          <input className={inputCls} placeholder="Category label" value={cat.label} onChange={(e) => { const next = [...draft.skills]; next[idx] = { ...cat, label: e.target.value }; updateSection('skills', next); }} />
                          <select className={inputCls} value={cat.color || 'text-blue-500'} onChange={(e) => { const next = [...draft.skills]; next[idx] = { ...cat, color: e.target.value }; updateSection('skills', next); }}>
                            {SKILL_COLOR_OPTIONS.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
                          </select>
                        </div>
                        <div>
                          <label className={labelCls}>Skills (comma-separated)</label>
                          <textarea rows={2} className={inputCls} value={(cat.skills || []).join(', ')} onChange={(e) => { const next = [...draft.skills]; next[idx] = { ...cat, skills: commaToArray(e.target.value) }; updateSection('skills', next); }} />
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* ── EDUCATION ── */}
                {activeTab === 'education' && (
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <h2 className="text-base font-bold">Education ({draft.education.length})</h2>
                      <button
                        type="button"
                        onClick={() => updateSection('education', [{ id: nextId(draft.education), institution: 'New Institution', logo: null, degree: '', period: '', location: '', grade: '', highlights: [] }, ...draft.education])}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${primaryBtn}`}
                      >
                        + Add Education
                      </button>
                    </div>

                    {draft.education.map((edu, idx) => (
                      <div key={edu.id} className={`p-4 rounded-xl border space-y-3 ${subCardBg}`}>
                        <div className="flex justify-between items-center gap-2">
                          <span className="text-xs font-bold">{edu.institution}</span>
                          <div className="flex gap-1.5">
                            <button type="button" onClick={() => updateSection('education', moveItem(draft.education, idx, -1))} className={`px-2 py-0.5 rounded text-[10px] cursor-pointer ${ghostBtn}`}>↑</button>
                            <button type="button" onClick={() => updateSection('education', moveItem(draft.education, idx, 1))} className={`px-2 py-0.5 rounded text-[10px] cursor-pointer ${ghostBtn}`}>↓</button>
                            <button
                              type="button"
                              onClick={() => handleConfirmDelete(`edu-${edu.id}`, () => updateSection('education', draft.education.filter((_, i) => i !== idx)))}
                              className={`px-2 py-0.5 rounded text-[10px] border cursor-pointer ${
                                confirmDeleteKey === `edu-${edu.id}` ? 'bg-red-500 text-white border-red-500' : 'text-red-400 border-red-500/30'
                              }`}
                            >
                              {confirmDeleteKey === `edu-${edu.id}` ? 'Confirm?' : 'Delete'}
                            </button>
                          </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <input className={inputCls} placeholder="Institution" value={edu.institution} onChange={(e) => { const next = [...draft.education]; next[idx] = { ...edu, institution: e.target.value }; updateSection('education', next); }} />
                          <select className={inputCls} value={edu.logo || ''} onChange={(e) => { const next = [...draft.education]; next[idx] = { ...edu, logo: e.target.value || null }; updateSection('education', next); }}>
                            {LOGO_OPTIONS.map((opt) => <option key={opt.value || 'none'} value={opt.value}>{opt.label}</option>)}
                          </select>
                          <input className={inputCls} placeholder="Degree" value={edu.degree} onChange={(e) => { const next = [...draft.education]; next[idx] = { ...edu, degree: e.target.value }; updateSection('education', next); }} />
                          <input className={inputCls} placeholder="Period" value={edu.period} onChange={(e) => { const next = [...draft.education]; next[idx] = { ...edu, period: e.target.value }; updateSection('education', next); }} />
                          <input className={inputCls} placeholder="Grade (optional)" value={edu.grade || ''} onChange={(e) => { const next = [...draft.education]; next[idx] = { ...edu, grade: e.target.value }; updateSection('education', next); }} />
                        </div>
                        <div>
                          <label className={labelCls}>Highlights (one per line)</label>
                          <textarea rows={2} className={inputCls} value={(edu.highlights || []).join('\n')} onChange={(e) => { const next = [...draft.education]; next[idx] = { ...edu, highlights: linesToArray(e.target.value) }; updateSection('education', next); }} />
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* ── CERTIFICATES ── */}
                {activeTab === 'certificates' && (
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <h2 className="text-base font-bold">Certificates ({draft.certificates.length})</h2>
                      <button
                        type="button"
                        onClick={() => updateSection('certificates', [{ id: nextId(draft.certificates), title: 'New Certificate', issuer: '', date: '', credentialUrl: '', skills: [] }, ...draft.certificates])}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${primaryBtn}`}
                      >
                        + Add Certificate
                      </button>
                    </div>

                    {draft.certificates.map((cert, idx) => (
                      <div key={cert.id} className={`p-4 rounded-xl border space-y-2 ${subCardBg}`}>
                        <div className="flex justify-between items-center gap-2">
                          <span className="text-xs font-bold">{cert.title}</span>
                          <div className="flex gap-1.5">
                            <button type="button" onClick={() => updateSection('certificates', moveItem(draft.certificates, idx, -1))} className={`px-2 py-0.5 rounded text-[10px] cursor-pointer ${ghostBtn}`}>↑</button>
                            <button type="button" onClick={() => updateSection('certificates', moveItem(draft.certificates, idx, 1))} className={`px-2 py-0.5 rounded text-[10px] cursor-pointer ${ghostBtn}`}>↓</button>
                            <button
                              type="button"
                              onClick={() => handleConfirmDelete(`cert-${cert.id}`, () => updateSection('certificates', draft.certificates.filter((_, i) => i !== idx)))}
                              className={`px-2 py-0.5 rounded text-[10px] border cursor-pointer ${
                                confirmDeleteKey === `cert-${cert.id}` ? 'bg-red-500 text-white border-red-500' : 'text-red-400 border-red-500/30'
                              }`}
                            >
                              {confirmDeleteKey === `cert-${cert.id}` ? 'Confirm?' : 'Delete'}
                            </button>
                          </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                          <input className={inputCls} placeholder="Title" value={cert.title} onChange={(e) => { const next = [...draft.certificates]; next[idx] = { ...cert, title: e.target.value }; updateSection('certificates', next); }} />
                          <input className={inputCls} placeholder="Issuer" value={cert.issuer} onChange={(e) => { const next = [...draft.certificates]; next[idx] = { ...cert, issuer: e.target.value }; updateSection('certificates', next); }} />
                          <input className={inputCls} placeholder="Date" value={cert.date} onChange={(e) => { const next = [...draft.certificates]; next[idx] = { ...cert, date: e.target.value }; updateSection('certificates', next); }} />
                          <input className={inputCls} placeholder="Credential URL (optional)" value={cert.credentialUrl || ''} onChange={(e) => { const next = [...draft.certificates]; next[idx] = { ...cert, credentialUrl: e.target.value }; updateSection('certificates', next); }} />
                        </div>
                        <input className={inputCls} placeholder="Skills (comma-separated)" value={(cert.skills || []).join(', ')} onChange={(e) => { const next = [...draft.certificates]; next[idx] = { ...cert, skills: commaToArray(e.target.value) }; updateSection('certificates', next); }} />
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
