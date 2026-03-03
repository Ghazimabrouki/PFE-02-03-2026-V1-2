import { useState } from 'react';
import { ServerCog, Upload, Key, AlertCircle, CheckCircle2, Loader } from 'lucide-react';
import axios from 'axios';

export default function Onboard() {
    const [form, setForm] = useState({
        targetType: 'vm',
        hostname: '',
        ip: '',
        username: 'root',
        authMethod: 'ssh-key',
        password: '',
        sshKey: '',
        isProduction: false,
        noAutoRemediate: true,
        allowKernelMonitoring: true,
        highCritical: false,
        context: '',
    });
    const [status, setStatus] = useState(null); // null | 'loading' | 'success' | 'error'
    const [message, setMessage] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setStatus('loading');
        setMessage('');

        try {
            const { data } = await axios.post('/api/onboard', form, { timeout: 30000 });
            setStatus('success');
            setMessage(data.message || 'System onboarded successfully!');
            // Reset form after 3s
            setTimeout(() => {
                setForm({
                    targetType: 'vm', hostname: '', ip: '', username: 'root',
                    authMethod: 'ssh-key', password: '', sshKey: '',
                    isProduction: false, noAutoRemediate: true,
                    allowKernelMonitoring: true, highCritical: false, context: '',
                });
                setStatus(null);
            }, 3000);
        } catch (err) {
            setStatus('error');
            setMessage(err.response?.data?.error || err.message || 'Onboarding failed');
        }
    };

    return (
        <div>
            <div className="page-header">
                <div className="page-header-left">
                    <h1>🚀 Onboard New System</h1>
                    <p>Zero-touch setup — Connect, Secure & Observe in one click</p>
                </div>
            </div>

            <div className="grid-2-1">
                {/* Main Form */}
                <div className="card">
                    <div className="card-header">
                        <span className="card-title">System Configuration</span>
                    </div>
                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                        {/* Target Type */}
                        <div>
                            <label className="form-label">Target Type *</label>
                            <select
                                className="select"
                                value={form.targetType}
                                onChange={(e) => setForm({ ...form, targetType: e.target.value })}
                                required
                            >
                                <option value="vm">Virtual Machine</option>
                                <option value="bare-metal">Bare Metal</option>
                                <option value="container-host">Container Host</option>
                                <option value="k8s-node">Kubernetes Node</option>
                            </select>
                        </div>

                        {/* Hostname & IP */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                            <div>
                                <label className="form-label">Hostname *</label>
                                <input
                                    className="input"
                                    placeholder="server-01"
                                    value={form.hostname}
                                    onChange={(e) => setForm({ ...form, hostname: e.target.value })}
                                    required
                                />
                            </div>
                            <div>
                                <label className="form-label">IP Address *</label>
                                <input
                                    className="input"
                                    placeholder="192.168.1.100"
                                    value={form.ip}
                                    onChange={(e) => setForm({ ...form, ip: e.target.value })}
                                    required
                                />
                            </div>
                        </div>

                        {/* Username */}
                        <div>
                            <label className="form-label">Username *</label>
                            <input
                                className="input"
                                placeholder="root"
                                value={form.username}
                                onChange={(e) => setForm({ ...form, username: e.target.value })}
                                required
                            />
                        </div>

                        {/* Auth Method */}
                        <div>
                            <label className="form-label">Authentication Method *</label>
                            <select
                                className="select"
                                value={form.authMethod}
                                onChange={(e) => setForm({ ...form, authMethod: e.target.value })}
                            >
                                <option value="ssh-key">SSH Key</option>
                                <option value="password">Password</option>
                            </select>
                        </div>

                        {/* Conditional: SSH Key or Password */}
                        {form.authMethod === 'ssh-key' ? (
                            <div>
                                <label className="form-label">SSH Private Key *</label>
                                <textarea
                                    className="input"
                                    rows={4}
                                    placeholder="-----BEGIN OPENSSH PRIVATE KEY-----"
                                    value={form.sshKey}
                                    onChange={(e) => setForm({ ...form, sshKey: e.target.value })}
                                    required
                                    style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem' }}
                                />
                            </div>
                        ) : (
                            <div>
                                <label className="form-label">Password *</label>
                                <input
                                    type="password"
                                    className="input"
                                    placeholder="••••••••"
                                    value={form.password}
                                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                                    required
                                />
                            </div>
                        )}

                        {/* Advanced Options */}
                        <div style={{ marginTop: 8 }}>
                            <div className="form-label" style={{ marginBottom: 12 }}>Advanced Options (Before Start)</div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                                <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                                    <input
                                        type="checkbox"
                                        checked={form.isProduction}
                                        onChange={(e) => setForm({ ...form, isProduction: e.target.checked })}
                                    />
                                    <span style={{ fontSize: '0.875rem' }}>System is production</span>
                                </label>
                                <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                                    <input
                                        type="checkbox"
                                        checked={form.noAutoRemediate}
                                        onChange={(e) => setForm({ ...form, noAutoRemediate: e.target.checked })}
                                    />
                                    <span style={{ fontSize: '0.875rem' }}>Do NOT auto-remediate without approval</span>
                                </label>
                                <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                                    <input
                                        type="checkbox"
                                        checked={form.allowKernelMonitoring}
                                        onChange={(e) => setForm({ ...form, allowKernelMonitoring: e.target.checked })}
                                    />
                                    <span style={{ fontSize: '0.875rem' }}>Allow kernel-level monitoring (Falco)</span>
                                </label>
                                <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                                    <input
                                        type="checkbox"
                                        checked={form.highCritical}
                                        onChange={(e) => setForm({ ...form, highCritical: e.target.checked })}
                                    />
                                    <span style={{ fontSize: '0.875rem' }}>High critical asset</span>
                                </label>
                            </div>
                        </div>

                        {/* AI Context Field */}
                        <div>
                            <label className="form-label">🧠 AI Context (Optional but Powerful)</label>
                            <textarea
                                className="input"
                                rows={3}
                                placeholder="e.g., This server hosts a banking API. Night batch jobs generate high CPU. Temporary SSH brute force expected from pentest team."
                                value={form.context}
                                onChange={(e) => setForm({ ...form, context: e.target.value })}
                                style={{ fontSize: '0.875rem' }}
                            />
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 4 }}>
                                This context is fed to the AI engine for smarter detection and correlation.
                            </div>
                        </div>

                        {/* Submit Button */}
                        <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={status === 'loading'}
                            style={{ marginTop: 8 }}
                        >
                            {status === 'loading' ? (
                                <>
                                    <Loader size={16} className="spin" /> Connecting...
                                </>
                            ) : (
                                <>
                                    <ServerCog size={16} /> Connect, Secure & Observe
                                </>
                            )}
                        </button>

                        {/* Status Message */}
                        {status && status !== 'loading' && (
                            <div
                                style={{
                                    padding: 12,
                                    borderRadius: 8,
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 10,
                                    background: status === 'success' ? 'rgba(0, 212, 170, 0.1)' : 'rgba(255, 82, 82, 0.1)',
                                    border: `1px solid ${status === 'success' ? 'var(--primary)' : 'var(--critical)'}`,
                                }}
                            >
                                {status === 'success' ? (
                                    <CheckCircle2 size={18} color="var(--primary)" />
                                ) : (
                                    <AlertCircle size={18} color="var(--critical)" />
                                )}
                                <span style={{ fontSize: '0.875rem' }}>{message}</span>
                            </div>
                        )}
                    </form>
                </div>

                {/* Info Panel */}
                <div className="card">
                    <div className="card-header">
                        <span className="card-title">What Happens Next?</span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 14, fontSize: '0.875rem' }}>
                        <div style={{ display: 'flex', gap: 10 }}>
                            <div style={{ color: 'var(--primary)', fontWeight: 700 }}>1.</div>
                            <div>
                                <div style={{ fontWeight: 600, marginBottom: 4 }}>SSH Connection Test</div>
                                <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                                    Verify credentials and network reachability
                                </div>
                            </div>
                        </div>
                        <div style={{ display: 'flex', gap: 10 }}>
                            <div style={{ color: 'var(--primary)', fontWeight: 700 }}>2.</div>
                            <div>
                                <div style={{ fontWeight: 600, marginBottom: 4 }}>Agent Deployment</div>
                                <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                                    Install Wazuh agent, Filebeat, and optional Falco
                                </div>
                            </div>
                        </div>
                        <div style={{ display: 'flex', gap: 10 }}>
                            <div style={{ color: 'var(--primary)', fontWeight: 700 }}>3.</div>
                            <div>
                                <div style={{ fontWeight: 600, marginBottom: 4 }}>Security Baseline</div>
                                <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                                    Run initial vulnerability scan and compliance check
                                </div>
                            </div>
                        </div>
                        <div style={{ display: 'flex', gap: 10 }}>
                            <div style={{ color: 'var(--primary)', fontWeight: 700 }}>4.</div>
                            <div>
                                <div style={{ fontWeight: 600, marginBottom: 4 }}>AI Context Ingestion</div>
                                <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                                    Your context is stored and used for intelligent correlation
                                </div>
                            </div>
                        </div>
                        <div style={{ display: 'flex', gap: 10 }}>
                            <div style={{ color: 'var(--primary)', fontWeight: 700 }}>5.</div>
                            <div>
                                <div style={{ fontWeight: 600, marginBottom: 4 }}>Real-Time Monitoring</div>
                                <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                                    System appears in Assets view with live telemetry
                                </div>
                            </div>
                        </div>
                    </div>

                    <hr className="divider" style={{ margin: '16px 0' }} />

                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        <div style={{ fontWeight: 600, marginBottom: 6, color: 'var(--text-secondary)' }}>
                            Security Note
                        </div>
                        Credentials are encrypted in transit and at rest. SSH keys are never logged.
                        All actions are audited in the Audit & Logs section.
                    </div>
                </div>
            </div>
        </div>
    );
}
