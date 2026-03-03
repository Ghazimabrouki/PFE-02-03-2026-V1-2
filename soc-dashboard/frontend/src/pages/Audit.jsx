import { useState, useEffect } from 'react';
import { FileText, Download, Search, Filter } from 'lucide-react';
import axios from 'axios';

export default function Audit() {
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [actionFilter, setActionFilter] = useState('');

    useEffect(() => {
        const fetchLogs = async () => {
            try {
                const { data } = await axios.get('/api/audit/logs', { timeout: 5000 });
                setLogs(data.logs || []);
            } catch (e) {
                setLogs([]);
            } finally {
                setLoading(false);
            }
        };
        fetchLogs();
    }, []);

    const filtered = logs.filter((log) => {
        if (search && !log.action.toLowerCase().includes(search.toLowerCase()) && !log.user.toLowerCase().includes(search.toLowerCase())) {
            return false;
        }
        if (actionFilter && log.action !== actionFilter) return false;
        return true;
    });

    const handleExport = () => {
        const csv = [
            ['Timestamp', 'User', 'Action', 'Target', 'Result', 'IP Address'].join(','),
            ...filtered.map((log) =>
                [
                    log.timestamp,
                    log.user,
                    log.action,
                    log.target || '',
                    log.result,
                    log.ipAddress || '',
                ].join(',')
            ),
        ].join('\n');

        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `audit-log-${new Date().toISOString()}.csv`;
        a.click();
    };

    const actionColor = (action) => {
        if (action.includes('delete') || action.includes('block')) return 'var(--critical)';
        if (action.includes('create') || action.includes('onboard')) return 'var(--primary)';
        if (action.includes('update') || action.includes('modify')) return 'var(--high)';
        return 'var(--text-secondary)';
    };

    return (
        <div>
            <div className="page-header">
                <div className="page-header-left">
                    <h1>📋 Audit & Compliance</h1>
                    <p>{filtered.length} audit entries</p>
                </div>
                <button className="btn btn-primary btn-sm" onClick={handleExport}>
                    <Download size={14} /> Export CSV
                </button>
            </div>

            {/* Filters */}
            <div className="filters-bar">
                <div style={{ position: 'relative', flex: 1, maxWidth: 300 }}>
                    <Search size={15} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                    <input
                        className="input"
                        style={{ paddingLeft: 32 }}
                        placeholder="Search logs..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
                <select className="select" value={actionFilter} onChange={(e) => setActionFilter(e.target.value)}>
                    <option value="">All Actions</option>
                    <option value="onboard_system">Onboard System</option>
                    <option value="create_incident">Create Incident</option>
                    <option value="approve_action">Approve Action</option>
                    <option value="reject_action">Reject Action</option>
                    <option value="delete_asset">Delete Asset</option>
                </select>
            </div>

            {/* Table */}
            <div className="card" style={{ padding: 0 }}>
                {loading ? (
                    <div className="loading-container"><div className="spinner" />Loading audit logs...</div>
                ) : filtered.length === 0 ? (
                    <div className="empty-state">
                        <FileText size={40} />
                        <h3>No audit logs found</h3>
                        <p>All actions will be logged here for compliance</p>
                    </div>
                ) : (
                    <div className="alerts-table-wrap">
                        <table>
                            <thead>
                                <tr>
                                    <th style={{ paddingLeft: 20 }}>Timestamp</th>
                                    <th>User</th>
                                    <th>Action</th>
                                    <th>Target</th>
                                    <th>Result</th>
                                    <th>IP Address</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.map((log, idx) => (
                                    <tr key={idx}>
                                        <td style={{ paddingLeft: 20, fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                            {new Date(log.timestamp).toLocaleString()}
                                        </td>
                                        <td style={{ fontWeight: 600 }}>{log.user}</td>
                                        <td>
                                            <span style={{ color: actionColor(log.action), fontSize: '0.875rem' }}>
                                                {log.action}
                                            </span>
                                        </td>
                                        <td className="mono" style={{ fontSize: '0.8rem' }}>{log.target || '—'}</td>
                                        <td>
                                            <span
                                                className={`badge ${log.result === 'success' ? 'badge-wazuh' : 'badge-critical'}`}
                                            >
                                                {log.result}
                                            </span>
                                        </td>
                                        <td className="mono" style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                            {log.ipAddress || '—'}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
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
                    <strong>🔒 Audit Trail Features:</strong>
                    <ul style={{ marginTop: 8, paddingLeft: 20 }}>
                        <li>Every action is logged with timestamp, user, and IP address</li>
                        <li>All AI suggestions and human decisions are traceable</li>
                        <li>Approval history for automation actions</li>
                        <li>Exportable reports for compliance (PCI DSS, GDPR, HIPAA)</li>
                        <li>Immutable log storage with cryptographic verification</li>
                    </ul>
                </div>
            </div>
        </div>
    );
}
