# AI SOC Cloud – Master Control Panel (MCP)

> **A production-grade SOC platform with AI-first, human-in-control design**

## 🎯 Vision

The Master Control Panel (MCP) is a single, intelligent web interface that enables security analysts to:
- **Onboard systems in one click** with zero-touch automation
- **Observe security posture in real time** across all assets
- **Collaborate with AI** for intelligent threat analysis
- **Control automation** with human-in-the-loop decision making

This is designed like a **real SOC product**, not a school dashboard.

---

## 🚀 Key Features

### 1️⃣ **Dashboard (Command View)**
- Global risk score (0-100)
- Real-time system status
- Active threats overview
- Incident tracking
- Alert volume timeline (24h)
- Source breakdown (Falco, Wazuh, Suricata)

### 2️⃣ **Onboard System (Zero-Touch Setup)**
One-click system onboarding with:
- **Target Types**: VM, Bare Metal, Container Host, K8s Node
- **Authentication**: SSH Key or Password
- **Advanced Options**:
  - Production system flag
  - Auto-remediation control
  - Kernel-level monitoring (Falco)
  - Critical asset designation
- **AI Context Field**: Free-text field for business context
  - Example: "This server hosts a banking API"
  - Fed to AI engine for smarter detection

**What Happens:**
1. SSH connection test
2. Agent deployment (Wazuh, Filebeat, Falco)
3. Security baseline scan
4. AI context ingestion
5. Real-time monitoring activation

### 3️⃣ **Assets (Inventory)**
Interactive asset management with:
- **Tabs**: All Assets, Servers, Containers, Kubernetes
- **Asset Cards** showing:
  - Status (Healthy / At Risk / Compromised)
  - Risk Score (0-100)
  - Installed agents
  - Last seen timestamp
  - AI-generated notes
- **Search & Filter** by hostname or IP
- **Detailed View** with business context

### 4️⃣ **Alerts (Raw Security Signals)**
Comprehensive alert management:
- **Filters**: Severity, Source, Time Range, Search
- **Alert Table** with:
  - Title, Source, Severity, Host, Source IP, Timestamp
- **Detail Modal** with raw payload
- **Pagination** for large datasets

### 5️⃣ **Incidents (SOC Workflow)**
AI-powered incident response with **human-in-the-loop**:

**Lifecycle Stages:**
```
New → Investigating → Action Proposed → Waiting Approval → Mitigated → Closed
```

**Incident Page Sections:**
- **Summary**: ID, affected assets, business impact
- **AI Analysis**:
  - Root cause explanation
  - Kill chain breakdown (MITRE ATT&CK)
  - Risk if ignored
- **Proposed Fixes** (AI-generated):
  - Action description
  - Risk level (low/medium/high)
  - Reversibility flag
  - Approve/Reject/Modify buttons
- **Analyst Notes**: Human comments and decision justification
- **Correlated Alerts**: Related security events

### 6️⃣ **Predictions & Forecasting**
AI-powered threat prediction:
- **Assets Most Likely to be Attacked** (next 24h)
  - Probability score
  - Reasoning explanation
- **Users with Risky Behavior Trend**
  - Anomalous activity patterns
- **Privilege Escalation Probability**
  - Based on vulnerabilities and historical patterns
- **AI Explanation** of prediction methodology

### 7️⃣ **AI Assistant (Chat Interface)**
Context-aware security intelligence:
- **Chat with your SOC** about:
  - Security state of any asset
  - Alert explanations
  - Incident analysis
  - Hardening suggestions
  - Attack impact simulation
- **Context Awareness**:
  - Asset history
  - User notes
  - Previous incidents
  - Business context
- **Quick Actions** for common queries

### 8️⃣ **Automation Center**
Human-in-the-loop automation:
- **Automation Rules** with:
  - Condition (trigger)
  - Action (response)
  - Risk threshold
  - Mode: Auto / Semi-Auto / Manual
- **Rule Management**:
  - Create, edit, delete rules
  - Toggle automation mode
  - View execution history

**Example Rule:**
```
If: SSH brute force > 20 attempts
Risk: > 80
Action: Block IP via firewall
Mode: Semi-Auto (Require Human Approval)
```

### 9️⃣ **Visual Analytics**
Interactive security visualizations:
- **Network Topology**: Asset relationships and attack paths
- **Kill Chain Diagrams**: MITRE ATT&CK progression
- **User Behavior Graphs**: Anomaly detection
- **Container Interaction Graphs**: Pod privilege maps

### 🔟 **Settings & Governance**
Platform configuration:
- **General**: Organization, timezone, language
- **Users & Roles**: Viewer, Analyst, Admin
- **Notifications**: Email, Slack integration
- **Data Retention**: Alert and log retention policies
- **AI Settings**: Aggressiveness level, auto-triage

### 1️⃣1️⃣ **Audit & Compliance**
Complete audit trail:
- **Every action logged** with:
  - Timestamp
  - User
  - Action type
  - Target
  - Result
  - IP address
- **Exportable reports** (CSV)
- **Compliance-ready** (PCI DSS, GDPR, HIPAA)

---

## 🏗️ Architecture

### Frontend Stack
- **React 18** with Vite
- **React Router** for navigation
- **Axios** for API calls
- **Lucide React** for icons
- **Chart.js** for visualizations

### Backend Stack
- **Node.js + Express**
- **Elasticsearch** for data storage
- **Ollama + DeepSeek-R1** for AI analysis
- **Docker** for containerization

### Data Flow
```
Alerts (Falco/Wazuh/Suricata) 
  → Elasticsearch 
  → SOC Correlator 
  → Incidents 
  → AI Analysis 
  → Human Decision 
  → Automated Response
```

---

## 🚦 Getting Started

### Prerequisites
- Docker & Docker Compose
- Node.js 18+
- Elasticsearch 7.17+
- Ollama with DeepSeek-R1 model

### Installation

1. **Start the SOC stack:**
```bash
docker-compose --profile soc up -d
```

2. **Access the MCP:**
```
http://localhost:5050
```

3. **Backend API:**
```
http://localhost:3001
```

### Environment Variables
Create `.env.soc` file:
```env
ES_URL=https://localhost:9200
ES_USERNAME=elastic
ES_PASSWORD=your_password
OLLAMA_URL=http://localhost:11434
OLLAMA_MODEL=deepseek-r1:14b
PORT=3001
```

---

## 📊 API Endpoints

### Alerts
- `GET /api/alerts` - List alerts
- `GET /api/alerts/timeline` - Alert timeline

### Incidents
- `GET /api/incidents` - List incidents
- `GET /api/incidents/:id` - Get incident details
- `GET /api/incidents/:id/ai-analysis` - Generate AI analysis
- `POST /api/incidents/:id/actions/:actionId/approve` - Approve action
- `POST /api/incidents/:id/actions/:actionId/reject` - Reject action
- `POST /api/incidents/:id/notes` - Save analyst notes
- `PATCH /api/incidents/:id/status` - Update status

### Assets
- `GET /api/assets` - List all assets

### Onboarding
- `POST /api/onboard` - Onboard new system

### Automation
- `GET /api/automation/rules` - List automation rules
- `POST /api/automation/rules` - Create rule
- `PATCH /api/automation/rules/:id` - Update rule
- `DELETE /api/automation/rules/:id` - Delete rule

### Predictions
- `GET /api/predictions` - Get AI predictions

### AI Assistant
- `POST /api/ai/chat` - Chat with AI

### Audit
- `GET /api/audit/logs` - Get audit logs

---

## 🎨 Design Philosophy

### AI-First but Human-in-Control
- AI provides analysis and suggestions
- Humans make final decisions
- Every action is traceable

### Zero-Touch Onboarding
- One-click system setup
- Automatic agent deployment
- Intelligent configuration

### Explainable Security
- No black boxes
- AI explains its reasoning
- Clear risk scoring

### Action-Oriented
- Every alert → decision → closure
- Clear incident lifecycle
- Automated workflows with approval gates

---

## 🔒 Security Features

### Authentication & Authorization
- User roles (Viewer, Analyst, Admin)
- API authentication
- Session management

### Audit Trail
- Every action logged
- Immutable log storage
- Compliance reporting

### Data Protection
- Encrypted credentials
- TLS/SSL everywhere
- Secure key storage

---

## 🚀 Roadmap

### Phase 1 (Current)
- ✅ Core MCP interface
- ✅ Onboarding workflow
- ✅ AI-powered incident analysis
- ✅ Automation center
- ✅ Asset inventory

### Phase 2 (Next)
- [ ] Real SSH agent deployment
- [ ] Advanced visual analytics (D3.js)
- [ ] LDAP/SAML integration
- [ ] Kubernetes integration
- [ ] Cloud provider support (AWS, Azure, GCP)

### Phase 3 (Future)
- [ ] Machine learning model training
- [ ] Threat intelligence feeds
- [ ] SOAR integration
- [ ] Mobile app
- [ ] Multi-tenancy

---

## 🤝 Contributing

This is a PFE (Final Year Project) by **Ghazi Mabrouki**.

For questions or collaboration:
- Email: [your-email]
- GitHub: [your-github]

---

## 📄 License

See LICENSE file.

---

## 🙏 Credits

Built with:
- Elasticsearch & Kibana (Elastic NV)
- Wazuh (Wazuh, Inc.)
- Falco (CNCF)
- Suricata (OISF)
- OpenTelemetry (CNCF)
- Ollama & DeepSeek-R1

---

**Version:** 2.0 MCP Edition  
**Last Updated:** 2026-03-03
