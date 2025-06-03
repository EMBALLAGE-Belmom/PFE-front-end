# Hosting Next.js and Django with Django REST Framework on Hostinger VPS

As an experienced developer familiar with hosting Next.js and Django applications, here's a comprehensive guide for deploying your stack on Hostinger's VPS service.

## Prerequisites

1. A Hostinger VPS (I recommend at least their Premium VPS plan for better resources)
2. Domain name configured to point to your VPS
3. SSH access to your VPS
4. Basic familiarity with Linux command line

## Step 1: Initial Server Setup

### Connect to your VPS
```bash
ssh root@your-server-ip
```

### Create a new user (recommended instead of using root)
```bash
adduser deploy
usermod -aG sudo deploy
```

### Update system packages
```bash
sudo apt update && sudo apt upgrade -y
```

### Install essential packages
```bash
sudo apt install -y git curl wget ufw build-essential libssl-dev zlib1g-dev libbz2-dev libreadline-dev libsqlite3-dev llvm libncurses5-dev libncursesw5-dev xz-utils tk-dev libffi-dev liblzma-dev python3-openssl
```

## Step 2: Install and Configure Database

### For PostgreSQL (recommended for Django):
```bash
sudo apt install -y postgresql postgresql-contrib
sudo -u postgres psql
```

Inside PostgreSQL:
```sql
CREATE DATABASE yourdbname;
CREATE USER youruser WITH PASSWORD 'yourpassword';
ALTER ROLE youruser SET client_encoding TO 'utf8';
ALTER ROLE youruser SET default_transaction_isolation TO 'read committed';
ALTER ROLE youruser SET timezone TO 'UTC';
GRANT ALL PRIVILEGES ON DATABASE yourdbname TO youruser;
\q
```

## Step 3: Install Python and Node.js

### Install Python using pyenv (recommended for proper version management):
```bash
curl https://pyenv.run | bash
```

Add to ~/.bashrc:
```bash
echo 'export PATH="$HOME/.pyenv/bin:$PATH"' >> ~/.bashrc
echo 'eval "$(pyenv init --path)"' >> ~/.bashrc
echo 'eval "$(pyenv virtualenv-init -)"' >> ~/.bashrc
source ~/.bashrc
```

Install Python:
```bash
pyenv install 3.10.6  # or your preferred version
pyenv global 3.10.6
```

### Install Node.js using nvm:
```bash
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.3/install.sh | bash
source ~/.bashrc
nvm install 18  # or your preferred LTS version
nvm use 18
```

## Step 4: Install and Configure Nginx

```bash
sudo apt install -y nginx
sudo systemctl start nginx
sudo systemctl enable nginx
```

### Configure firewall
```bash
sudo ufw allow 'Nginx Full'
sudo ufw allow 'OpenSSH'
sudo ufw enable
```

## Step 5: Deploy Django Application

### Create project directory
```bash
mkdir -p /var/www/yourproject/backend
cd /var/www/yourproject/backend
```

### Clone your Django project or set up new one
```bash
git clone your-repo-url .
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

### Configure Django settings
Edit your settings.py:
```python
DEBUG = False
ALLOWED_HOSTS = ['yourdomain.com', 'www.yourdomain.com', 'server-ip']
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.postgresql',
        'NAME': 'yourdbname',
        'USER': 'youruser',
        'PASSWORD': 'yourpassword',
        'HOST': 'localhost',
        'PORT': '',
    }
}
```

### Run migrations and collect static files
```bash
python manage.py migrate
python manage.py collectstatic
```

### Create Gunicorn service
Create `/etc/systemd/system/gunicorn.service`:
```ini
[Unit]
Description=gunicorn daemon
After=network.target

[Service]
User=deploy
Group=www-data
WorkingDirectory=/var/www/yourproject/backend
ExecStart=/var/www/yourproject/backend/venv/bin/gunicorn --access-logfile - --workers 3 --bind unix:/var/www/yourproject/backend/yourproject.sock yourproject.wsgi:application

[Install]
WantedBy=multi-user.target
```

Start Gunicorn:
```bash
sudo systemctl start gunicorn
sudo systemctl enable gunicorn
```

## Step 6: Deploy Next.js Application

### Create frontend directory
```bash
mkdir -p /var/www/yourproject/frontend
cd /var/www/yourproject/frontend
```

### Clone your Next.js project or set up new one
```bash
git clone your-repo-url .
npm install
npm run build
```

### Create PM2 service (for process management)
```bash
npm install -g pm2
pm2 start "npm run start" --name yourproject-frontend
pm2 save
pm2 startup
```

## Step 7: Configure Nginx

Create `/etc/nginx/sites-available/yourproject`:
```nginx
upstream django {
    server unix:/var/www/yourproject/backend/yourproject.sock;
}

server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;

    location /api/ {
        proxy_set_header Host $http_host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_pass http://django;
    }

    location /admin/ {
        proxy_set_header Host $http_host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_pass http://django;
    }

    location / {
        proxy_pass http://localhost:3000;  # Next.js default port
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    location /static/ {
        alias /var/www/yourproject/backend/static/;
    }

    location /media/ {
        alias /var/www/yourproject/backend/media/;
    }
}
```

Enable the site:
```bash
sudo ln -s /etc/nginx/sites-available/yourproject /etc/nginx/sites-enabled
sudo nginx -t
sudo systemctl restart nginx
```

## Step 8: SSL Certificate with Let's Encrypt

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
```

## Step 9: Final Checks

1. Verify Django is running:
```bash
sudo systemctl status gunicorn
```

2. Verify Next.js is running:
```bash
pm2 status
```

3. Verify Nginx is running:
```bash
sudo systemctl status nginx
```

## Additional Recommendations

1. **Backups**: Set up regular backups of your database and important files
2. **Monitoring**: Configure monitoring with tools like Netdata or UptimeRobot
3. **Logging**: Set up proper log rotation for Nginx, Gunicorn, and your applications
4. **Security**: Regularly update your server packages and dependencies
5. **Caching**: Consider implementing Redis for caching in Django
6. **CI/CD**: Set up GitHub Actions or similar for automated deployments

## Troubleshooting Tips

1. Check Nginx error logs: `/var/log/nginx/error.log`
2. Check Gunicorn logs: `journalctl -u gunicorn`
3. Check Next.js logs: `pm2 logs yourproject-frontend`
4. Verify ports are open: `sudo netstat -tulnp`

This setup provides a robust foundation for your Next.js frontend with Django backend API. Adjust the configuration according to your specific project requirements.