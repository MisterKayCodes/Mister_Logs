#!/bin/bash

# Exit on any error
set -e

echo "=========================================="
echo " Mister_Log Digital Networks - First Time VPS Setup"
echo "=========================================="

# 1. Update system and install dependencies
echo "=> Installing Nginx, Python3, Node.js, and Certbot..."
sudo apt update
sudo apt install -y nginx python3 python3-venv python3-pip certbot python3-certbot-nginx curl git

# 2. Install Node.js (needed to build React frontend)
if ! command -v node &> /dev/null; then
    echo "=> Installing Node.js..."
    curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
    sudo apt install -y nodejs
fi

# 3. Setup Python Virtual Environment
echo "=> Setting up backend virtual environment..."
cd ../backend
if [ ! -d "venv" ]; then
    python3 -m venv venv
fi
source venv/bin/activate
pip install -r requirements.txt

# Ensure .env exists on VPS
if [ ! -f ".env" ]; then
    echo "=> Creating backend .env from template..."
    cp .env.example .env
fi
cd ../deploy_scripts

# 4. Setup Systemd Service
echo "=> Configuring systemd for FastAPI backend..."
sudo cp mister_log_backend.service.template /etc/systemd/system/mister_log_backend.service
CURRENT_DIR=$(cd ../ && pwd)
CURRENT_USER=$(whoami)
sudo sed -i "s|/path/to/Mister_Log|$CURRENT_DIR|g" /etc/systemd/system/mister_log_backend.service
sudo sed -i "s|User=root|User=$CURRENT_USER|g" /etc/systemd/system/mister_log_backend.service

sudo systemctl daemon-reload
sudo systemctl enable mister_log_backend
sudo systemctl start mister_log_backend

# 5. Setup Nginx
echo "=> Configuring Nginx..."
sudo cp nginx.conf.template /etc/nginx/sites-available/Mister_Logdigitalnetworks
sudo sed -i "s|/path/to/Mister_Log|$CURRENT_DIR|g" /etc/nginx/sites-available/Mister_Logdigitalnetworks

sudo ln -sf /etc/nginx/sites-available/Mister_Logdigitalnetworks /etc/nginx/sites-enabled/
sudo rm -f /etc/nginx/sites-enabled/default

# If cloned in /root, grant traversal permission to www-data
if [[ "$CURRENT_DIR" == /root* ]]; then
    echo "=> Granting Nginx traversal access to root folder..."
    sudo chmod 755 /root
fi

# Test and reload Nginx
sudo nginx -t
sudo systemctl reload nginx

# 6. Build Frontend
echo "=> Building frontend..."
cd ../frontend
npm install
npm run build
cd ../deploy_scripts

echo "=========================================="
echo " Setup Complete! "
echo " Remember to run Certbot to enable HTTPS:"
echo " sudo certbot --nginx -d Mister_Logdigitalnetworks.com -d www.Mister_Logdigitalnetworks.com"
echo "=========================================="
