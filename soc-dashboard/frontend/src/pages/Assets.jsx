import { useState, useEffect } from 'react';
import { Boxes, Server, Container, Cloud, Search, Filter, CheckCircle, AlertTriangle, XCircle } from 'lucide-react';
import axios from 'axios';

export default function Assets() {
    const [assets, setAssets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [tab, setTab] = useState('all'); // all | servers | containers | k8s | cloud
    const [search, setSearch] = useState('');
    const [selected, setSelected] = useState(null);

    useEffect(() => {
        const fetchAssets = async () => {
            try {
                const { data } = await axios.get('/api/assets', { timeout: 5000 });
                setAssets(data.assets || []);
            } catch (e) {
                setAssets([]);
            } finally {
                setLoading(false);
            }
        };
        fetchAssets();
        const id = setInterval(fetchAssets, 30000);
        return () => clearInterval(id);
    }, []);

    const filtered = assets.filter((a) => {
        if (tab !== 'all' && a.type !== tab) return false;
        if (search && !a.hostname.toLowerCase().includes(search.toLowerCase()) && !a.ip.includes(search)) return false;
        return true;
    });

    const statusIcon = (status) => {
        if (status === 'healthy') return <CheckCircle size={16} color="var(--primary)" />;
        if (status === 'at-risk') return <AlertTriangle size={16} color="var(--high)" />;
        return <XCircle size={16} color="var(--critical)" />;
    };

    const riskColor = (score) => {
        if (score >= 80) return 'var(--critical)';
        if (score >= 60) return 'var(--high)';
        if (score >= 40) return 'var(--medium)';
        return 'var(--primary)';
    };

    return (
        <div>
            <div className="page-header">
                <div className="page-header-left">
                    <h1>Asset Inventory</h1>
                    <p>{filtered.length} assets monitored</p>
                </div>
            </div>

            {/* Tabs */}
            <div style={{ display: 'flex', gap: 8, marginBottom: 16, borderBottom: '1px solid var(--border)', paddingBottom: 8 }}>
                {[
                    { key: 'all', label: 'All Assets', icon: Boxes },
                    { key: 'servers', label: 'Servers', icon: Server },
                    { key: 'containers', label: 'Containers', icon: Container },
                    { key: 'k8s', label: 'Kubernetes', icon: Cloud },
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

            {/* Search */}
            <div style={{ marginBottom: 16, position: 'relative', maxWidth: 400 }}>
                <Search size={15} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                    className="input"
                    style={{ paddingLeft: 32 }}
                    placeholder="Search by hostname or IP..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
            </div>

            {/* Asset Grid */}
            {loading ? (
                <div className="loading-container"><div className="spinner" />Loading assets...</div>
            ) : filtered.length === 0 ? (
                <div className="empty-state">
                    <Boxes size={40} />
                    <h3>No assets found</h3>
                    <p>Onboard your first system to start monitoring</p>
                    <a href="/onboard" className="btn btn-primary" style={{ marginTop: 12 }}>
                        Onboard System
                    </a>
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 16 }}>
                    {filtered.map((asset) => (
                        <div
                            key={asset.id}
                            className="card"
                            style={{ cursor: 'pointer', transition: 'all 0.2s', ':hover': { transform: 'translateY(-2px)' } }}
                            onClick={() => setSelected(asset)}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                                <div>
                                    <div style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: 4 }}>{asset.hostname}</div>
                                    <div className="mono" style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{asset.ip}</div>
                                </div>
                                {statusIcon(asset.status)}
                            </div>

                            {/* Risk Score */}
                            <div style={{ marginBottom: 12 }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4, fontSize: '0.75rem' }}>
                                    <span style={{ color: 'var(--text-muted)' }}>Risk Score</span>
                                    <span style={{ fontWeight: 700, color: riskColor(asset.riskScore) }}>{asset.riskScore}/100</span>
                                </div>
                                <div style={{ height: 6, background: 'var(--bg-surface)', borderRadius: 3, overflow: 'hidden' }}>
                                    <div
                                        style={{
                                            width: `${asset.riskScore}%`,
                                            height: '100%',
                                            background: riskColor(asset.riskScore),
                                            borderRadius: 3,
                                            transition: 'width 0.6s ease',
                                        }}
                                    />
                                </div>
                            </div>

                            {/* Agents */}
                            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
                                {asset.agents?.map((agent) => (
                                    <span key={agent} className="badge badge-wazuh" style={{ fontSize: '0.7rem' }}>
                                        {agent}
                                    </span>
                                ))}
                            </div>

                            {/* Last Seen */}
                            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                                Last seen: {asset.lastSeen ? new Date(asset.lastSeen).toLocaleString() : 'Never'}
                            </div>

                            {/* AI Notes */}
                            {asset.aiNotes && (
                                <div
                                    style={{
                                        marginTop: 10,
                                        padding: 8,
                                        background: 'rgba(0, 212, 170, 0.05)',
                                        border: '1px solid rgba(0, 212, 170, 0.2)',
                                        borderRadius: 6,
                                        fontSize: '0.75rem',
                                        color: 'var(--text-secondary)',
                                    }}
                                >
                                    🧠 {asset.aiNotes}
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}

            {/* Detail Modal */}
            {selected && (
                <div className="modal-overlay" onClick={() => setSelected(null)}>
                    <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 600 }}>
                        <div className="modal-header">
                            <div>
                                <div style={{ fontWeight: 700, fontSize: '1.1rem', marginBottom: 6 }}>{selected.hostname}</div>
                                <div className="mono" style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{selected.ip}</div>
                            </div>
                            <button className="btn btn-ghost btn-icon" onClick={() => setSelected(null)}>×</button>
                        </div>
                        <div className="modal-body">
                            <div className="info-grid" style={{ marginBottom: 16 }}>
                                <div className="info-item">
                                    <label>Status</label>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                        {statusIcon(selected.status)}
                                        <span style={{ textTransform: 'capitalize' }}>{selected.status}</span>
                                    </div>
                                </div>
                                <div className="info-item">
                                    <label>Risk Score</label>
                                    <span style={{ fontWeight: 700, color: riskColor(selected.riskScore) }}>
                                        {selected.riskScore}/100
                                    </span>
                                </div>
                                <div className="info-item">
                                    <label>Type</label>
                                    <span style={{ textTransform: 'capitalize' }}>{selected.type}</span>
                                </div>
                                <div className="info-item">
                                    <label>Last Seen</label>
                                    <span>{selected.lastSeen ? new Date(selected.lastSeen).toLocaleString() : 'Never'}</span>
                                </div>
                            </div>

                            <hr className="divider" />

                            <div style={{ marginTop: 16 }}>
                                <div style={{ fontWeight: 600, fontSize: '0.85rem', marginBottom: 8 }}>Installed Agents</div>
                                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                                    {selected.agents?.map((agent) => (
                                        <span key={agent} className="badge badge-wazuh">{agent}</span>
                                    ))}
                                </div>
                            </div>

                            {selected.aiNotes && (
                                <>
                                    <hr className="divider" />
                                    <div style={{ marginTop: 16 }}>
                                        <div style={{ fontWeight: 600, fontSize: '0.85rem', marginBottom: 8 }}>🧠 AI Analysis</div>
                                        <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{selected.aiNotes}</div>
                                    </div>
                                </>
                            )}

                            {selected.context && (
                                <>
                                    <hr className="divider" />
                                    <div style={{ marginTop: 16 }}>
                                        <div style={{ fontWeight: 600, fontSize: '0.85rem', marginBottom: 8 }}>Business Context</div>
                                        <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{selected.context}</div>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
