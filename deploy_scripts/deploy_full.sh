#!/bin/bash

# Exit on any error
set -e

echo "=> Pulling latest code..."
cd ..
git pull origin main

echo "=> Updating Backend..."
cd backend
source venv/bin/activate
pip install -r requirements.txt
sudo systemctl restart mister_log_backend

echo "=> Updating Frontend..."
cd ../frontend
npm install
npm run build

echo "=> Deploying Frontend to Vercel (production)..."
vercel --prod

echo "=========================================="
echo " Deployment Complete! Mister Log is live."
echo "=========================================="
