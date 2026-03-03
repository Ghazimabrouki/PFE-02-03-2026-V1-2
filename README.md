# AI-Powered SOC Platform

> **Production-Ready Security Operations Center with AI-First, Human-in-Control Design**

A comprehensive security monitoring and incident response platform that combines SIEM, HIDS, NIDS, runtime security, and AI-powered threat analysis into a single unified dashboard.

## 🚀 Quick Start

Deploy the entire SOC platform with a single command:

```bash
git clone https://github.com/Ghazimabrouki/PFE-17-02-2026/
cd PFE-17-02-2026/
chmod +x *.sh
sudo ./setup_script.sh
```

The setup script will guide you through installing:
- ✅ SIEM (Elasticsearch, Kibana, Filebeat)
- ✅ NIDS (Suricata)
- ✅ HIDS (Wazuh Manager)
- ✅ Runtime Security (Falco)
- ✅ Observability (OpenTelemetry)
- ✅ Machine Metrics (Metricbeat)
- ✅ Prometheus Pipeline
- ✅ **SOC Dashboard & AI Platform** (New!)

## 🎯 Key Features

### 1. Unified Security Dashboard
- **Real-time Overview**: KPI cards, alert timeline, source breakdown
- **Alert Management**: Unified view of Falco, Wazuh, and Suricata alerts
- **Incident Response**: AI-correlated multi-source threats with human-in-the-loop workflow
- **Asset Inventory**: Live monitoring of all systems with risk scoring
- **System Health**: Real-time service and index status monitoring

### 2. AI-Powered Analysis
- **DeepSeek-R1 Integration**: 14B parameter model for intelligent threat analysis
- **Alert Triage**: Automatic classification (true positive, false positive, needs review)
- **Incident Correlation**: Cross-source threat detection and analysis
- **Predictive Analytics**: Forecast potential attacks based on historical patterns
- **AI Assistant**: Chat interface for security intelligence queries

### 3. Zero-Touch Onboarding
- One-click system onboarding with SSH/password authentication
- Automatic agent deployment (Wazuh, Filebeat, Falco)
- AI context field for business-aware security monitoring
- Production system flags and auto-remediation controls

### 4. Automation & Orchestration
- Human-in-the-loop automation rules
- Configurable risk thresholds
- Auto/Semi-Auto/Manual execution modes
- Complete audit trail for compliance

### 5. Visual Analytics
- Network topology visualization
- Attack kill chain diagrams (MITRE ATT&CK)
- User behavior analytics
- Container interaction graphs

## 📊 Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                  SOC Dashboard (React)                       │
│  Overview │ Alerts │ Incidents │ Assets │ AI │ Automation   │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│           Backend API (Node.js + Express)                    │
│  Real Elasticsearch Integration - No Mock Data              │
└────────────────────────┬────────────────────────────────────┘
                         │
         ┌───────────────┼───────────────┐
         ▼               ▼               ▼
┌──────────────┐  ┌──────────────┐  ┌──────────────┐
│ Elasticsearch│  │    Ollama    │  │ SOC Correlator│
│   (Storage)  │  │ (DeepSeek-R1)│  │   (Python)   │
└──────────────┘  └──────────────┘  └──────────────┘
         ▲
         │
┌────────┴─────────────────────────────────────┐
│  Security Data Sources                       │
│  • Wazuh (Host Security)                     │
│  • Falco (Runtime Security)                  │
│  • Suricata (Network IDS)                    │
│  • Metricbeat (System Metrics)               │
└──────────────────────────────────────────────┘
```

## 🌐 Access Points

After installation, access your dashboards at:

| Service | URL | Description |
|---------|-----|-------------|
| **SOC Dashboard** | `http://YOUR_IP:5050` | Main security operations interface |
| **Backend API** | `http://YOUR_IP:3001` | REST API for dashboard |
| **Kibana** | `https://YOUR_IP:5601` | Elasticsearch data exploration |
| **Open-WebUI** | `http://YOUR_IP:3000` | AI chat interface |

## 📱 Dashboard Pages

### Overview
- Global risk score and KPI metrics
- Real-time alert volume timeline (24h)
- Source breakdown (Falco, Wazuh, Suricata)
- Recent alerts table
- System status indicators

### Alerts
- Unified alert table from all sources
- Advanced filtering (severity, source, time range)
- Full-text search
- Pagination for large datasets
- Detailed alert modal with raw payload

### Incidents
- AI-correlated multi-source threats
- Incident lifecycle tracking (New → Investigating → Action Proposed → Waiting Approval → Mitigated → Closed)
- AI-generated root cause analysis
- Proposed remediation actions with risk assessment
- Human approval workflow
- Analyst notes and decision justification

### Assets
- Interactive asset inventory
- Risk scoring (0-100)
- Status indicators (Healthy / At Risk / Compromised)
- Installed agents tracking
- AI-generated security notes
- Business context integration

### Onboard
- Zero-touch system onboarding
- SSH key or password authentication
- Target types: VM, Bare Metal, Container Host, K8s Node
- Advanced options (production flag, auto-remediation, kernel monitoring)
- AI context field for business-aware monitoring

### Predictions
- Assets most likely to be attacked (next 24h)
- Users with risky behavior trends
- Privilege escalation probability
- AI explanation of prediction methodology

### AI Assistant
- Context-aware security intelligence chat
- Query security state of any asset
- Explain alert triggers
- Suggest hardening measures
- Simulate attack impact

### Automation
- Create automation rules with conditions and actions
- Risk threshold configuration
- Execution modes: Auto / Semi-Auto / Manual
- Rule management (create, edit, delete, toggle)
- Execution history

### Analytics
- Network topology visualization
- Attack kill chain diagrams
- User behavior graphs
- Container interaction maps

### Health
- Live service status (systemd, Docker)
- Elasticsearch cluster health
- Index freshness monitoring
- Storage statistics

### Metrics
- CPU, Memory, Load average gauges
- Historical performance charts
- Metricbeat integration

### AI Triage
- DeepSeek-R1 powered alert classification
- Verdict: True Positive / False Positive / Needs Review
- Confidence scoring
- MITRE ATT&CK mapping
- IOC indicator extraction
- Batch processing capability

### Settings
- Organization configuration
- User roles and permissions
- Notification settings (Email, Slack)
- Data retention policies
- AI aggressiveness level

### Audit
- Complete audit trail
- Every action logged with timestamp, user, IP
- CSV export for compliance
- Immutable log storage
- PCI DSS, GDPR, HIPAA ready

## 🔧 Technical Stack

### Frontend
- **React 18** with Vite for fast development
- **React Router** for navigation
- **Axios** for API communication
- **Chart.js** for data visualization
- **Lucide React** for icons
- **Production build** with Nginx

### Backend
- **Node.js 20** with Express
- **Real Elasticsearch integration** (no mock data)
- **Ollama + DeepSeek-R1** for AI analysis
- **Docker** for containerization
- **Audit logging** to Elasticsearch
- **Automation rules** persisted to ES

### Data Storage
- **Elasticsearch 7.17.13** for all data
- **Index patterns**:
  - `wazuh-alerts-*` - Host security alerts
  - `falco-*` - Runtime security events
  - `suricata-*` - Network IDS alerts
  - `soc-incidents-*` - Correlated incidents
  - `soc-audit-logs` - Audit trail
  - `soc-automation-rules` - Automation configuration
  - `soc-onboarding-requests` - System onboarding tracking

### AI Engine
- **Ollama** for local LLM hosting
- **DeepSeek-R1 14B** for threat analysis
- **Context-aware** alert triage
- **MITRE ATT&CK** mapping
- **IOC extraction**

## 🔒 Security Features

### Authentication & Authorization
- User roles (Viewer, Analyst, Admin)
- API authentication
- Session management
- IP address logging

### Audit Trail
- Every action logged to Elasticsearch
- Immutable log storage
- Compliance reporting (PCI DSS, GDPR, HIPAA)
- CSV export capability

### Data Protection
- Encrypted credentials in transit and at rest
- TLS/SSL everywhere
- Secure key storage
- No credentials in logs

### Human-in-the-Loop
- AI provides analysis and suggestions
- Humans make final decisions
- Approval workflow for automation
- Complete traceability

## 📈 System Requirements

### Minimum
- **RAM**: 8 GB (16 GB recommended)
- **CPU**: 4 cores (8 cores recommended)
- **Disk**: 50 GB free space
- **OS**: Ubuntu 20.04+ / Debian 11+ / RHEL 8+

### Recommended for Production
- **RAM**: 32 GB
- **CPU**: 16 cores
- **Disk**: 500 GB SSD
- **Network**: 1 Gbps

## 🛠️ Manual Installation

If you prefer to install components individually:

```bash
# 1. Install SIEM
sudo ./siem_setup.sh

# 2. Install Suricata (NIDS)
sudo ./suricata_setup.sh

# 3. Install Wazuh (HIDS)
sudo ./wazuh_setup.sh

# 4. Install Falco (Runtime Security)
sudo ./falco_setup.sh

# 5. Install OpenTelemetry
sudo ./otel_setup.sh

# 6. Install Metricbeat
sudo ./machine_metrics_setup.sh

# 7. Install Prometheus Pipeline
sudo ./prometheus_setup.sh

# 8. Install SOC Dashboard & AI
sudo ./soc_dashboard_setup.sh

# 9. Run Health Check
sudo ./health_check.sh
```

## 🔍 Monitoring & Maintenance

### Check Service Status
```bash
# System services
systemctl status elasticsearch kibana filebeat wazuh-manager suricata metricbeat

# Docker containers
docker ps --format 'table {{.Names}}\t{{.Status}}\t{{.Ports}}' | grep soc

# View logs
docker logs -f soc-backend
docker logs -f soc-correlator
docker logs -f ollama
```

### Health Check
```bash
# Run comprehensive health check
sudo ./health_check.sh

# View health report
cat /tmp/soc_health.json | jq
```

### Index Lifecycle Management
```bash
# Setup ILM policies
sudo ./ilm_setup.sh

# Check ILM status
curl -k -u elastic:PASSWORD https://localhost:9200/_ilm/policy
```

## 🐛 Troubleshooting

### Dashboard not loading
```bash
# Check backend status
curl http://localhost:3001/ready

# Check frontend container
docker logs soc-frontend

# Restart services
docker-compose --profile soc restart
```

### No alerts showing
```bash
# Check Elasticsearch connectivity
curl -k -u elastic:PASSWORD https://localhost:9200/_cluster/health

# Verify indices exist
curl -k -u elastic:PASSWORD https://localhost:9200/_cat/indices?v

# Check Filebeat is running
systemctl status filebeat
```

### AI not responding
```bash
# Check Ollama status
curl http://localhost:11434/api/tags

# Pull DeepSeek model manually
docker exec -it ollama ollama pull deepseek-r1:14b

# Check model is loaded
docker exec -it ollama ollama list
```

### High memory usage
```bash
# Check Elasticsearch heap
curl -k -u elastic:PASSWORD https://localhost:9200/_cat/nodes?v&h=name,heap.percent,ram.percent

# Adjust ES heap in /etc/elasticsearch/jvm.options
# -Xms4g
# -Xmx4g

# Restart Elasticsearch
systemctl restart elasticsearch
```

## 📚 API Documentation

### Alerts
- `GET /api/alerts` - List alerts with filtering
- `GET /api/alerts/timeline` - Alert volume timeline

### Incidents
- `GET /api/incidents` - List correlated incidents
- `GET /api/incidents/:id` - Get incident details
- `GET /api/incidents/:id/ai-analysis` - Generate AI analysis
- `POST /api/incidents/:id/actions/:actionId/approve` - Approve action
- `POST /api/incidents/:id/actions/:actionId/reject` - Reject action
- `POST /api/incidents/:id/notes` - Save analyst notes
- `PATCH /api/incidents/:id/status` - Update incident status

### Assets
- `GET /api/assets` - List all monitored assets

### Onboarding
- `POST /api/onboard` - Onboard new system

### Automation
- `GET /api/automation/rules` - List automation rules
- `POST /api/automation/rules` - Create rule
- `PATCH /api/automation/rules/:id` - Update rule
- `DELETE /api/automation/rules/:id` - Delete rule

### Predictions
- `GET /api/predictions` - Get AI predictions

### AI
- `POST /api/ai/chat` - Chat with AI assistant
- `POST /api/ai/triage` - Triage single alert
- `POST /api/ai/triage/batch` - Batch triage alerts
- `GET /api/ai/status` - Check AI service status

### Audit
- `GET /api/audit/logs` - Get audit logs
- `POST /api/audit/log` - Log audit event

### Health
- `GET /api/health` - Platform health status

### Metrics
- `GET /api/metrics` - System metrics timeline
- `GET /api/metrics/snapshot` - Current metrics snapshot

## 🤝 Contributing

This is a Final Year Project (PFE) by **Ghazi Mabrouki**.

For questions or collaboration:
- Email: ghazi.mabrouki@example.com
- GitHub: https://github.com/Ghazimabrouki

## 📄 License

See LICENSE file for details.

## 🙏 Credits

Built with:
- **Elasticsearch & Kibana** (Elastic NV)
- **Wazuh** (Wazuh, Inc.)
- **Falco** (CNCF)
- **Suricata** (OISF)
- **OpenTelemetry** (CNCF)
- **Ollama & DeepSeek-R1** (Ollama, DeepSeek)
- **React** (Meta)
- **Node.js** (OpenJS Foundation)

---

**Version**: 2.0 Production Edition  
**Last Updated**: 2026-03-03  
**Status**: ✅ Production Ready - Real Data Integration Complete
