import { useState } from 'react';
import { User, Key, Bell, Palette, Save, Eye, EyeOff } from 'lucide-react';
import GlassCard from '../components/ui/GlassCard';

export default function Settings() {
  const [showApiKey, setShowApiKey] = useState(false);
  const [settings, setSettings] = useState({
    name: 'Alex Johnson',
    email: 'alex.johnson@university.edu',
    openai_model: 'gpt-4o-mini',
    api_key: 'sk-...your-key-here',
    notifications: true,
    auto_quiz: true,
    weekly_report: true,
  });

  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-8 max-w-3xl animate-fade-in">
      <div>
        <h1 className="font-geist text-headline-lg text-lumina-on-surface">Settings</h1>
        <p className="text-body-md text-lumina-on-surface-variant mt-1">Manage your account and preferences</p>
      </div>

      {/* Profile */}
      <GlassCard className="p-6" id="profile-settings">
        <div className="flex items-center gap-3 mb-6">
          <User size={20} className="text-lumina-primary-container" />
          <h2 className="font-geist text-headline-sm text-lumina-on-surface">Profile</h2>
        </div>
        <div className="space-y-4">
          <div>
            <label className="text-label-sm font-geist text-lumina-on-surface-variant uppercase tracking-wider mb-2 block">Full Name</label>
            <input
              type="text"
              value={settings.name}
              onChange={(e) => setSettings({ ...settings, name: e.target.value })}
              className="input-field"
              id="settings-name"
            />
          </div>
          <div>
            <label className="text-label-sm font-geist text-lumina-on-surface-variant uppercase tracking-wider mb-2 block">Email</label>
            <input
              type="email"
              value={settings.email}
              onChange={(e) => setSettings({ ...settings, email: e.target.value })}
              className="input-field"
              id="settings-email"
            />
          </div>
        </div>
      </GlassCard>

      {/* API Configuration */}
      <GlassCard className="p-6" id="api-settings">
        <div className="flex items-center gap-3 mb-6">
          <Key size={20} className="text-lumina-primary-container" />
          <h2 className="font-geist text-headline-sm text-lumina-on-surface">API Configuration</h2>
        </div>
        <div className="space-y-4">
          <div>
            <label className="text-label-sm font-geist text-lumina-on-surface-variant uppercase tracking-wider mb-2 block">OpenAI API Key</label>
            <div className="relative">
              <input
                type={showApiKey ? 'text' : 'password'}
                value={settings.api_key}
                onChange={(e) => setSettings({ ...settings, api_key: e.target.value })}
                className="input-field pr-10"
                id="settings-api-key"
              />
              <button
                onClick={() => setShowApiKey(!showApiKey)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-lumina-outline hover:text-lumina-on-surface transition-colors"
              >
                {showApiKey ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            <p className="text-label-sm text-lumina-outline mt-1.5">Stored securely in environment variables</p>
          </div>
          <div>
            <label className="text-label-sm font-geist text-lumina-on-surface-variant uppercase tracking-wider mb-2 block">Model</label>
            <select
              value={settings.openai_model}
              onChange={(e) => setSettings({ ...settings, openai_model: e.target.value })}
              className="input-field"
              id="settings-model"
            >
              <option value="gpt-4o-mini">GPT-4o Mini</option>
              <option value="gpt-4o">GPT-4o</option>
              <option value="gpt-4-turbo">GPT-4 Turbo</option>
            </select>
          </div>
        </div>
      </GlassCard>

      {/* Notifications */}
      <GlassCard className="p-6" id="notification-settings">
        <div className="flex items-center gap-3 mb-6">
          <Bell size={20} className="text-lumina-primary-container" />
          <h2 className="font-geist text-headline-sm text-lumina-on-surface">Notifications</h2>
        </div>
        <div className="space-y-4">
          {[
            { key: 'notifications', label: 'Push Notifications', desc: 'Get notified about study reminders' },
            { key: 'auto_quiz', label: 'Auto-Generate Quizzes', desc: 'Create quizzes when new documents are uploaded' },
            { key: 'weekly_report', label: 'Weekly Progress Report', desc: 'Receive a summary of your weekly activity' },
          ].map((item) => (
            <div key={item.key} className="flex items-center justify-between py-2">
              <div>
                <p className="text-body-sm font-medium text-lumina-on-surface">{item.label}</p>
                <p className="text-label-sm text-lumina-on-surface-variant mt-0.5">{item.desc}</p>
              </div>
              <button
                onClick={() => setSettings({ ...settings, [item.key]: !(settings as any)[item.key] })}
                className={`w-11 h-6 rounded-full transition-all flex items-center px-0.5 ${
                  (settings as any)[item.key]
                    ? 'bg-lumina-primary-container justify-end'
                    : 'bg-lumina-outline-variant justify-start'
                }`}
              >
                <div className="w-5 h-5 rounded-full bg-lumina-background shadow transition-all" />
              </button>
            </div>
          ))}
        </div>
      </GlassCard>

      {/* Save */}
      <div className="flex justify-end">
        <button onClick={handleSave} className="btn-primary flex items-center gap-2" id="save-settings-btn">
          <Save size={16} />
          {saved ? 'Saved!' : 'Save Changes'}
        </button>
      </div>
    </div>
  );
}
