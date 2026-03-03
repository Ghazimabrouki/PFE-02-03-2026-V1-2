import { useState } from 'react';
import { Network, GitBranch, Users, Shield } from 'lucide-react';

export default function Analytics() {
    const [view, setView] = useState('topology'); // topology | killchain | behavior | container

    return (
        <div>
            <div className="page-header">
                <div className="page-header-left">
                    <h1>📊 Visual Analytics</h1>
                    <p>Interactive security visualizations and attack path analysis</p>
                </div>
            </div>

            {/* View Selector */}
            <div style={{ display: 'flex', gap: 8, marginBottom: 20, borderBottom: '1px solid var(--border)', paddingBottom: 8 }}>
                {[
                    { key: 'topology', label: 'Network Topology', icon: Network },
                    { key: 'killchain', label: 'Kill Chain', icon: GitBranch },
                    { key: 'behavior', label: 'User Behavior', icon: Users },
                    { key: 'container', label: 'Container Graph', icon: Shield },
                ].map(({ key, label, icon: Icon }) => (
                    <button
                        key={key}
                        className={`btn btn-ghost btn-sm ${view === key ? 'active' : ''}`}
                        onClick={() => setView(key)}
                        style={{
                            borderBottom: view === key ? '2px solid var(--primary)' : 'none',
                            borderRadius: 0,
                        }}
                    >
                        <Icon size={14} /> {label}
                    </button>
                ))}
            </div>

            {/* Content */}
            <div className="card" style={{ minHeight: 500 }}>
                {view === 'topology' && (
                    <div className="empty-state">
                        <Network size={60} color="var(--primary)" />
                        <h3>Network Topology Visualization</h3>
                        <p>Interactive map showing servers, containers, K8s clusters, and attack propagation paths</p>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 10 }}>
                            Integration with D3.js or Cytoscape.js coming soon
                        </div>
                    </div>
                )}

                {view === 'killchain' && (
                    <div className="empty-state">
                        <GitBranch size={60} color="var(--high)" />
                        <h3>Attack Kill Chain Diagram</h3>
                        <p>Visualize attack progression through MITRE ATT&CK stages</p>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 10 }}>
                            Shows: Reconnaissance → Initial Access → Execution → Persistence → Privilege Escalation → Defense Evasion → Credential Access → Discovery → Lateral Movement → Collection → Exfiltration → Impact
                        </div>
                    </div>
                )}

                {view === 'behavior' && (
                    <div className="empty-state">
                        <Users size={60} color="var(--secondary)" />
                        <h3>User Behavior Analytics</h3>
                        <p>Timeline graphs showing anomalous user activity patterns</p>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 10 }}>
                            Tracks login times, command execution, file access, privilege usage
                        </div>
                    </div>
                )}

                {view === 'container' && (
                    <div className="empty-state">
                        <Shield size={60} color="var(--falco)" />
                        <h3>Container Interaction Graph</h3>
                        <p>Visualize container-to-container communication and privilege relationships</p>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 10 }}>
                            Shows network flows, volume mounts, and security context
                        </div>
                    </div>
                )}
            </div>

            {/* Info Box */}
            <div
                className="card"
                style={{
                    marginTop: 20,
                    background: 'rgba(0, 212, 170, 0.05)',
                    border: '1px solid rgba(0, 212, 170, 0.2)',
                }}
            >
                <div style={{ fontSize: '0.875rem', lineHeight: 1.7 }}>
                    <strong>🎨 Visual Analytics Features:</strong>
                    <ul style={{ marginTop: 8, paddingLeft: 20 }}>
                        <li>Interactive force-directed graphs for network topology</li>
                        <li>Timeline-based attack progression visualization</li>
                        <li>Heat maps for risk distribution across assets</li>
                        <li>Sankey diagrams for data flow analysis</li>
                        <li>Real-time updates with WebSocket integration</li>
                        <li>Export to PNG/SVG for reporting</li>
                    </ul>
                </div>
            </div>
        </div>
    );
}
