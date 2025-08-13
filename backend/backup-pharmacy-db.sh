#!/bin/bash
# Pharmacy Management System Database Backup Script
# This script should be run daily via cron

# Configuration
BACKUP_DIR="/var/backups/pharmacy-db"
DB_NAME="pharmacy_db"
DB_USER="pharmacy_user"
RETENTION_DAYS=7

# Create backup directory if it doesn't exist
mkdir -p $BACKUP_DIR

# Set permissions
chmod 750 $BACKUP_DIR

# Generate timestamp
DATE=$(date +%Y-%m-%d_%H-%M-%S)
FILENAME="${DB_NAME}_${DATE}.sql"

# Create backup
echo "Creating backup of ${DB_NAME} database..."
PGPASSWORD="$DB_PASSWORD" pg_dump -h localhost -U $DB_USER $DB_NAME > $BACKUP_DIR/$FILENAME

# Compress backup
echo "Compressing backup..."
gzip $BACKUP_DIR/$FILENAME

# Set permissions on backup file
chmod 640 $BACKUP_DIR/$FILENAME.gz

# Delete old backups
echo "Cleaning up old backups..."
find $BACKUP_DIR -name "${DB_NAME}_*.sql.gz" -type f -mtime +$RETENTION_DAYS -delete

# Log completion
echo "Backup completed: ${FILENAME}.gz"
echo "Backup size: $(du -h $BACKUP_DIR/$FILENAME.gz | cut -f1)"

# Optional: Copy to remote location
# rsync -avz $BACKUP_DIR/$FILENAME.gz user@remote-server:/path/to/backup/

exit 0

