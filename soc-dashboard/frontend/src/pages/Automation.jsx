import { useState, useEffect } from 'react';
import { Zap, Plus, Edit, Trash2, ToggleLeft, ToggleRight, AlertCircle } from 'lucide-react';
import axios from 'axios';

export default function Automation() {
    const [rules, setRules] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [form, setForm] = useState({
        name: '',
        condition: '',
        action: '',
        mode: 'semi-auto', // auto | semi-auto | manual
        riskThreshold: 80,
    });

    useEffect(() => {
        const fetchRules = async () => {
            try {
                const { data } = await axios.get('/api/automation/rules', { timeout: 5000 });
                setRules(data.rules || []);
            } catch (e) {
                setRules([]);
            } finally {
                setLoading(false);
            }
        };
        fetchRules();
    }, []);

    const handleToggle = async (ruleId, currentMode) => {
        const modes = ['manual', 'semi-auto', 'auto'];
        const nextMode = modes[(modes.indexOf(currentMode) + 1) % modes.length];
        try {
            await axios.patch(`/api/automation/rules/${ruleId}`, { mode: nextMode });
            setRules((prev) => prev.map((r) => (r.id === ruleId ? { ...r, mode: nextMode } : r)));
        } catch (e) {
            console.error('Failed to toggle rule:', e);
        }
    };

    const handleDelete = async (ruleId) => {
        if (!confirm('Delete this automation rule?')) return;
        try {
            await axios.delete(`/api/automation/rules/${ruleId}`);
            setRules((prev) => prev.filter((r) => r.id !== ruleId));
        } catch (e) {
            console.error('Failed to delete rule:', e);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const { data } = await axios.post('/api/automation/rules', form);
            setRules((prev) => [...prev, data.rule]);
            setShowForm(false);
            setForm({ name: '', condition: '', action: '', mode: 'semi-auto', riskThreshold: 80 });
        } catch (e) {
            alert('Failed to create rule: ' + (e.response?.data?.error || e.message));
        }
    };

    const modeColor = (mode) => {
        if (mode === 'auto') return 'var(--primary)';
        if (mode === 'semi-auto') return 'var(--high)';
        return 'var(--text-muted)';
    };

    return (
        <div>
            <div className="page-header">
                <div className="page-header-left">
                    <h1>⚡ Automation Center</h1>
                    <p>Human-in-the-loop automation rules</p>
                </div>
                <button className="btn btn-primary btn-sm" onClick={() => setShowForm(!showForm)}>
                    <Plus size={14} /> New Rule
                </button>
            </div>

            {/* Create Form */}
            {showForm && (
                <div className="card" style={{ marginBottom: 20 }}>
                    <div className="card-header">
                        <span className="card-title">Create Automation Rule</span>
                    </div>
                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                        <div>
                            <label className="form-label">Rule Name *</label>
                            <input
                                className="input"
                                placeholder="e.g., Block SSH Brute Force"
                                value={form.name}
                                onChange={(e) => setForm({ ...form, name: e.target.value })}
                                required
                            />
                        </div>
                        <div>
                            <label className="form-label">Condition *</label>
                            <input
                                className="input"
                                placeholder="e.g., SSH brute force > 20 attempts"
                                value={form.condition}
                                onChange={(e) => setForm({ ...form, condition: e.target.value })}
                                required
                            />
                        </div>
                        <div>
                            <label className="form-label">Action *</label>
                            <input
                                className="input"
                                placeholder="e.g., Block IP via firewall"
                                value={form.action}
                                onChange={(e) => setForm({ ...form, action: e.target.value })}
                                required
                            />
                        </div>
                        <div>
                            <label className="form-label">Risk Threshold (0-100)</label>
                            <input
                                type="number"
                                className="input"
                                min="0"
                                max="100"
                                value={form.riskThreshold}
                                onChange={(e) => setForm({ ...form, riskThreshold: parseInt(e.target.value) })}
                            />
                        </div>
                        <div>
                            <label className="form-label">Mode</label>
                            <select className="select" value={form.mode} onChange={(e) => setForm({ ...form, mode: e.target.value })}>
                                <option value="manual">Manual (No automation)</option>
                                <option value="semi-auto">Semi-Auto (Require approval)</option>
                                <option value="auto">Auto (Execute immediately)</option>
                            </select>
                        </div>
                        <div style={{ display: 'flex', gap: 10 }}>
                            <button type="submit" className="btn btn-primary">Create Rule</button>
                            <button type="button" className="btn btn-ghost" onClick={() => setShowForm(false)}>Cancel</button>
                        </div>
                    </form>
                </div>
            )}

            {/* Rules List */}
            {loading ? (
                <div className="loading-container"><div className="spinner" />Loading rules...</div>
            ) : rules.length === 0 ? (
                <div className="empty-state">
                    <Zap size={40} />
                    <h3>No automation rules</h3>
                    <p>Create your first rule to automate incident response</p>
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {rules.map((rule) => (
                        <div key={rule.id} className="card">
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                <div style={{ flex: 1 }}>
                                    <div style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: 6 }}>{rule.name}</div>
                                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: 10 }}>
                                        <div><strong>If:</strong> {rule.condition}</div>
                                        <div><strong>Then:</strong> {rule.action}</div>
                                        <div><strong>Risk Threshold:</strong> {rule.riskThreshold}/100</div>
                                    </div>
                                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                                        <span
                                            className="badge"
                                            style={{
                                                background: `${modeColor(rule.mode)}20`,
                                                color: modeColor(rule.mode),
                                                border: `1px solid ${modeColor(rule.mode)}`,
                                            }}
                                        >
                                            {rule.mode === 'auto' ? '🟢 Auto' : rule.mode === 'semi-auto' ? '🟡 Semi-Auto' : '⚪ Manual'}
                                        </span>
                                        {rule.mode === 'semi-auto' && (
                                            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                                                <AlertCircle size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                                                Requires human approval
                                            </span>
                                        )}
                                    </div>
                                </div>
                                <div style={{ display: 'flex', gap: 8 }}>
                                    <button
                                        className="btn btn-ghost btn-icon"
                                        onClick={() => handleToggle(rule.id, rule.mode)}
                                        title="Toggle mode"
                                    >
                                        {rule.mode === 'manual' ? <ToggleLeft size={18} /> : <ToggleRight size={18} color="var(--primary)" />}
                                    </button>
                                    <button className="btn btn-ghost btn-icon" onClick={() => handleDelete(rule.id)} title="Delete">
                                        <Trash2 size={16} color="var(--critical)" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
