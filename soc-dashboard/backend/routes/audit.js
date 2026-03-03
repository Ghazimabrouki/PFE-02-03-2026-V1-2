const express = require('express');
const router = express.Router();

// Helper function to log audit events to Elasticsearch
async function logAuditEvent(esClient, event) {
    try {
        await esClient.post('/soc-audit-logs/_doc', {
            '@timestamp': new Date().toISOString(),
            ...event,
        });
    } catch (err) {
        console.error('[AUDIT] Failed to log event:', err.message);
    }
}

// GET /api/audit/logs - Get audit logs from Elasticsearch
router.get('/logs', async (req, res) => {
    try {
        const esClient = req.app.locals.esClient;
        const size = parseInt(req.query.size) || 100;
        
        const query = {
            size,
            query: { match_all: {} },
            sort: [{ '@timestamp': { order: 'desc' } }],
        };

        let logs = [];
        
        try {
            const { data } = await esClient.post('/soc-audit-logs/_search', query);
            
            logs = (data.hits?.hits || []).map(hit => ({
                timestamp: hit._source['@timestamp'],
                user: hit._source.user,
                action: hit._source.action,
                target: hit._source.target || '',
                result: hit._source.result,
                ipAddress: hit._source.ipAddress || '',
            }));
        } catch (esErr) {
            console.error('[AUDIT] Elasticsearch query failed:', esErr.message);
            // Return empty array if index doesn't exist yet
        }

        res.json({ logs, total: logs.length });
    } catch (err) {
        console.error('[AUDIT ERROR]', err);
        res.status(500).json({ error: err.message });
    }
});

// POST /api/audit/log - Log a new audit event (internal use)
router.post('/log', async (req, res) => {
    try {
        const esClient = req.app.locals.esClient;
        const { user, action, target, result, ipAddress } = req.body;
        
        await logAuditEvent(esClient, { user, action, target, result, ipAddress });
        
        res.json({ success: true });
    } catch (err) {
        console.error('[AUDIT ERROR]', err);
        res.status(500).json({ error: err.message });
    }
});

// Export the helper function for use in other routes
router.logAuditEvent = logAuditEvent;

module.exports = router;
