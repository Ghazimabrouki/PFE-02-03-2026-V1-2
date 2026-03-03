import { useState } from 'react';
import { Settings as SettingsIcon, Users, Bell, Database, Zap, Save } from 'lucide-react';

export default function Settings() {
    const [tab, setTab] = useState('general');
    const [settings, setSettings] = useState({
        // General
        orgName: 'My Organization',
        timezone: 'UTC',
        language: 'en',
        // Notifications
        emailNotifications: true,
        slackWebhook: '',
        criticalAlertEmail: 'soc@example.com',
        // Data Retention
        alertRetentionDays: 90,
        logRetentionDays: 365,
        // AI
        aiAggressiveness: 'balanced', // conservative | balanced | aggressive
        autoTriageEnabled: true,
    });

    const handleSave = () => {
        alert('Settings saved successfully!');
    };

    return (
        <div>
            <div className="page-header">
                <div className="page-header-left">
                    <h1>⚙️ Settings & Governance</h1>
                    <p>Configure platform behavior and policies</p>
                </div>
                <button className="btn btn-primary btn-sm" onClick={handleSave}>
                    <Save size={14} /> Save Changes
                </button>
            </div>

            {/* Tabs */}
            <div style={{ display: 'flex', gap: 8, marginBottom: 20, borderBottom: '1px solid var(--border)', paddingBottom: 8 }}>
                {[
                    { key: 'general', label: 'General', icon: SettingsIcon },
                    { key: 'users', label: 'Users & Roles', icon: Users },
                    { key: 'notifications', label: 'Notifications', icon: Bell },
                    { key: 'data', label: 'Data Retention', icon: Database },
                    { key: 'ai', label: 'AI Settings', icon: Zap },
                ].map(({ key, label, icon: Icon }) => (
                    <button
                        key={key}
                        className={`btn btn-ghost btn-sm ${tab === key ? 'active' : ''}`}
                        onClick={() => setTab(key)}
                        style={{
                            borderBottom: tab === key ? '2px solid var(--primary)' : 'none',
                            borderRadius: 0,
                        }}
                    >
                        <Icon size={14} /> {label}
                    </button>
                ))}
            </div>

            {/* Content */}
            <div className="card">
                {tab === 'general' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                        <div>
                            <label className="form-label">Organization Name</label>
                            <input
                                className="input"
                                value={settings.orgName}
                                onChange={(e) => setSettings({ ...settings, orgName: e.target.value })}
                            />
                        </div>
                        <div>
                            <label className="form-label">Timezone</label>
                            <select
                                className="select"
                                value={settings.timezone}
                                onChange={(e) => setSettings({ ...settings, timezone: e.target.value })}
                            >
                                <option value="UTC">UTC</option>
                                <option value="America/New_York">America/New_York</option>
                                <option value="Europe/London">Europe/London</option>
                                <option value="Asia/Tokyo">Asia/Tokyo</option>
                            </select>
                        </div>
                        <div>
                            <label className="form-label">Language</label>
                            <select
                                className="select"
                                value={settings.language}
                                onChange={(e) => setSettings({ ...settings, language: e.target.value })}
                            >
                                <option value="en">English</option>
                                <option value="fr">Français</option>
                                <option value="es">Español</option>
                            </select>
                        </div>
                    </div>
                )}

                {tab === 'users' && (
                    <div className="empty-state">
                        <Users size={40} />
                        <h3>User Management</h3>
                        <p>Configure user roles: Viewer, Analyst, Admin</p>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 10 }}>
                            Integration with LDAP/SAML coming soon
                        </div>
                    </div>
                )}

                {tab === 'notifications' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                        <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                            <input
                                type="checkbox"
                                checked={settings.emailNotifications}
                                onChange={(e) => setSettings({ ...settings, emailNotifications: e.target.checked })}
                            />
                            <span>Enable email notifications</span>
                        </label>
                        <div>
                            <label className="form-label">Critical Alert Email</label>
                            <input
                                type="email"
                                className="input"
                                value={settings.criticalAlertEmail}
                                onChange={(e) => setSettings({ ...settings, criticalAlertEmail: e.target.value })}
                            />
                        </div>
                        <div>
                            <label className="form-label">Slack Webhook URL</label>
                            <input
                                className="input"
                                placeholder="https://hooks.slack.com/services/..."
                                value={settings.slackWebhook}
                                onChange={(e) => setSettings({ ...settings, slackWebhook: e.target.value })}
                            />
                        </div>
                    </div>
                )}

                {tab === 'data' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                        <div>
                            <label className="form-label">Alert Retention (days)</label>
                            <input
                                type="number"
                                className="input"
                                value={settings.alertRetentionDays}
                                onChange={(e) => setSettings({ ...settings, alertRetentionDays: parseInt(e.target.value) })}
                            />
                        </div>
                        <div>
                            <label className="form-label">Log Retention (days)</label>
                            <input
                                type="number"
                                className="input"
                                value={settings.logRetentionDays}
                                onChange={(e) => setSettings({ ...settings, logRetentionDays: parseInt(e.target.value) })}
                            />
                        </div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                            Older data will be automatically archived or deleted based on these settings
                        </div>
                    </div>
                )}

                {tab === 'ai' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                        <div>
                            <label className="form-label">AI Aggressiveness Level</label>
                            <select
                                className="select"
                                value={settings.aiAggressiveness}
                                onChange={(e) => setSettings({ ...settings, aiAggressiveness: e.target.value })}
                            >
                                <option value="conservative">Conservative (fewer false positives)</option>
                                <option value="balanced">Balanced (recommended)</option>
                                <option value="aggressive">Aggressive (catch more threats)</option>
                            </select>
                        </div>
                        <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                            <input
                                type="checkbox"
                                checked={settings.autoTriageEnabled}
                                onChange={(e) => setSettings({ ...settings, autoTriageEnabled: e.target.checked })}
                            />
                            <span>Enable automatic AI triage</span>
                        </label>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                            AI will automatically analyze and prioritize incoming alerts based on context and risk
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
