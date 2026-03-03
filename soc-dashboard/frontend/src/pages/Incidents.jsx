import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { GitMerge, RefreshCw, X, ChevronDown, CheckCircle, XCircle, Edit, Brain, AlertTriangle } from 'lucide-react';

const LIFECYCLE_STAGES = ['new', 'investigating', 'action-proposed', 'waiting-approval', 'mitigated', 'closed'];

export default function Incidents() {
    const [incidents, setIncidents] = useState([]);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('');
    const [selected, setSelected] = useState(null);
    const [aiAnalysis, setAiAnalysis] = useState(null);
    const [proposedFixes, setProposedFixes] = useState([]);
    const [humanNotes, setHumanNotes] = useState('');

    const fetch = useCallback(async () => {
        setLoading(true);
        try {
            const params = { size: 50 };
            if (filter) params.severity = filter;
            const { data } = await axios.get('/api/incidents', { params, timeout: 5000 });
            setIncidents(data.incidents || []);
            setTotal(data.total || 0);
        } catch { setIncidents([]); }
        finally { setLoading(false); }
    }, [filter]);

    useEffect(() => { fetch(); const id = setInterval(fetch, 30000); return () => clearInterval(id); }, [fetch]);

    const updateStatus = async (id, status) => {
        try {
            await axios.patch(`/api/incidents/${id}/status`, { status });
            fetch();
        } catch (e) { console.error(e); }
    };

    const fetchAIAnalysis = async (incidentId) => {
        try {
            const { data } = await axios.get(`/api/incidents/${incidentId}/ai-analysis`, { timeout: 30000 });
            setAiAnalysis(data.analysis);
            setProposedFixes(data.proposedFixes || []);
        } catch (e) {
            setAiAnalysis({ error: 'Failed to generate AI analysis' });
        }
    };

    const handleApproveAction = async (incidentId, actionId) => {
        if (!confirm('Execute this remediation action?')) return;
        try {
            await axios.post(`/api/incidents/${incidentId}/actions/${actionId}/approve`);
            alert('Action approved and executed!');
            fetch();
        } catch (e) {
            alert('Failed to execute action: ' + (e.response?.data?.error || e.message));
        }
    };

    const handleRejectAction = async (incidentId, actionId) => {
        try {
            await axios.post(`/api/incidents/${incidentId}/actions/${actionId}/reject`);
            alert('Action rejected');
            fetch();
        } catch (e) {
            console.error(e);
        }
    };

    const handleSaveNotes = async (incidentId) => {
        try {
            await axios.post(`/api/incidents/${incidentId}/notes`, { notes: humanNotes });
            alert('Notes saved');
        } catch (e) {
            console.error(e);
        }
    };

    const severityMap = { critical: 'badge-critical', high: 'badge-high', medium: 'badge-medium', low: 'badge-low' };
    const statusMap = {
        new: 'badge-open',
        investigating: 'badge-investigating',
        'action-proposed': 'badge-high',
        'waiting-approval': 'badge-medium',
        mitigated: 'badge-wazuh',
        closed: 'badge-resolved',
    };

    const stageColor = (stage) => {
        if (stage === 'new') return 'var(--critical)';
        if (stage === 'investigating') return 'var(--high)';
        if (stage === 'action-proposed') return 'var(--medium)';
        if (stage === 'waiting-approval') return 'var(--primary)';
        if (stage === 'mitigated') return 'var(--wazuh)';
        return 'var(--text-muted)';
    };

    return (
        <div>
            <div className="page-header">
                <div className="page-header-left">
                    <h1>Correlated Incidents</h1>
                    <p>{total} incidents found — cross-source threat correlation</p>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                    <select id="incident-filter" className="select" value={filter} onChange={(e) => setFilter(e.target.value)} style={{ minWidth: 140 }}>
                        <option value="">All Severities</option>
                        <option value="critical">Critical</option>
                        <option value="high">High</option>
                        <option value="medium">Medium</option>
                    </select>
                    <button className="btn btn-ghost btn-sm" onClick={fetch}><RefreshCw size={14} /> Refresh</button>
                </div>
            </div>

            {loading
                ? <div className="loading-container"><div className="spinner" />Loading incidents...</div>
                : incidents.length === 0
                    ? (
                        <div className="empty-state">
                            <GitMerge size={48} />
                            <h3>No Incidents Found</h3>
                            <p>The correlation engine has not detected any multi-source incidents yet.<br />Make sure the SOC correlator service is running.</p>
                        </div>
                    )
                    : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                            {incidents.map((inc) => (
                                <div
                                    key={inc.id}
                                    className="card"
                                    style={{ cursor: 'pointer', borderLeft: `3px solid var(--${inc.severity || 'medium'})` }}
                                    onClick={() => setSelected(selected?.id === inc.id ? null : inc)}
                                >
                                    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
                                        <div style={{ flex: 1 }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8, flexWrap: 'wrap' }}>
                                                <span className={`badge ${severityMap[inc.severity] || 'badge-unknown'}`}>{inc.severity || 'unknown'}</span>
                                                <span className={`badge ${statusMap[inc.status] || 'badge-unknown'}`}>{inc.status || 'open'}</span>
                                                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{inc.rule_name || 'Correlation Rule'}</span>
                                            </div>
                                            <div style={{ fontWeight: 600, marginBottom: 6 }}>{inc.title || 'Correlated Incident'}</div>
                                            <div style={{ fontSize: '0.845rem', color: 'var(--text-secondary)', marginBottom: 8 }}>{inc.description}</div>
                                            <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                                                {inc.affected_hosts?.length > 0 && (
                                                    <div style={{ fontSize: '0.78rem' }}>
                                                        <span style={{ color: 'var(--text-muted)' }}>Hosts: </span>
                                                        <span className="mono">{inc.affected_hosts.join(', ')}</span>
                                                    </div>
                                                )}
                                                {inc.source_ips?.length > 0 && (
                                                    <div style={{ fontSize: '0.78rem' }}>
                                                        <span style={{ color: 'var(--text-muted)' }}>IPs: </span>
                                                        <span className="mono">{inc.source_ips.join(', ')}</span>
                                                    </div>
                                                )}
                                                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                                                    {inc.alert_count} alerts · {inc['@timestamp'] ? new Date(inc['@timestamp']).toLocaleString() : '—'}
                                                </div>
                                            </div>
                                        </div>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                                            <div style={{ display: 'flex', gap: 6 }}>
                                                {inc.sources?.map((s) => <span key={s} className={`badge badge-${s}`}>{s}</span>)}
                                            </div>
                                            {inc.score !== undefined && (
                                                <div style={{ textAlign: 'right' }}>
                                                    <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Risk Score</div>
                                                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.4rem', fontWeight: 700, color: inc.score >= 80 ? 'var(--critical)' : inc.score >= 50 ? 'var(--high)' : 'var(--medium)' }}>
                                                        {inc.score}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Expanded detail */}
                                    {selected?.id === inc.id && (
                                        <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid var(--border)' }} onClick={(e) => e.stopPropagation()}>
                                            {/* Lifecycle Progress */}
                                            <div style={{ marginBottom: 20 }}>
                                                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 8, fontWeight: 600 }}>
                                                    INCIDENT LIFECYCLE
                                                </div>
                                                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                                                    {LIFECYCLE_STAGES.map((stage, idx) => (
                                                        <div key={stage} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                                            <div
                                                                style={{
                                                                    padding: '4px 10px',
                                                                    borderRadius: 6,
                                                                    fontSize: '0.7rem',
                                                                    background: inc.status === stage ? stageColor(stage) : 'var(--bg-surface)',
                                                                    color: inc.status === stage ? '#fff' : 'var(--text-muted)',
                                                                    border: `1px solid ${inc.status === stage ? stageColor(stage) : 'var(--border)'}`,
                                                                    fontWeight: inc.status === stage ? 700 : 400,
                                                                }}
                                                            >
                                                                {stage}
                                                            </div>
                                                            {idx < LIFECYCLE_STAGES.length - 1 && (
                                                                <div style={{ width: 20, height: 2, background: 'var(--border)' }} />
                                                            )}
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>

                                            {/* AI Analysis Section */}
                                            <div style={{ marginBottom: 20 }}>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                                                    <div style={{ fontSize: '0.85rem', fontWeight: 600 }}>🧠 AI Analysis</div>
                                                    {!aiAnalysis && (
                                                        <button
                                                            className="btn btn-primary btn-sm"
                                                            onClick={() => fetchAIAnalysis(inc.id)}
                                                        >
                                                            <Brain size={14} /> Generate Analysis
                                                        </button>
                                                    )}
                                                </div>
                                                {aiAnalysis && (
                                                    <div
                                                        style={{
                                                            background: 'rgba(0, 212, 170, 0.05)',
                                                            border: '1px solid rgba(0, 212, 170, 0.2)',
                                                            borderRadius: 8,
                                                            padding: 14,
                                                        }}
                                                    >
                                                        <div style={{ fontSize: '0.8rem', lineHeight: 1.6, marginBottom: 10 }}>
                                                            <div style={{ fontWeight: 600, marginBottom: 6 }}>Root Cause:</div>
                                                            <div style={{ color: 'var(--text-secondary)' }}>
                                                                {aiAnalysis.rootCause || 'Analyzing...'}
                                                            </div>
                                                        </div>
                                                        <div style={{ fontSize: '0.8rem', lineHeight: 1.6, marginBottom: 10 }}>
                                                            <div style={{ fontWeight: 600, marginBottom: 6 }}>Kill Chain Explanation:</div>
                                                            <div style={{ color: 'var(--text-secondary)' }}>
                                                                {aiAnalysis.killChain || 'Analyzing...'}
                                                            </div>
                                                        </div>
                                                        <div style={{ fontSize: '0.8rem', lineHeight: 1.6 }}>
                                                            <div style={{ fontWeight: 600, marginBottom: 6, color: 'var(--critical)' }}>
                                                                <AlertTriangle size={14} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                                                                Risk if Ignored:
                                                            </div>
                                                            <div style={{ color: 'var(--text-secondary)' }}>
                                                                {aiAnalysis.riskIfIgnored || 'Analyzing...'}
                                                            </div>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>

                                            {/* Proposed Fixes */}
                                            {proposedFixes.length > 0 && (
                                                <div style={{ marginBottom: 20 }}>
                                                    <div style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: 10 }}>
                                                        🔧 Proposed Fixes (AI Generated)
                                                    </div>
                                                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                                                        {proposedFixes.map((fix, idx) => (
                                                            <div
                                                                key={idx}
                                                                style={{
                                                                    background: 'var(--bg-surface)',
                                                                    border: '1px solid var(--border)',
                                                                    borderRadius: 8,
                                                                    padding: 12,
                                                                }}
                                                            >
                                                                <div style={{ fontWeight: 600, fontSize: '0.85rem', marginBottom: 6 }}>
                                                                    {fix.action}
                                                                </div>
                                                                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: 8 }}>
                                                                    {fix.description}
                                                                </div>
                                                                <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 10 }}>
                                                                    <span
                                                                        className="badge"
                                                                        style={{
                                                                            background: `${fix.riskLevel === 'high' ? 'var(--critical)' : fix.riskLevel === 'medium' ? 'var(--high)' : 'var(--primary)'}20`,
                                                                            color: fix.riskLevel === 'high' ? 'var(--critical)' : fix.riskLevel === 'medium' ? 'var(--high)' : 'var(--primary)',
                                                                            border: `1px solid ${fix.riskLevel === 'high' ? 'var(--critical)' : fix.riskLevel === 'medium' ? 'var(--high)' : 'var(--primary)'}`,
                                                                        }}
                                                                    >
                                                                        Risk: {fix.riskLevel}
                                                                    </span>
                                                                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                                                                        {fix.reversible ? '✅ Reversible' : '⚠️ Not reversible'}
                                                                    </span>
                                                                </div>
                                                                <div style={{ display: 'flex', gap: 8 }}>
                                                                    <button
                                                                        className="btn btn-primary btn-sm"
                                                                        onClick={() => handleApproveAction(inc.id, fix.id)}
                                                                    >
                                                                        <CheckCircle size={14} /> Approve & Execute
                                                                    </button>
                                                                    <button
                                                                        className="btn btn-ghost btn-sm"
                                                                        onClick={() => handleRejectAction(inc.id, fix.id)}
                                                                    >
                                                                        <XCircle size={14} /> Reject
                                                                    </button>
                                                                    <button className="btn btn-ghost btn-sm">
                                                                        <Edit size={14} /> Modify
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}

                                            {/* Human Notes */}
                                            <div style={{ marginBottom: 20 }}>
                                                <div style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: 8 }}>
                                                    👤 Analyst Notes
                                                </div>
                                                <textarea
                                                    className="input"
                                                    rows={3}
                                                    placeholder="Add your analysis, decision justification, or comments..."
                                                    value={humanNotes}
                                                    onChange={(e) => setHumanNotes(e.target.value)}
                                                    style={{ fontSize: '0.8rem', marginBottom: 8 }}
                                                />
                                                <button
                                                    className="btn btn-primary btn-sm"
                                                    onClick={() => handleSaveNotes(inc.id)}
                                                >
                                                    Save Notes
                                                </button>
                                            </div>

                                            {/* Status Update */}
                                            <div style={{ display: 'flex', gap: 10, marginBottom: 12, flexWrap: 'wrap' }}>
                                                <span style={{ fontSize: '0.845rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Update Status:</span>
                                                {LIFECYCLE_STAGES.map((s) => (
                                                    <button key={s} className={`btn btn-sm ${inc.status === s ? 'btn-primary' : 'btn-ghost'}`} onClick={() => updateStatus(inc.id, s)}>
                                                        {s}
                                                    </button>
                                                ))}
                                            </div>

                                            {inc.correlated_alerts?.length > 0 && (
                                                <div>
                                                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 600, marginBottom: 6 }}>CORRELATED ALERTS</div>
                                                    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                                                        {inc.correlated_alerts.slice(0, 5).map((a, i) => (
                                                            <div key={i} style={{ background: 'var(--bg-surface)', borderRadius: 6, padding: '6px 10px', fontSize: '0.78rem', fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)' }}>
                                                                {a.source} · {a.title || a.id}
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )
            }
        </div>
    );
}
