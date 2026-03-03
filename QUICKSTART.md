# Quick Start Guide

## 🚀 One-Command Deployment

Deploy the entire SOC platform in minutes:

```bash
git clone https://github.com/Ghazimabrouki/PFE-17-02-2026/
cd PFE-17-02-2026/
chmod +x *.sh
sudo ./setup_script.sh
```

## 📋 What Gets Installed

The setup script will prompt you to install:

1. **SIEM Stack** (Required)
   - Elasticsearch 7.17.13
   - Kibana
   - Filebeat
   - ~10 minutes installation time

2. **Suricata** (Network IDS) - Optional
   - Network traffic analysis
   - IDS/IPS capabilities
   - ~5 minutes installation time

3. **Wazuh** (Host IDS) - Optional
   - Host-based intrusion detection
   - File integrity monitoring
   - ~10 minutes installation time

4. **Falco** (Runtime Security) - Optional
   - Container runtime security
   - Kernel-level monitoring
   - ~3 minutes installation time

5. **OpenTelemetry** (Observability) - Optional
   - Distributed tracing
   - Metrics collection
   - ~3 minutes installation time

6. **Metricbeat** (System Metrics) - Optional
   - CPU, Memory, Disk monitoring
   - Process metrics
   - ~3 minutes installation time

7. **Prometheus Pipeline** - Optional
   - Time-series metrics
   - Node exporter
   - ~5 minutes installation time

8. **SOC Dashboard & AI** (Recommended)
   - Web dashboard
   - AI-powered analysis
   - Alert correlation
   - ~10 minutes installation time

**Total Time**: 30-50 minutes depending on selections

## 🎯 Recommended Installation Order

For a complete SOC platform:

```bash
sudo ./setup_script.sh
```

When prompted, install in this order:
1. ✅ SIEM (Required - foundation for everything)
2. ✅ Wazuh (Recommended - host security)
3. ✅ Suricata (Recommended - network security)
4. ✅ Falco (Recommended - container security)
5. ⚪ OpenTelemetry (Optional - advanced observability)
6. ✅ Metricbeat (Recommended - system metrics)
7. ⚪ Prometheus (Optional - alternative metrics)
8. ✅ SOC Dashboard (Highly Recommended - unified interface)
9. ✅ Health Check (Recommended - verify installation)

## 🌐 Access Your Dashboards

After installation completes, access:

| Dashboard | URL | Credentials |
|-----------|-----|-------------|
| **SOC Dashboard** | http://YOUR_IP:5050 | No auth (add in production) |
| **Kibana** | https://YOUR_IP:5601 | elastic / (password shown during install) |
| **Open-WebUI** | http://YOUR_IP:3000 | Create account on first visit |

Replace `YOUR_IP` with your server's IP address (shown at end of installation).

## ✅ Verify Installation

Run the verification script:

```bash
sudo ./verify_deployment.sh
```

This checks:
- ✓ All services are running
- ✓ HTTP endpoints are accessible
- ✓ Elasticsearch indices exist
- ✓ AI model is loaded
- ✓ Docker containers are healthy

## 🔍 First Steps After Installation

### 1. Access the SOC Dashboard

Open `http://YOUR_IP:5050` in your browser.

You'll see:
- **Overview**: Real-time KPIs and alert timeline
- **Alerts**: Unified view of all security alerts
- **Assets**: Inventory of monitored systems
- **Health**: Platform status

### 2. Onboard Your First System

1. Click **Onboard** in the sidebar
2. Fill in system details:
   - Hostname: `my-server`
   - IP: `192.168.1.100`
   - Username: `root`
   - Authentication: SSH Key or Password
3. Add AI context (optional but powerful):
   ```
   Production web server hosting customer portal.
   Expects high traffic during business hours.
   Temporary maintenance access on weekends.
   ```
4. Click **Connect, Secure & Observe**

### 3. Explore AI Features

#### AI Triage
1. Go to **AI Triage** page
2. Click **Load Sample** to see an example alert
3. Click **Analyze Alert**
4. Review the AI verdict and explanation

#### AI Assistant
1. Go to **AI Assistant** page
2. Try these queries:
   - "What is the security state of my systems?"
   - "Explain the most recent critical alert"
   - "Suggest hardening measures for web servers"

### 4. Set Up Automation Rules

1. Go to **Automation** page
2. Click **New Rule**
3. Create a rule:
   - Name: `Block SSH Brute Force`
   - Condition: `SSH brute force > 20 attempts`
   - Action: `Block source IP via firewall`
   - Mode: `Semi-Auto` (requires approval)
   - Risk Threshold: `80`
4. Click **Create Rule**

### 5. Monitor System Health

1. Go to **Health** page
2. Check:
   - ✓ All services are online
   - ✓ Elasticsearch cluster is green
   - ✓ Indices are receiving data
   - ✓ Docker containers are running

## 🐛 Common Issues

### Issue: Dashboard shows "No alerts found"

**Cause**: Security agents haven't generated alerts yet.

**Solution**:
```bash
# Generate test alerts
sudo cat /etc/shadow  # Triggers Falco alert
sudo ssh root@invalid-host  # Triggers failed auth alert
```

Wait 30 seconds and refresh the dashboard.

### Issue: AI not responding

**Cause**: DeepSeek model not loaded.

**Solution**:
```bash
# Check if model exists
docker exec -it ollama ollama list

# Pull model if missing
docker exec -it ollama ollama pull deepseek-r1:14b

# Wait 2-3 minutes for download
```

### Issue: Backend API not accessible

**Cause**: Backend container not running or Elasticsearch not connected.

**Solution**:
```bash
# Check backend logs
docker logs soc-backend

# Check Elasticsearch connectivity
curl -k -u elastic:PASSWORD https://localhost:9200/_cluster/health

# Restart backend
docker restart soc-backend
```

### Issue: "Elasticsearch connection refused"

**Cause**: Elasticsearch not running or wrong credentials.

**Solution**:
```bash
# Check Elasticsearch status
systemctl status elasticsearch

# Start if stopped
sudo systemctl start elasticsearch

# Wait 30 seconds for startup
sleep 30

# Verify it's running
curl -k -u elastic:PASSWORD https://localhost:9200
```

## 📊 Understanding the Dashboard

### Overview Page
- **Total Alerts**: All alerts in last 24h
- **Critical Alerts**: High-priority threats
- **Open Incidents**: Correlated multi-source threats
- **Alert Timeline**: Hourly alert volume
- **Source Breakdown**: Falco vs Wazuh vs Suricata

### Alerts Page
- **Search**: Find specific alerts by keyword
- **Filters**: Severity, Source, Time Range
- **Click any alert**: View full details and raw payload

### Incidents Page
- **Correlated Threats**: Multi-source attack patterns
- **AI Analysis**: Root cause and kill chain
- **Proposed Fixes**: AI-generated remediation
- **Approval Workflow**: Human-in-the-loop decisions

### Assets Page
- **Risk Scoring**: 0-100 scale based on alerts
- **Status**: Healthy / At Risk / Compromised
- **Agents**: Which security tools are installed
- **AI Notes**: Automated security assessment

## 🔧 Advanced Configuration

### Customize Alert Retention

Edit `/etc/elasticsearch/elasticsearch.yml`:
```yaml
# Keep alerts for 90 days
index.lifecycle.rollover.max_age: 90d
```

### Adjust AI Aggressiveness

Go to **Settings** → **AI Settings**:
- Conservative: Fewer false positives
- Balanced: Recommended
- Aggressive: Catch more threats

### Enable Email Notifications

Go to **Settings** → **Notifications**:
1. Enable email notifications
2. Enter SMTP details
3. Set critical alert email
4. Save changes

### Configure Slack Integration

Go to **Settings** → **Notifications**:
1. Create Slack webhook: https://api.slack.com/messaging/webhooks
2. Paste webhook URL
3. Save changes

## 📚 Next Steps

1. **Read the full README**: `cat README.md`
2. **Explore API docs**: http://YOUR_IP:3001/api/docs
3. **Set up monitoring**: Configure alerts for your environment
4. **Tune detection rules**: Adjust Wazuh/Falco rules for your needs
5. **Deploy agents**: Onboard all your systems
6. **Create automation**: Build response playbooks
7. **Train your team**: Share dashboard access

## 🆘 Getting Help

### Check Logs
```bash
# System services
journalctl -u elasticsearch -f
journalctl -u kibana -f
journalctl -u filebeat -f

# Docker containers
docker logs -f soc-backend
docker logs -f soc-correlator
docker logs -f ollama
```

### Run Health Check
```bash
sudo ./health_check.sh
cat /tmp/soc_health.json | jq
```

### Verify Deployment
```bash
sudo ./verify_deployment.sh
```

### Contact
- GitHub Issues: https://github.com/Ghazimabrouki/PFE-17-02-2026/issues
- Email: ghazi.mabrouki@example.com

---

**Happy Monitoring! 🛡️**
