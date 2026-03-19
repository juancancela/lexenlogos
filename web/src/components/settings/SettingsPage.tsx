import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, LogOut } from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import { useThemeStore } from '@/stores/themeStore';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { api } from '@/services/api';
import type { UserSettings, Theme } from '@lexenlogos/shared';

export function SettingsPage() {
  const navigate = useNavigate();
  const { user, logout, refreshUser } = useAuthStore();
  const { theme, setTheme } = useThemeStore();
  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    api.settings.get().then((res) => {
      if (res.data) setSettings(res.data);
    });
  }, []);

  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      await api.users.update({ displayName });
      await refreshUser();
      setMessage('Profile updated');
      setTimeout(() => setMessage(''), 2000);
    } catch {
      setMessage('Failed to update');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveSettings = async (updates: Partial<UserSettings>) => {
    const newSettings = { ...settings!, ...updates };
    setSettings(newSettings);
    await api.settings.update(updates);
  };

  return (
    <div className="min-h-screen bg-[var(--bg-primary)]">
      <header className="flex items-center gap-3 h-12 px-4 border-b border-[var(--border)]">
        <button onClick={() => navigate('/')} className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors">
          <ArrowLeft size={18} />
        </button>
        <h1 className="text-sm font-semibold">Settings</h1>
      </header>

      <div className="max-w-lg mx-auto px-4 py-8 space-y-8">
        {/* Profile */}
        <section>
          <h2 className="text-sm font-semibold text-[var(--text-primary)] mb-4">Profile</h2>
          <div className="space-y-4 bg-[var(--bg-editor)] rounded-xl border border-[var(--border)] p-4">
            <Input
              id="display-name"
              label="Display Name"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
            />
            <div>
              <label className="text-sm font-medium text-[var(--text-secondary)]">Email</label>
              <p className="text-sm text-[var(--text-primary)] mt-1">{user?.email}</p>
            </div>
            <div className="flex items-center gap-2">
              <Button size="sm" onClick={handleSaveProfile} disabled={saving}>
                {saving ? 'Saving...' : 'Save'}
              </Button>
              {message && <span className="text-xs text-green-600">{message}</span>}
            </div>
          </div>
        </section>

        {/* Appearance */}
        <section>
          <h2 className="text-sm font-semibold text-[var(--text-primary)] mb-4">Appearance</h2>
          <div className="bg-[var(--bg-editor)] rounded-xl border border-[var(--border)] p-4 space-y-4">
            <div>
              <label className="text-sm font-medium text-[var(--text-secondary)] block mb-2">Theme</label>
              <div className="flex gap-2">
                {(['light', 'dark', 'system'] as Theme[]).map((t) => (
                  <button
                    key={t}
                    onClick={() => { setTheme(t); handleSaveSettings({ theme: t }); }}
                    className={`px-4 py-2 rounded-lg text-sm capitalize transition-colors ${
                      theme === t
                        ? 'bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent)]'
                        : 'bg-[var(--bg-secondary)] text-[var(--text-secondary)] border border-[var(--border)]'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {settings && (
              <div>
                <label className="text-sm font-medium text-[var(--text-secondary)] block mb-2">
                  Editor Font Size: {settings.editorFontSize}px
                </label>
                <input
                  type="range"
                  min={12}
                  max={28}
                  value={settings.editorFontSize}
                  onChange={(e) => handleSaveSettings({ editorFontSize: parseInt(e.target.value) })}
                  className="w-full accent-[var(--accent)]"
                />
              </div>
            )}
          </div>
        </section>

        {/* Account */}
        <section>
          <h2 className="text-sm font-semibold text-[var(--text-primary)] mb-4">Account</h2>
          <div className="bg-[var(--bg-editor)] rounded-xl border border-[var(--border)] p-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => { logout(); navigate('/login'); }}
              className="text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
            >
              <LogOut size={14} />
              Sign Out
            </Button>
          </div>
        </section>
      </div>
    </div>
  );
}
