#!/bin/bash

# Exit on any error
set -e

echo "=> Pulling latest code..."
cd ..
git pull origin main

echo "=> Updating Frontend..."
cd frontend
npm install
npm run build

echo "=> Deploying to Vercel (production)..."
vercel --prod

echo "=> Frontend Deployment Complete!"
