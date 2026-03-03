#!/bin/bash

# AI SOC Cloud - Master Control Panel Setup Script
# Author: Ghazi Mabrouki
# Version: 2.0 MCP Edition

set -e

echo "=========================================="
echo "  AI SOC Cloud - MCP Setup"
echo "=========================================="
echo ""

# Check if running as root
if [ "$EUID" -ne 0 ]; then
    echo "⚠️  This script should be run as root or with sudo"
    exit 1
fi

# Check Docker
if ! command -v docker &> /dev/null; then
    echo "❌ Docker not found. Please install Docker first."
    exit 1
fi

if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose not found. Please install Docker Compose first."
    exit 1
fi

echo "✅ Docker and Docker Compose found"
echo ""

# Check if .env.soc exists
if [ ! -f .env.soc ]; then
    echo "📝 Creating .env.soc configuration file..."
    
    # Get Elasticsearch credentials from existing setup
    if [ -f /etc/filebeat/filebeat.yml ]; then
        ES_URL=$(grep -A 5 "output.elasticsearch:" /etc/filebeat/filebeat.yml | grep "hosts:" | sed 's/.*hosts: \[\"\(.*\)\"\]/\1/' || echo "https://localhost:9200")
        ES_USER=$(grep -A 10 "output.elasticsearch:" /etc/filebeat/filebeat.yml | grep "username:" | awk '{print $2}' | tr -d '"' || echo "elastic")
        ES_PASS=$(grep -A 10 "output.elasticsearch:" /etc/filebeat/filebeat.yml | grep "password:" | awk '{print $2}' | tr -d '"' || echo "changeme")
    else
        ES_URL="https://localhost:9200"
        ES_USER="elastic"
        ES_PASS="changeme"
    fi
    
    cat > .env.soc <<EOF
# Elasticsearch Configuration
ES_URL=${ES_URL}
ES_USERNAME=${ES_USER}
ES_PASSWORD=${ES_PASS}

# Ollama Configuration
OLLAMA_URL=http://localhost:11434
OLLAMA_MODEL=deepseek-r1:14b

# Backend Configuration
PORT=3001
NODE_ENV=production
EOF
    
    echo "✅ Created .env.soc"
    echo ""
else
    echo "✅ .env.soc already exists"
    echo ""
fi

# Install frontend dependencies
echo "📦 Installing frontend dependencies..."
cd soc-dashboard/frontend
npm install
echo "✅ Frontend dependencies installed"
echo ""

# Install backend dependencies
echo "📦 Installing backend dependencies..."
cd ../backend
npm install
echo "✅ Backend dependencies installed"
echo ""

cd ../..

# Build frontend
echo "🔨 Building frontend..."
cd soc-dashboard/frontend
npm run build
echo "✅ Frontend built"
echo ""

cd ../..

# Start services
echo "🚀 Starting SOC MCP services..."
docker-compose --profile soc up -d

echo ""
echo "=========================================="
echo "  ✅ MCP Setup Complete!"
echo "=========================================="
echo ""
echo "🌐 Access the Master Control Panel:"
echo "   Frontend: http://localhost:5050"
echo "   Backend:  http://localhost:3001"
echo ""
echo "🔍 Check service status:"
echo "   docker-compose ps"
echo ""
echo "📊 View logs:"
echo "   docker-compose logs -f soc-backend"
echo "   docker-compose logs -f soc-frontend"
echo ""
echo "🛑 Stop services:"
echo "   docker-compose --profile soc down"
echo ""
echo "📖 Documentation:"
echo "   See soc-dashboard/MCP_README.md"
echo ""
echo "=========================================="
