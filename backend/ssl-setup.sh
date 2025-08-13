#!/bin/bash
# SSL Setup Script for Pharmacy Management System
# This script sets up SSL certificates using Let's Encrypt

# Check if running as root
if [ "$EUID" -ne 0 ]; then
  echo "Please run as root"
  exit 1
fi

# Configuration
FRONTEND_DOMAIN="yourpharmacy.com"
BACKEND_DOMAIN="api.yourpharmacy.com"
EMAIL="admin@yourpharmacy.com"

# Install Certbot if not already installed
if ! command -v certbot &> /dev/null; then
    echo "Installing Certbot..."
    apt update
    apt install -y certbot python3-certbot-nginx
fi

# Obtain certificates for frontend
echo "Obtaining SSL certificate for $FRONTEND_DOMAIN..."
certbot --nginx -d $FRONTEND_DOMAIN --non-interactive --agree-tos --email $EMAIL --redirect

# Obtain certificates for backend
echo "Obtaining SSL certificate for $BACKEND_DOMAIN..."
certbot --nginx -d $BACKEND_DOMAIN --non-interactive --agree-tos --email $EMAIL --redirect

# Set up auto-renewal
echo "Setting up automatic renewal..."
echo "0 0,12 * * * root python -c 'import random; import time; time.sleep(random.random() * 3600)' && certbot renew -q" | tee -a /etc/crontab > /dev/null

echo "SSL setup complete!"
echo "Certificates will automatically renew when they're close to expiration."
exit 0

