"""
Gunicorn configuration file for Pharmacy Management System backend.
"""

# Server socket
bind = "0.0.0.0:5000"  # Bind to all interfaces on port 5000

# Worker processes
workers = 4  # Recommended: 2-4 x number of CPU cores
worker_class = 'sync'
worker_connections = 1000
timeout = 120  # Seconds
keepalive = 2  # Seconds

# Server mechanics
daemon = False  # Don't daemonize in production (let systemd manage)
pidfile = None
umask = 0
user = None
group = None
tmp_upload_dir = None

# Logging
errorlog = '-'  # stderr
loglevel = 'info'
accesslog = '-'  # stdout
access_log_format = '%({X-Real-IP}i)s %(l)s %(u)s %(t)s "%(r)s" %(s)s %(b)s "%(f)s" "%(a)s"'

# Process naming
proc_name = 'pharmacy-backend'

# Server hooks
def on_starting(server):
    pass

def on_exit(server):
    pass

