# Changelog

All notable changes to the SOC Platform project.

## [2.0.0] - 2026-03-03 - Production Edition

### 🎉 Major Release: Real Data Integration & Automated Deployment

This release transforms the SOC platform from a prototype with mock data into a production-ready system with complete Elasticsearch integration and single-command deployment.

### ✨ Added

#### Backend - Real Elasticsearch Integration
- **Assets API** (`routes/assets.js`)
  - Query real Wazuh agents from `wazuh-agents-*` index
  - Calculate risk scores based on actual alert patterns
  - Determine status from last-seen timestamps
  - Detect installed agents automatically
  - Generate AI notes based on real risk analysis
  - Fallback to localhost asset if no agents found

- **Automation API** (`routes/automation.js`)
  - Persist rules to `soc-automation-rules` Elasticsearch index
  - Full CRUD operations with ES backend
  - Create default rules on first run
  - Support rule updates and deletions
  - No more in-memory storage

- **Audit API** (`routes/audit.js`)
  - Log all actions to `soc-audit-logs` index
  - Immutable audit trail in Elasticsearch
  - Helper function `logAuditEvent()` for other routes
  - Query audit logs with pagination
  - CSV export capability

- **Onboarding API** (`routes/onboard.js`)
  - Create asset records in `soc-onboarding-requests` index
  - Log audit events for all onboarding attempts
  - Track onboarding status and stages
  - Validate required fields
  - Ready for SSH deployment implementation

- **Predictions API** (`routes/predictions.js`)
  - Analyze real alert data from last 24h
  - Calculate asset risk based on alert patterns
  - Detect risky user behavior from auth logs
  - Compute privilege escalation probability
  - Data-driven predictions, not mock data

#### Deployment Automation
- **Updated `soc_dashboard_setup.sh`**
  - Auto-detect Elasticsearch credentials from Filebeat config
  - Generate `.env.soc` file automatically
  - Build frontend production bundle
  - Install npm dependencies
  - Start AI services first (Ollama + DeepSeek)
  - Wait for services to be healthy
  - Setup ILM policies
  - Install health check cron job
  - Comprehensive logging and error handling

- **Updated `setup_script.sh`**
  - Include deployment verification step
  - Make scripts executable automatically
  - Provide clear installation summary
  - Better error messages

- **New `verify_deployment.sh`**
  - Comprehensive service checks
  - HTTP endpoint testing
  - Docker container verification
  - Elasticsearch index validation
  - AI model verification
  - Summary report with pass/fail/warning counts

#### Documentation
- **README.md** - Complete project documentation
  - Feature overview
  - Architecture diagram
  - API documentation
  - Troubleshooting guide
  - System requirements
  - Security features

- **QUICKSTART.md** - Quick start guide
  - One-command deployment
  - Installation order guide
  - First steps tutorial
  - Common issues and solutions
  - Dashboard walkthrough

- **DEPLOYMENT_COMPLETE.md** - Deployment summary
  - What has been updated
  - Data flow diagrams
  - Verification steps
  - Security checklist
  - Performance optimization

- **COMPLETION_STATUS.md** - Implementation status
  - Completed features
  - Mock data replacement status
  - Production readiness checklist
  - Next steps

- **CHANGELOG.md** - This file
  - Version history
  - Breaking changes
  - Migration guide

### 🔧 Changed

#### Frontend Configuration
- **nginx.conf**
  - Updated API proxy to use `172.17.0.1:3001` (Docker host)
  - Added security headers
  - Enabled gzip compression
  - Improved proxy settings

- **vite.config.js**
  - Confirmed API proxy configuration
  - Development server settings

#### Docker Configuration
- **docker-compose.yml**
  - Profile-based deployment (`--profile soc`)
  - AI stack configuration
  - SOC services configuration
  - Health checks
  - Resource limits

#### Environment Configuration
- **.env.soc.example**
  - Updated with all required variables
  - Clear documentation
  - Production-ready defaults

### 🐛 Fixed

- Backend routes no longer return mock data
- Assets page shows real Wazuh agents
- Automation rules persist across restarts
- Audit logs are stored permanently
- Onboarding creates proper ES records
- Predictions based on actual alert data

### 🗑️ Removed

- Mock data from all backend routes
- In-memory storage for automation rules
- Hardcoded mock audit logs
- Static prediction data
- Placeholder asset data

### 🔒 Security

- Audit logging for all actions
- Immutable audit trail in Elasticsearch
- Credential validation in onboarding
- IP address logging
- Security headers in nginx
- No credentials in logs

### 📊 Performance

- Elasticsearch query optimization
- Connection pooling
- Gzip compression
- Production build optimization
- Resource limits in Docker

### 🚀 Deployment

The platform now supports true one-command deployment:

```bash
git clone https://github.com/Ghazimabrouki/PFE-17-02-2026/
cd PFE-17-02-2026/
chmod +x *.sh
sudo ./setup_script.sh
```

### 📝 Migration Guide

#### From Version 1.x to 2.0

1. **Backup your data**
   ```bash
   # Backup Elasticsearch indices
   curl -X PUT "localhost:9200/_snapshot/my_backup/snapshot_1?wait_for_completion=true"
   ```

2. **Update the repository**
   ```bash
   git pull origin main
   ```

3. **Re-run setup**
   ```bash
   sudo ./setup_script.sh
   ```

4. **Verify deployment**
   ```bash
   sudo ./verify_deployment.sh
   ```

### 🎯 Breaking Changes

- **API Responses**: Asset and prediction endpoints now return real data with different structure
- **Environment Variables**: New `.env.soc` file required (auto-generated by setup script)
- **Docker Profiles**: Must use `--profile soc` to start SOC services
- **Elasticsearch Indices**: New indices created (`soc-automation-rules`, `soc-audit-logs`, `soc-onboarding-requests`)

### 📦 Dependencies

#### Backend
- Node.js 20+
- Express 4.x
- Axios for Elasticsearch communication
- dotenv for configuration

#### Frontend
- React 18
- Vite 5
- React Router 6
- Chart.js 4
- Axios
- Lucide React

#### Infrastructure
- Docker 24+
- Docker Compose 2+
- Elasticsearch 7.17.13
- Ollama (latest)
- DeepSeek-R1 14B model

### 🔮 Future Enhancements

#### Phase 2 (Planned)
- [ ] Real SSH agent deployment in onboarding
- [ ] Advanced visual analytics with D3.js
- [ ] LDAP/SAML integration
- [ ] Kubernetes cluster monitoring
- [ ] Cloud provider support (AWS, Azure, GCP)

#### Phase 3 (Future)
- [ ] Machine learning model training interface
- [ ] Threat intelligence feed integration
- [ ] SOAR platform integration
- [ ] Mobile app
- [ ] Multi-tenancy support

### 👥 Contributors

- **Ghazi Mabrouki** - Project Author & Lead Developer

### 📄 License

See LICENSE file for details.

---

## [1.0.0] - 2026-02-17 - Initial Release

### Added
- Initial SOC platform with mock data
- React dashboard with 14 pages
- Express backend with API routes
- Docker Compose configuration
- SIEM, HIDS, NIDS integration
- Falco runtime security
- OpenTelemetry observability
- Metricbeat system metrics
- Prometheus pipeline
- Basic documentation

### Features
- Overview dashboard
- Alert management
- Incident response
- Asset inventory
- AI triage (mock)
- Automation rules (in-memory)
- Health monitoring
- System metrics

---

**Version Format**: [MAJOR.MINOR.PATCH]
- MAJOR: Breaking changes
- MINOR: New features, backward compatible
- PATCH: Bug fixes, backward compatible
