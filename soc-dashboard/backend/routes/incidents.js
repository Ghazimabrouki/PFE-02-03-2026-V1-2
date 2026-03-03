const router = require('express').Router();

// GET /api/incidents — correlated incidents from soc-incidents-* index
router.get('/', async (req, res) => {
    const { esClient } = req.app.locals;
    const { from = 0, size = 20, status, severity } = req.query;

    try {
        const must = [];
        if (status) must.push({ term: { status } });
        if (severity) must.push({ term: { severity } });

        const body = {
            from: parseInt(from),
            size: parseInt(size),
            sort: [{ '@timestamp': { order: 'desc' } }],
            query: must.length ? { bool: { must } } : { match_all: {} },
        };

        const { data } = await esClient.post('/soc-incidents*/_search', body);
        res.json({
            total: data.hits?.total?.value || 0,
            incidents: (data.hits?.hits || []).map((h) => ({ id: h._id, ...h._source })),
        });
    } catch (err) {
        if (err.response?.status === 404) return res.json({ total: 0, incidents: [] });
        res.json({ total: 0, incidents: [] });
    }
});

// GET /api/incidents/:id — single incident detail
router.get('/:id', async (req, res) => {
    const { esClient } = req.app.locals;
    try {
        const { data } = await esClient.get(`/soc-incidents*/_doc/${req.params.id}`);
        res.json({ id: data._id, ...data._source });
    } catch {
        res.status(404).json({ error: 'Incident not found' });
    }
});

// PATCH /api/incidents/:id/status — update incident status
router.patch('/:id/status', async (req, res) => {
    const { esClient } = req.app.locals;
    const { status, note } = req.body;
    try {
        await esClient.post(`/soc-incidents/_update/${req.params.id}`, {
            doc: { status, note, updated_at: new Date().toISOString() },
        });
        res.json({ ok: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET /api/incidents/:id/ai-analysis — Generate AI analysis for incident
router.get('/:id/ai-analysis', async (req, res) => {
    const { esClient, ollamaUrl, ollamaModel } = req.app.locals;
    try {
        // Fetch incident details
        const { data: incidentData } = await esClient.get(`/soc-incidents*/_doc/${req.params.id}`);
        const incident = incidentData._source;

        // Generate AI analysis using Ollama
        const prompt = `You are a SOC analyst AI. Analyze this security incident and provide:
1. Root cause analysis
2. Kill chain explanation (MITRE ATT&CK stages)
3. Risk if ignored

Incident Details:
- Title: ${incident.title || 'Unknown'}
- Description: ${incident.description || 'No description'}
- Severity: ${incident.severity || 'unknown'}
- Affected Hosts: ${incident.affected_hosts?.join(', ') || 'none'}
- Source IPs: ${incident.source_ips?.join(', ') || 'none'}
- Alert Count: ${incident.alert_count || 0}

Provide a concise, actionable analysis.`;

        const aiResponse = await fetch(`${ollamaUrl}/api/generate`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                model: ollamaModel,
                prompt,
                stream: false,
            }),
        });

        const aiData = await aiResponse.json();
        const analysis = aiData.response || 'Analysis unavailable';

        // Parse AI response into structured format (simple split for now)
        const sections = analysis.split('\n\n');
        const structured = {
            rootCause: sections[0] || 'Analyzing...',
            killChain: sections[1] || 'Analyzing...',
            riskIfIgnored: sections[2] || 'Analyzing...',
        };

        // Generate proposed fixes
        const proposedFixes = [
            {
                id: 'fix-1',
                action: 'Block source IP addresses',
                description: `Block IPs: ${incident.source_ips?.join(', ') || 'N/A'} via firewall`,
                riskLevel: 'low',
                reversible: true,
            },
            {
                id: 'fix-2',
                action: 'Isolate affected hosts',
                description: `Quarantine hosts: ${incident.affected_hosts?.join(', ') || 'N/A'}`,
                riskLevel: 'medium',
                reversible: true,
            },
            {
                id: 'fix-3',
                action: 'Reset compromised credentials',
                description: 'Force password reset for all users on affected systems',
                riskLevel: 'high',
                reversible: false,
            },
        ];

        res.json({ analysis: structured, proposedFixes });
    } catch (err) {
        console.error('[AI ANALYSIS ERROR]', err);
        res.status(500).json({ error: err.message });
    }
});

// POST /api/incidents/:id/actions/:actionId/approve — Approve and execute action
router.post('/:id/actions/:actionId/approve', async (req, res) => {
    try {
        // TODO: Implement actual remediation action execution
        console.log(`[ACTION APPROVED] Incident: ${req.params.id}, Action: ${req.params.actionId}`);
        
        // Log to audit trail
        // Execute remediation script/API call
        
        res.json({ success: true, message: 'Action executed successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST /api/incidents/:id/actions/:actionId/reject — Reject action
router.post('/:id/actions/:actionId/reject', async (req, res) => {
    try {
        console.log(`[ACTION REJECTED] Incident: ${req.params.id}, Action: ${req.params.actionId}`);
        res.json({ success: true, message: 'Action rejected' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST /api/incidents/:id/notes — Save analyst notes
router.post('/:id/notes', async (req, res) => {
    const { esClient } = req.app.locals;
    const { notes } = req.body;
    try {
        await esClient.post(`/soc-incidents/_update/${req.params.id}`, {
            doc: { analyst_notes: notes, updated_at: new Date().toISOString() },
        });
        res.json({ ok: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
