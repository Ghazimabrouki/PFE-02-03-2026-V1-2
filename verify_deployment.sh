#!/bin/bash
# ╔══════════════════════════════════════════════════════════╗
# ║  SOC Platform — Deployment Verification Script          ║
# ║  Author: Ghazi Mabrouki                                  ║
# ║                                                          ║
# ║  Verifies all services are running and accessible       ║
# ╚══════════════════════════════════════════════════════════╝

set -euo pipefail

# ─── Colors ──────────────────────────────────────────────────────────────────
GREEN='\033[0;32m'; RED='\033[0;31m'; YELLOW='\033[0;33m'
CYAN='\033[0;36m'; BOLD='\033[1m'; NC='\033[0m'

log_info()    { echo -e "${CYAN}[VERIFY]${NC} $1"; }
log_success() { echo -e "${GREEN}[VERIFY] ✓${NC} $1"; }
log_warn()    { echo -e "${YELLOW}[VERIFY] ⚠${NC} $1"; }
log_error()   { echo -e "${RED}[VERIFY] ✗${NC} $1"; }

PASSED=0
FAILED=0
WARNINGS=0

# ─── Test Functions ──────────────────────────────────────────────────────────

test_service() {
    local name=$1
    local test_cmd=$2
    
    if eval "$test_cmd" &>/dev/null; then
        log_success "$name is running"
        ((PASSED++))
        return 0
    else
        log_error "$name is NOT running"
        ((FAILED++))
        return 1
    fi
}

test_http() {
    local name=$1
    local url=$2
    local expected_code=${3:-200}
    
    local response_code=$(curl -sf -o /dev/null -w "%{http_code}" -m 5 "$url" 2>/dev/null || echo "000")
    
    if [[ "$response_code" == "$expected_code" ]] || [[ "$response_code" == "200" ]]; then
        log_success "$name is accessible ($url)"
        ((PASSED++))
        return 0
    else
        log_error "$name is NOT accessible ($url) - HTTP $response_code"
        ((FAILED++))
        return 1
    fi
}

test_docker_container() {
    local name=$1
    
    if docker ps --format '{{.Names}}' | grep -q "^${name}$"; then
        local status=$(docker inspect -f '{{.State.Status}}' "$name" 2>/dev/null)
        if [[ "$status" == "running" ]]; then
            log_success "Container $name is running"
            ((PASSED++))
            return 0
        else
            log_error "Container $name exists but status is: $status"
            ((FAILED++))
            return 1
        fi
    else
        log_error "Container $name not found"
        ((FAILED++))
        return 1
    fi
}

# ─── Main Verification ───────────────────────────────────────────────────────

main() {
    echo ""
    echo -e "${BOLD}${CYAN}SOC Platform — Deployment Verification${NC}"
    echo -e "${CYAN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo ""

    # ─── System Services ─────────────────────────────────────────────────────
    log_info "Checking system services..."
    test_service "Elasticsearch" "systemctl is-active elasticsearch"
    test_service "Kibana" "systemctl is-active kibana"
    test_service "Filebeat" "systemctl is-active filebeat"
    
    if systemctl list-units --type=service --all | grep -q wazuh-manager; then
        test_service "Wazuh Manager" "systemctl is-active wazuh-manager"
    else
        log_warn "Wazuh Manager not installed (optional)"
        ((WARNINGS++))
    fi
    
    if systemctl list-units --type=service --all | grep -q suricata; then
        test_service "Suricata" "systemctl is-active suricata"
    else
        log_warn "Suricata not installed (optional)"
        ((WARNINGS++))
    fi
    
    if systemctl list-units --type=service --all | grep -q metricbeat; then
        test_service "Metricbeat" "systemctl is-active metricbeat"
    else
        log_warn "Metricbeat not installed (optional)"
        ((WARNINGS++))
    fi
    
    echo ""

    # ─── Docker Containers ───────────────────────────────────────────────────
    log_info "Checking Docker containers..."
    
    if command -v docker &>/dev/null; then
        test_docker_container "ollama"
        test_docker_container "open-webui"
        test_docker_container "soc-backend"
        test_docker_container "soc-frontend"
        test_docker_container "soc-correlator"
        
        # Check Falco if installed
        if docker ps --format '{{.Names}}' | grep -q falco; then
            test_docker_container "falco"
        else
            log_warn "Falco container not running (optional)"
            ((WARNINGS++))
        fi
    else
        log_error "Docker is not installed"
        ((FAILED++))
    fi
    
    echo ""

    # ─── HTTP Endpoints ──────────────────────────────────────────────────────
    log_info "Checking HTTP endpoints..."
    
    # Elasticsearch
    if [[ -f /etc/filebeat/filebeat.yml ]]; then
        ES_PASS=$(awk '/^[[:space:]]*output\.elasticsearch:/{inout=1}
                      inout && /^[[:space:]]*password:/{gsub(/"/, "", $2); print $2; exit}' \
                      /etc/filebeat/filebeat.yml 2>/dev/null || echo "changeme")
        test_http "Elasticsearch" "https://elastic:${ES_PASS}@localhost:9200/_cluster/health" "200"
    else
        log_warn "Cannot test Elasticsearch (filebeat.yml not found)"
        ((WARNINGS++))
    fi
    
    # Kibana
    test_http "Kibana" "https://localhost:5601/api/status" "200"
    
    # SOC Dashboard
    test_http "SOC Dashboard Frontend" "http://localhost:5050" "200"
    test_http "SOC Dashboard Backend" "http://localhost:3001/ready" "200"
    
    # Ollama
    test_http "Ollama API" "http://localhost:11434/api/tags" "200"
    
    # Open-WebUI
    test_http "Open-WebUI" "http://localhost:3000" "200"
    
    echo ""

    # ─── Elasticsearch Indices ───────────────────────────────────────────────
    log_info "Checking Elasticsearch indices..."
    
    if [[ -n "${ES_PASS:-}" ]]; then
        local indices=$(curl -sfk -u "elastic:${ES_PASS}" "https://localhost:9200/_cat/indices?h=index" 2>/dev/null || echo "")
        
        if echo "$indices" | grep -q "wazuh-alerts"; then
            log_success "Wazuh alerts index exists"
            ((PASSED++))
        else
            log_warn "Wazuh alerts index not found (may not have data yet)"
            ((WARNINGS++))
        fi
        
        if echo "$indices" | grep -q "falco"; then
            log_success "Falco index exists"
            ((PASSED++))
        else
            log_warn "Falco index not found (may not be installed)"
            ((WARNINGS++))
        fi
        
        if echo "$indices" | grep -q "suricata"; then
            log_success "Suricata index exists"
            ((PASSED++))
        else
            log_warn "Suricata index not found (may not be installed)"
            ((WARNINGS++))
        fi
    fi
    
    echo ""

    # ─── AI Model Check ──────────────────────────────────────────────────────
    log_info "Checking AI model..."
    
    if curl -sf -m 5 http://localhost:11434/api/tags 2>/dev/null | grep -q "deepseek-r1"; then
        log_success "DeepSeek-R1 model is loaded"
        ((PASSED++))
    else
        log_warn "DeepSeek-R1 model not found - AI features may not work"
        log_warn "Run: docker exec -it ollama ollama pull deepseek-r1:14b"
        ((WARNINGS++))
    fi
    
    echo ""

    # ─── Summary ─────────────────────────────────────────────────────────────
    echo -e "${BOLD}${CYAN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo -e "${BOLD}Verification Summary:${NC}"
    echo -e "  ${GREEN}✓ Passed:${NC}   $PASSED"
    echo -e "  ${RED}✗ Failed:${NC}   $FAILED"
    echo -e "  ${YELLOW}⚠ Warnings:${NC} $WARNINGS"
    echo ""

    if [[ $FAILED -eq 0 ]]; then
        echo -e "${GREEN}${BOLD}✓ All critical services are running!${NC}"
        echo ""
        echo -e "${CYAN}Access your dashboards:${NC}"
        local HOST_IP=$(hostname -I 2>/dev/null | cut -d' ' -f1 || echo "localhost")
        echo -e "  SOC Dashboard: ${BOLD}http://${HOST_IP}:5050${NC}"
        echo -e "  Kibana:        ${BOLD}https://${HOST_IP}:5601${NC}"
        echo -e "  Open-WebUI:    ${BOLD}http://${HOST_IP}:3000${NC}"
        echo ""
        return 0
    else
        echo -e "${RED}${BOLD}✗ Some services failed verification${NC}"
        echo ""
        echo -e "${YELLOW}Troubleshooting:${NC}"
        echo "  1. Check service logs: journalctl -u <service-name> -f"
        echo "  2. Check Docker logs: docker logs <container-name>"
        echo "  3. Restart failed services: systemctl restart <service-name>"
        echo "  4. Re-run setup: sudo ./setup_script.sh"
        echo ""
        return 1
    fi
}

main "$@"
