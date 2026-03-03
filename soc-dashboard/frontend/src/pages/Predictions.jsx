import { useState, useEffect } from 'react';
import { TrendingUp, AlertTriangle, Target, Activity } from 'lucide-react';
import axios from 'axios';

export default function Predictions() {
    const [predictions, setPredictions] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchPredictions = async () => {
            try {
                const { data } = await axios.get('/api/predictions', { timeout: 5000 });
                setPredictions(data);
            } catch (e) {
                setPredictions(null);
            } finally {
                setLoading(false);
            }
        };
        fetchPredictions();
    }, []);

    const riskColor = (prob) => {
        if (prob >= 0.8) return 'var(--critical)';
        if (prob >= 0.6) return 'var(--high)';
        if (prob >= 0.4) return 'var(--medium)';
        return 'var(--low)';
    };

    return (
        <div>
            <div className="page-header">
                <div className="page-header-left">
                    <h1>🔮 Predictions & Forecasting</h1>
                    <p>AI-powered threat prediction and risk forecasting</p>
                </div>
            </div>

            {loading ? (
                <div className="loading-container"><div className="spinner" />Analyzing patterns...</div>
            ) : !predictions ? (
                <div className="empty-state">
                    <TrendingUp size={40} />
                    <h3>Predictions unavailable</h3>
                    <p>Not enough data to generate predictions yet</p>
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                    {/* Assets Most Likely to be Attacked */}
                    <div className="card">
                        <div className="card-header">
                            <span className="card-title">🎯 Assets Most Likely to be Attacked (Next 24h)</span>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                            {predictions.assetsAtRisk?.map((asset) => (
                                <div
                                    key={asset.hostname}
                                    style={{
                                        padding: 12,
                                        background: 'var(--bg-surface)',
                                        borderRadius: 8,
                                        border: `1px solid ${riskColor(asset.probability)}`,
                                    }}
                                >
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                                        <div>
                                            <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{asset.hostname}</div>
                                            <div className="mono" style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{asset.ip}</div>
                                        </div>
                                        <div style={{ fontWeight: 700, fontSize: '1.1rem', color: riskColor(asset.probability) }}>
                                            {Math.round(asset.probability * 100)}%
                                        </div>
                                    </div>
                                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                                        <strong>Why:</strong> {asset.reason}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Users with Risky Behavior */}
                    <div className="card">
                        <div className="card-header">
                            <span className="card-title">👤 Users with Risky Behavior Trend</span>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                            {predictions.riskyUsers?.map((user) => (
                                <div
                                    key={user.username}
                                    style={{
                                        padding: 12,
                                        background: 'var(--bg-surface)',
                                        borderRadius: 8,
                                        border: '1px solid var(--border)',
                                    }}
                                >
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                                        <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{user.username}</div>
                                        <span className={`badge badge-${user.severity}`}>{user.severity}</span>
                                    </div>
                                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                                        <strong>Behavior:</strong> {user.behavior}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Privilege Escalation Probability */}
                    <div className="card">
                        <div className="card-header">
                            <span className="card-title">⚠️ Privilege Escalation Probability (Next 24h)</span>
                        </div>
                        <div style={{ padding: 20, textAlign: 'center' }}>
                            <div
                                style={{
                                    fontSize: '3rem',
                                    fontWeight: 700,
                                    color: riskColor(predictions.privEscProb || 0),
                                    marginBottom: 10,
                                }}
                            >
                                {Math.round((predictions.privEscProb || 0) * 100)}%
                            </div>
                            <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                                {predictions.privEscReason || 'Based on historical patterns and current vulnerabilities'}
                            </div>
                        </div>
                    </div>

                    {/* AI Explanation */}
                    <div
                        className="card"
                        style={{
                            background: 'rgba(0, 212, 170, 0.05)',
                            border: '1px solid rgba(0, 212, 170, 0.2)',
                        }}
                    >
                        <div className="card-header">
                            <span className="card-title">🧠 AI Explanation</span>
                        </div>
                        <div style={{ fontSize: '0.875rem', lineHeight: 1.7, color: 'var(--text-secondary)' }}>
                            {predictions.aiExplanation ||
                                'These predictions are generated using machine learning models trained on your historical security data, threat intelligence feeds, and behavioral analytics. The models analyze patterns in alerts, user activity, network traffic, and vulnerability data to forecast potential security incidents.'}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
