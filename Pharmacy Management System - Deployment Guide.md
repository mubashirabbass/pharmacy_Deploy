# Pharmacy Management System - Deployment Guide

**Version 1.0**  
**Date: August 4, 2025**  
**Author: Manus AI**

## Table of Contents

1. [Introduction](#introduction)
2. [System Requirements](#system-requirements)
3. [Pre-Deployment Preparation](#pre-deployment-preparation)
4. [Backend Deployment](#backend-deployment)
5. [Frontend Deployment](#frontend-deployment)
6. [Database Setup](#database-setup)
7. [Security Configuration](#security-configuration)
8. [Monitoring and Maintenance](#monitoring-and-maintenance)
9. [Backup and Recovery](#backup-and-recovery)
10. [Troubleshooting](#troubleshooting)
11. [Updating the System](#updating-the-system)
12. [References](#references)

## Introduction

This guide provides comprehensive instructions for deploying the Pharmacy Management System in a production environment. The system consists of a Flask backend API and a React frontend application, designed to work together to provide a complete pharmacy management solution.

The deployment process is divided into several sections, covering server setup, backend and frontend deployment, database configuration, security, monitoring, and maintenance. Following these instructions will result in a secure, reliable, and performant system that can be used in a production environment.

## System Requirements

### Hardware Requirements

| Component | Minimum | Recommended |
|-----------|---------|-------------|
| CPU       | 2 cores | 4+ cores    |
| RAM       | 4 GB    | 8+ GB       |
| Storage   | 20 GB   | 50+ GB      |
| Network   | 10 Mbps | 100+ Mbps   |

### Software Requirements

| Component | Requirement |
|-----------|-------------|
| Operating System | Ubuntu 20.04 LTS or newer |
| Web Server | Nginx 1.18+ |
| Database | PostgreSQL 12+ |
| Python | 3.8+ |
| Node.js | 14+ |
| SSL Certificate | Let's Encrypt or commercial SSL |

### Domain Requirements

- A registered domain name
- DNS A records for:
  - Main domain (e.g., yourpharmacy.com)
  - API subdomain (e.g., api.yourpharmacy.com)

## Pre-Deployment Preparation

### 1. Update System Packages

Before beginning the deployment process, ensure that your server's packages are up to date:

```bash
sudo apt update
sudo apt upgrade -y
```

### 2. Install Required Packages

Install the necessary packages for the deployment:

```bash
sudo apt install -y python3 python3-pip python3-venv nginx postgresql postgresql-contrib certbot python3-certbot-nginx git curl
```

### 3. Create Deployment User

For security reasons, create a dedicated user for the application:

```bash
sudo adduser pharmacy-app
sudo usermod -aG sudo pharmacy-app
```

### 4. Set Up Directory Structure

Create the necessary directories for the application:

```bash
sudo mkdir -p /var/www/pharmacy-system/{frontend,pharmacy-backend}
sudo chown -R pharmacy-app:pharmacy-app /var/www/pharmacy-system
```

### 5. Configure Firewall

Set up a firewall to protect your server:

```bash
sudo ufw allow ssh
sudo ufw allow http
sudo ufw allow https
sudo ufw enable
```

## Backend Deployment

### 1. Clone Repository

Clone the backend repository to your server:

```bash
cd /var/www/pharmacy-system
git clone https://github.com/your-repo/pharmacy-backend.git
cd pharmacy-backend
```

### 2. Set Up Python Environment

Create and activate a virtual environment:

```bash
python3 -m venv venv
source venv/bin/activate
```

### 3. Install Dependencies

Install the required Python packages:

```bash
pip install -r requirements.txt
pip install gunicorn psycopg2-binary
```

### 4. Configure Environment Variables

Create a `.env` file for environment variables:

```bash
cat > .env << EOF
FLASK_APP=src.main:app
FLASK_ENV=production
SECRET_KEY=$(python -c 'import secrets; print(secrets.token_hex(32))')
DATABASE_URI=postgresql://pharmacy_user:secure_password@localhost/pharmacy_db
JWT_SECRET_KEY=$(python -c 'import secrets; print(secrets.token_hex(32))')
EOF
```

### 5. Set Up Gunicorn

Copy the Gunicorn configuration file:

```bash
cp /home/ubuntu/pharmacy-management-system/deployment/gunicorn_config.py /var/www/pharmacy-system/pharmacy-backend/
```

### 6. Create Systemd Service

Copy and enable the systemd service:

```bash
sudo cp /home/ubuntu/pharmacy-management-system/deployment/pharmacy-backend.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable pharmacy-backend
```

### 7. Configure Nginx for Backend

Copy the Nginx configuration for the backend:

```bash
sudo cp /home/ubuntu/pharmacy-management-system/deployment/nginx-backend.conf /etc/nginx/sites-available/pharmacy-backend
sudo ln -s /etc/nginx/sites-available/pharmacy-backend /etc/nginx/sites-enabled/
```

Edit the configuration to use your actual domain:

```bash
sudo sed -i 's/api.yourpharmacy.com/api.youractualdomain.com/g' /etc/nginx/sites-available/pharmacy-backend
```

## Frontend Deployment

### 1. Build the Frontend

On your development machine:

```bash
cd pharmacy-frontend
npm install
npm run build
```

### 2. Transfer Build Files

Transfer the build files to your server:

```bash
scp -r build/* pharmacy-app@your-server:/var/www/pharmacy-system/frontend/
```

### 3. Configure Nginx for Frontend

Copy the Nginx configuration for the frontend:

```bash
sudo cp /home/ubuntu/pharmacy-management-system/deployment/nginx-frontend.conf /etc/nginx/sites-available/pharmacy-frontend
sudo ln -s /etc/nginx/sites-available/pharmacy-frontend /etc/nginx/sites-enabled/
```

Edit the configuration to use your actual domain:

```bash
sudo sed -i 's/yourpharmacy.com/youractualdomain.com/g' /etc/nginx/sites-available/pharmacy-frontend
sudo sed -i 's/api.yourpharmacy.com/api.youractualdomain.com/g' /etc/nginx/sites-available/pharmacy-frontend
```

### 4. Validate and Restart Nginx

Validate the Nginx configuration and restart the service:

```bash
sudo nginx -t
sudo systemctl restart nginx
```

## Database Setup

### 1. Create Database and User

Log in to PostgreSQL and create the database and user:

```bash
sudo -u postgres psql
```

```sql
CREATE DATABASE pharmacy_db;
CREATE USER pharmacy_user WITH PASSWORD 'secure_password';
GRANT ALL PRIVILEGES ON DATABASE pharmacy_db TO pharmacy_user;
\q
```

### 2. Initialize Database

Copy and run the database initialization script:

```bash
cp /home/ubuntu/pharmacy-management-system/deployment/init_db.py /var/www/pharmacy-system/pharmacy-backend/
cd /var/www/pharmacy-system/pharmacy-backend
source venv/bin/activate
python init_db.py
```

### 3. Set Up Database Backup

Copy the backup script and make it executable:

```bash
sudo cp /home/ubuntu/pharmacy-management-system/deployment/backup-pharmacy-db.sh /etc/cron.daily/
sudo chmod +x /etc/cron.daily/backup-pharmacy-db.sh
```

Edit the script to use your actual database credentials:

```bash
sudo sed -i 's/DB_USER="pharmacy_user"/DB_USER="your_actual_db_user"/g' /etc/cron.daily/backup-pharmacy-db.sh
```

## Security Configuration

### 1. Set Up SSL Certificates

Copy and run the SSL setup script:

```bash
sudo cp /home/ubuntu/pharmacy-management-system/deployment/ssl-setup.sh /tmp/
sudo chmod +x /tmp/ssl-setup.sh
```

Edit the script to use your actual domains:

```bash
sudo sed -i 's/yourpharmacy.com/youractualdomain.com/g' /tmp/ssl-setup.sh
sudo sed -i 's/api.yourpharmacy.com/api.youractualdomain.com/g' /tmp/ssl-setup.sh
sudo sed -i 's/admin@yourpharmacy.com/your.actual@email.com/g' /tmp/ssl-setup.sh
```

Run the script:

```bash
sudo /tmp/ssl-setup.sh
```

### 2. Secure the Server

Implement additional security measures:

```bash
# Disable root SSH login
sudo sed -i 's/PermitRootLogin yes/PermitRootLogin no/g' /etc/ssh/sshd_config
sudo systemctl restart ssh

# Install and configure fail2ban
sudo apt install -y fail2ban
sudo cp /etc/fail2ban/jail.conf /etc/fail2ban/jail.local
sudo systemctl enable fail2ban
sudo systemctl start fail2ban
```

### 3. Set Up Regular Security Updates

Configure automatic security updates:

```bash
sudo apt install -y unattended-upgrades
sudo dpkg-reconfigure -plow unattended-upgrades
```

## Monitoring and Maintenance

### 1. Set Up Basic Monitoring

Install monitoring tools:

```bash
sudo apt install -y htop iotop nethogs
```

### 2. Configure Log Rotation

Create a log rotation configuration:

```bash
sudo tee /etc/logrotate.d/pharmacy-system << EOF
/var/www/pharmacy-system/pharmacy-backend/logs/*.log {
    daily
    missingok
    rotate 14
    compress
    delaycompress
    notifempty
    create 0640 pharmacy-app pharmacy-app
    sharedscripts
    postrotate
        systemctl reload pharmacy-backend
    endscript
}
EOF
```

### 3. Set Up Health Checks

Create a simple health check script:

```bash
cat > /var/www/pharmacy-system/health-check.sh << EOF
#!/bin/bash
# Health check script for Pharmacy Management System

# Check backend API
BACKEND_STATUS=$(curl -s -o /dev/null -w "%{http_code}" https://api.youractualdomain.com/api/health)
if [ "$BACKEND_STATUS" != "200" ]; then
    echo "Backend API is down! Status code: $BACKEND_STATUS"
    # Add notification command here (e.g., email, SMS)
fi

# Check frontend
FRONTEND_STATUS=$(curl -s -o /dev/null -w "%{http_code}" https://youractualdomain.com)
if [ "$FRONTEND_STATUS" != "200" ]; then
    echo "Frontend is down! Status code: $FRONTEND_STATUS"
    # Add notification command here (e.g., email, SMS)
fi

# Check database connection
cd /var/www/pharmacy-system/pharmacy-backend
source venv/bin/activate
DB_CHECK=$(python -c "from src.models.pharmacy import db; print('OK' if db.engine.connect() else 'FAIL')" 2>&1)
if [ "$DB_CHECK" != "OK" ]; then
    echo "Database connection failed!"
    # Add notification command here (e.g., email, SMS)
fi
EOF

chmod +x /var/www/pharmacy-system/health-check.sh
```

Add the health check to cron:

```bash
echo "*/5 * * * * pharmacy-app /var/www/pharmacy-system/health-check.sh" | sudo tee -a /etc/crontab
```

## Backup and Recovery

### 1. Database Backups

The database backup script is already set up in the previous section. To manually trigger a backup:

```bash
sudo /etc/cron.daily/backup-pharmacy-db.sh
```

### 2. Application Backups

Create a script to back up the application files:

```bash
cat > /var/www/pharmacy-system/backup-app.sh << EOF
#!/bin/bash
# Application backup script

BACKUP_DIR="/var/backups/pharmacy-app"
DATE=$(date +%Y-%m-%d_%H-%M-%S)
FILENAME="pharmacy-app_${DATE}.tar.gz"

mkdir -p $BACKUP_DIR
tar -czf $BACKUP_DIR/$FILENAME -C /var/www/pharmacy-system .
find $BACKUP_DIR -name "pharmacy-app_*.tar.gz" -type f -mtime +7 -delete
EOF

chmod +x /var/www/pharmacy-system/backup-app.sh
```

Add the application backup to cron:

```bash
echo "0 1 * * * pharmacy-app /var/www/pharmacy-system/backup-app.sh" | sudo tee -a /etc/crontab
```

### 3. Recovery Procedures

#### Database Recovery

To restore a database backup:

```bash
gunzip -c /var/backups/pharmacy-db/pharmacy_db_YYYY-MM-DD.sql.gz | sudo -u postgres psql pharmacy_db
```

#### Application Recovery

To restore an application backup:

```bash
tar -xzf /var/backups/pharmacy-app/pharmacy-app_YYYY-MM-DD_HH-MM-SS.tar.gz -C /var/www/pharmacy-system
```

## Troubleshooting

### 1. Backend Issues

#### Check Service Status

```bash
sudo systemctl status pharmacy-backend
```

#### View Backend Logs

```bash
sudo journalctl -u pharmacy-backend
```

#### Restart Backend Service

```bash
sudo systemctl restart pharmacy-backend
```

### 2. Frontend Issues

#### Check Nginx Status

```bash
sudo systemctl status nginx
```

#### View Nginx Logs

```bash
sudo tail -f /var/log/nginx/pharmacy-frontend-error.log
```

#### Restart Nginx

```bash
sudo systemctl restart nginx
```

### 3. Database Issues

#### Check PostgreSQL Status

```bash
sudo systemctl status postgresql
```

#### View PostgreSQL Logs

```bash
sudo tail -f /var/log/postgresql/postgresql-*.log
```

#### Restart PostgreSQL

```bash
sudo systemctl restart postgresql
```

## Updating the System

### 1. Backend Updates

To update the backend:

```bash
cd /var/www/pharmacy-system/pharmacy-backend
git pull
source venv/bin/activate
pip install -r requirements.txt
sudo systemctl restart pharmacy-backend
```

### 2. Frontend Updates

To update the frontend, build on your development machine, then:

```bash
scp -r build/* pharmacy-app@your-server:/var/www/pharmacy-system/frontend/
```

### 3. Database Schema Updates

If there are database schema changes:

```bash
cd /var/www/pharmacy-system/pharmacy-backend
source venv/bin/activate
flask db upgrade  # If using Flask-Migrate
```

## References

1. [Flask Documentation](https://flask.palletsprojects.com/)
2. [React Documentation](https://reactjs.org/docs/getting-started.html)
3. [Nginx Documentation](https://nginx.org/en/docs/)
4. [PostgreSQL Documentation](https://www.postgresql.org/docs/)
5. [Let's Encrypt Documentation](https://letsencrypt.org/docs/)
6. [Ubuntu Server Guide](https://ubuntu.com/server/docs)
7. [Gunicorn Documentation](https://docs.gunicorn.org/en/stable/)
8. [Systemd Documentation](https://www.freedesktop.org/software/systemd/man/)

