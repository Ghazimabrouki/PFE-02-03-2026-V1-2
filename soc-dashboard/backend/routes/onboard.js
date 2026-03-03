const express = require('express');
const router = express.Router();

// POST /api/onboard - Onboard a new system
router.post('/', async (req, res) => {
    try {
        const esClient = req.app.locals.esClient;
        const {
            targetType,
            hostname,
            ip,
            username,
            authMethod,
            password,
            sshKey,
            isProduction,
            noAutoRemediate,
            allowKernelMonitoring,
            highCritical,
            context,
        } = req.body;

        // Validate required fields
        if (!hostname || !ip || !username) {
            return res.status(400).json({ error: 'Missing required fields: hostname, ip, username' });
        }

        if (authMethod === 'ssh-key' && !sshKey) {
            return res.status(400).json({ error: 'SSH key is required when using ssh-key authentication' });
        }

        if (authMethod === 'password' && !password) {
            return res.status(400).json({ error: 'Password is required when using password authentication' });
        }

        console.log('[ONBOARD] New system request:', { hostname, ip, targetType, isProduction });
        console.log('[ONBOARD] AI Context:', context || 'None provided');

        // Create asset record in Elasticsearch
        const assetId = `asset-${Date.now()}`;
        const assetRecord = {
            '@timestamp': new Date().toISOString(),
            asset_id: assetId,
            hostname,
            ip,
            target_type: targetType,
            username,
            auth_method: authMethod,
            is_production: isProduction || false,
            no_auto_remediate: noAutoRemediate || false,
            allow_kernel_monitoring: allowKernelMonitoring || false,
            high_critical: highCritical || false,
            context: context || '',
            status: 'pending',
            onboarding_stage: 'initiated',
        };

        try {
            await esClient.post(`/soc-onboarding-requests/_doc/${assetId}`, assetRecord);
            console.log('[ONBOARD] Asset record created in Elasticsearch');
        } catch (esErr) {
            console.error('[ONBOARD] Failed to create asset record:', esErr.message);
        }

        // Log audit event
        try {
            const auditRoute = require('./audit');
            await auditRoute.logAuditEvent(esClient, {
                user: 'system',
                action: 'onboard_system',
                target: `${hostname} (${ip})`,
                result: 'initiated',
                ipAddress: req.ip || 'unknown',
            });
        } catch (auditErr) {
            console.error('[ONBOARD] Failed to log audit event:', auditErr.message);
        }

        // TODO: Implement actual SSH connection test and agent deployment
        // For production, this would:
        // 1. Test SSH connectivity
        // 2. Deploy Wazuh agent
        // 3. Deploy Filebeat
        // 4. Optionally deploy Falco (if allowKernelMonitoring)
        // 5. Configure agents with Elasticsearch connection
        // 6. Update asset status to 'active'

        // Simulate async deployment (in production, this would be a background job)
        setTimeout(async () => {
            console.log('[ONBOARD] Simulated deployment complete for', hostname);
            
            try {
                await esClient.post(`/soc-onboarding-requests/_update/${assetId}`, {
                    doc: {
                        status: 'completed',
                        onboarding_stage: 'deployed',
                        completed_at: new Date().toISOString(),
                    },
                });
            } catch (e) {
                console.error('[ONBOARD] Failed to update asset status:', e.message);
            }
        }, 5000);

        res.json({
            success: true,
            message: `System ${hostname} (${ip}) onboarding initiated! Agents will be deployed in the background.`,
            assetId,
            note: 'This is a simulated deployment. For production use, implement actual SSH deployment in the backend.',
        });
    } catch (err) {
        console.error('[ONBOARD ERROR]', err);
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
