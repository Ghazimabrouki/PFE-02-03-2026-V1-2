const express = require('express');
const router = express.Router();

// GET /api/automation/rules - Get all automation rules from Elasticsearch
router.get('/rules', async (req, res) => {
    try {
        const esClient = req.app.locals.esClient;
        
        const query = {
            size: 100,
            query: { match_all: {} },
            sort: [{ created_at: { order: 'desc' } }],
        };

        let rules = [];
        
        try {
            const { data } = await esClient.post('/soc-automation-rules/_search', query);
            
            rules = (data.hits?.hits || []).map(hit => ({
                id: hit._id,
                ...hit._source,
            }));
        } catch (esErr) {
            if (esErr.response?.status === 404) {
                // Index doesn't exist yet, create default rules
                const defaultRules = [
                    {
                        id: 'rule-default-1',
                        name: 'Block SSH Brute Force',
                        condition: 'SSH brute force > 20 attempts',
                        action: 'Block source IP via firewall',
                        mode: 'semi-auto',
                        riskThreshold: 80,
                        created_at: new Date().toISOString(),
                    },
                    {
                        id: 'rule-default-2',
                        name: 'Isolate Compromised Container',
                        condition: 'Reverse shell detected in container',
                        action: 'Stop container and quarantine',
                        mode: 'semi-auto',
                        riskThreshold: 90,
                        created_at: new Date().toISOString(),
                    },
                ];
                
                // Create index and insert default rules
                for (const rule of defaultRules) {
                    try {
                        await esClient.post(`/soc-automation-rules/_doc/${rule.id}`, rule);
                    } catch (e) {
                        console.error('[AUTOMATION] Failed to create default rule:', e.message);
                    }
                }
                
                rules = defaultRules;
            } else {
                console.error('[AUTOMATION] Elasticsearch query failed:', esErr.message);
            }
        }

        res.json({ rules });
    } catch (err) {
        console.error('[AUTOMATION ERROR]', err);
        res.status(500).json({ error: err.message });
    }
});

// POST /api/automation/rules - Create new rule
router.post('/rules', async (req, res) => {
    try {
        const esClient = req.app.locals.esClient;
        const { name, condition, action, mode, riskThreshold } = req.body;
        
        const newRule = {
            name,
            condition,
            action,
            mode: mode || 'semi-auto',
            riskThreshold: riskThreshold || 80,
            created_at: new Date().toISOString(),
        };
        
        const { data } = await esClient.post('/soc-automation-rules/_doc', newRule);
        
        res.json({ rule: { id: data._id, ...newRule } });
    } catch (err) {
        console.error('[AUTOMATION ERROR]', err);
        res.status(500).json({ error: err.message });
    }
});

// PATCH /api/automation/rules/:id - Update rule mode
router.patch('/rules/:id', async (req, res) => {
    try {
        const esClient = req.app.locals.esClient;
        const { id } = req.params;
        const { mode } = req.body;
        
        await esClient.post(`/soc-automation-rules/_update/${id}`, {
            doc: { mode, updated_at: new Date().toISOString() },
        });
        
        // Fetch updated rule
        const { data } = await esClient.get(`/soc-automation-rules/_doc/${id}`);
        
        res.json({ rule: { id: data._id, ...data._source } });
    } catch (err) {
        console.error('[AUTOMATION ERROR]', err);
        res.status(500).json({ error: err.message });
    }
});

// DELETE /api/automation/rules/:id - Delete rule
router.delete('/rules/:id', async (req, res) => {
    try {
        const esClient = req.app.locals.esClient;
        const { id } = req.params;
        
        await esClient.delete(`/soc-automation-rules/_doc/${id}`);
        
        res.json({ success: true });
    } catch (err) {
        console.error('[AUTOMATION ERROR]', err);
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
