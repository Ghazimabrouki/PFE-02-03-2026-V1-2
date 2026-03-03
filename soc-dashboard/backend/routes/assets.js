const express = require('express');
const router = express.Router();

// GET /api/assets - Get all monitored assets from Wazuh agents
router.get('/', async (req, res) => {
    try {
        const esClient = req.app.locals.esClient;
        
        // Query Wazuh agents index for active agents
        const agentsQuery = {
            size: 1000,
            query: { match_all: {} },
            sort: [{ '@timestamp': { order: 'desc' } }],
        };

        let assets = [];
        
        try {
            const { data: agentsData } = await esClient.post('/wazuh-agents-*/_search', agentsQuery);
            
            // Build asset list from Wazuh agents
            const agentMap = new Map();
            
            for (const hit of agentsData.hits?.hits || []) {
                const agent = hit._source;
                const agentId = agent.agent?.id || agent.id;
                
                if (!agentId || agentMap.has(agentId)) continue;
                
                const hostname = agent.agent?.name || agent.name || agent.host?.name || `agent-${agentId}`;
                const ip = agent.agent?.ip || agent.ip || agent.host?.ip?.[0] || 'unknown';
                
                // Calculate risk score based on recent alerts
                let riskScore = 20; // Base score
                
                // Check for recent critical alerts for this host
                try {
                    const alertsQuery = {
                        size: 0,
                        query: {
                            bool: {
                                must: [
                                    { term: { 'agent.name.keyword': hostname } },
                                    { range: { '@timestamp': { gte: 'now-24h' } } }
                                ],
                            },
                        },
                        aggs: {
                            by_severity: {
                                terms: { field: 'rule.level', size: 10 }
                            }
                        }
                    };
                    
                    const { data: alertsData } = await esClient.post('/wazuh-alerts-*/_search', alertsQuery);
                    const buckets = alertsData.aggregations?.by_severity?.buckets || [];
                    
                    for (const bucket of buckets) {
                        const level = bucket.key;
                        const count = bucket.doc_count;
                        if (level >= 12) riskScore += count * 15; // Critical
                        else if (level >= 7) riskScore += count * 5; // High
                        else riskScore += count * 1; // Medium/Low
                    }
                } catch (e) {
                    // Ignore alert query errors
                }
                
                riskScore = Math.min(100, riskScore);
                
                // Determine status based on risk score and last seen
                const lastSeen = agent['@timestamp'] || agent.timestamp || new Date().toISOString();
                const lastSeenDate = new Date(lastSeen);
                const minutesAgo = (Date.now() - lastSeenDate.getTime()) / 60000;
                
                let status = 'healthy';
                if (riskScore >= 70 || minutesAgo > 60) status = 'at-risk';
                if (riskScore >= 90 || minutesAgo > 180) status = 'compromised';
                
                // Detect installed agents
                const agents = ['Wazuh'];
                if (agent.agent?.version) agents.push('Filebeat');
                
                agentMap.set(agentId, {
                    id: agentId,
                    hostname,
                    ip,
                    type: 'servers',
                    status,
                    riskScore,
                    agents,
                    lastSeen,
                    aiNotes: riskScore > 60 
                        ? `Elevated risk detected. ${riskScore >= 70 ? 'Immediate attention required.' : 'Monitor closely.'}`
                        : 'Normal activity. All agents reporting.',
                    context: agent.agent?.labels?.context || '',
                });
            }
            
            assets = Array.from(agentMap.values());
        } catch (esErr) {
            console.error('[ASSETS] Elasticsearch query failed:', esErr.message);
            // Return empty array if ES is not available
        }
        
        // If no assets found, return a helpful message
        if (assets.length === 0) {
            assets = [{
                id: 'localhost',
                hostname: 'localhost',
                ip: '127.0.0.1',
                type: 'servers',
                status: 'healthy',
                riskScore: 0,
                agents: ['Wazuh', 'Filebeat'],
                lastSeen: new Date().toISOString(),
                aiNotes: 'Local monitoring host. Deploy agents to other systems via Onboard page.',
                context: 'SOC Platform Host',
            }];
        }

        res.json({ assets, total: assets.length });
    } catch (err) {
        console.error('[ASSETS ERROR]', err);
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
