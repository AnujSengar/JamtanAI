# Deploy to DigitalOcean (Reliable & Affordable)

## Options
1. **App Platform** (Easiest - $5-12/month)
2. **Droplet + Docker** (Most control - $5-12/month)
3. **Kubernetes** (Scale-ready)

---

## Option 1: DigitalOcean App Platform (Easiest)

### Prerequisites
- DigitalOcean account
- Code pushed to GitHub

### Steps

1. **Login to DigitalOcean Dashboard**
   - https://cloud.digitalocean.com

2. **Create New App**
   - Click "Create" → "Apps"
   - Select "GitHub" and authorize
   - Choose `jamtanai` repository

3. **Configure App**
   - DigitalOcean auto-detects Python + Node.js
   - Configure resources:
     - Memory: 512MB
     - CPU: 1 shared CPU
   - Set environment variables:

```
DATABASE_URL=sqlite:////mnt/jamtanai/jamtanai.db
CORS_ORIGINS=["https://YOUR_APP_NAME.ondigitalocean.app"]
```

4. **Deploy**
   - Click "Deploy"
   - Wait 3-5 minutes
   - Get your public URL

### Auto-Redeploy
Automatically redeploys on GitHub push

### Upgrade to PostgreSQL
For production:

1. Add component → Database
2. PostgreSQL 14
3. PostgreSQL URL automatically added as `DATABASE_URL`

### Cost
- App Platform: $5-12/month
- PostgreSQL: $15-50/month (optional)

---

## Option 2: DigitalOcean Droplet + Docker (More Control)

### Step 1: Create Droplet
1. Click "Create" → "Droplets"
2. Choose:
   - **Image:** Ubuntu 22.04 LTS
   - **Size:** $5/month (1GB RAM, 1 vCPU)
   - **Region:** Closest to you
   - **Authentication:** SSH key

3. Click "Create Droplet"

### Step 2: SSH into Droplet

```bash
ssh root@YOUR_DROPLET_IP
```

### Step 3: Install Docker

```bash
# Download and run Docker installer
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Add user to docker group
sudo usermod -aG docker root

# Verify installation
docker --version
docker-compose --version
```

### Step 4: Clone and Deploy

```bash
# Clone repository
git clone https://github.com/YOUR_USERNAME/jamtanai.git
cd jamtanai

# Create .env file
cat > .env << EOF
DATABASE_URL=sqlite:////data/jamtanai.db
CORS_ORIGINS=["https://YOUR_DROPLET_IP"]
EOF

# Deploy with Docker Compose
docker-compose up -d

# Check status
docker-compose ps

# View logs
docker-compose logs -f app
```

### Step 5: Setup Domain (Optional)

```bash
# Update docker-compose.yml CORS_ORIGINS
# Then restart:
docker-compose restart app
```

### Step 6: Enable HTTPS with Let's Encrypt

```bash
# Install Certbot
sudo apt-get update
sudo apt-get install certbot python3-certbot-nginx -y

# Get certificate
sudo certbot certonly --standalone -d yourdomain.com

# Update nginx.conf with certificate paths
# Restart nginx in docker-compose

# Auto-renew (runs daily)
sudo certbot renew --dry-run
```

### Useful Commands

```bash
# View logs
docker-compose logs -f app

# Restart application
docker-compose restart app

# Stop application
docker-compose down

# Update code and redeploy
git pull
docker-compose build
docker-compose up -d

# Check disk usage
df -h

# Monitor system resources
top
```

### Setup Auto-Update (Optional)

```bash
# SSH into droplet

# Create update script
cat > /root/update-jamtanai.sh << 'EOF'
#!/bin/bash
cd /root/jamtanai
git pull origin main
docker-compose build
docker-compose up -d
EOF

chmod +x /root/update-jamtanai.sh

# Add to crontab (daily at 2 AM)
crontab -e

# Add this line:
0 2 * * * /root/update-jamtanai.sh >> /var/log/jamtanai-update.log 2>&1
```

### Cost
- Droplet: $5-12/month
- Domain: ~$3/month
- **Total: $8-15/month**

---

## Option 3: DigitalOcean Managed Database

For production with high traffic:

1. Create PostgreSQL database
2. Configure in docker-compose.yml
3. Scale app independently

```yaml
# In docker-compose.yml
environment:
  - DATABASE_URL=postgresql://user:password@host:5432/jamtanai
```

### Setup Steps

1. **Create Managed Database**
   - Click "Create" → "Databases"
   - Choose PostgreSQL 14
   - Size: $15-50/month

2. **Get Connection String**
   - Copy from database dashboard
   - Use as DATABASE_URL

3. **Update Environment**
   ```bash
   docker-compose down
   
   # Update .env with new DATABASE_URL
   # Then restart
   docker-compose up -d
   ```

---

## Monitoring & Maintenance

### Enable Monitoring
```bash
# Check app health
curl http://YOUR_IP:8000/api/health

# Setup monitoring with UptimeRobot (free)
# https://uptimerobot.com
# Monitor: http://YOUR_DOMAIN/api/health
```

### Backup Database
```bash
# Backup SQLite database
docker-compose exec app cp /data/jamtanai.db /backup/jamtanai-$(date +%Y%m%d).db

# For PostgreSQL - use DigitalOcean automated backups
```

### Enable Firewall
```bash
# SSH into droplet
sudo ufw allow 22/tcp   # SSH
sudo ufw allow 80/tcp   # HTTP
sudo ufw allow 443/tcp  # HTTPS
sudo ufw enable
```

---

## Deployment Summary

| Aspect | App Platform | Droplet |
|--------|-------------|---------|
| Ease | ⭐⭐⭐⭐⭐ | ⭐⭐⭐ |
| Cost | $5-12 | $5-12 |
| Control | Medium | High |
| Scaling | Easy | Manual |
| Time to Deploy | 5 min | 15 min |

**Recommendation:** Start with App Platform, move to Droplet + Docker if you need more control.

---

## Troubleshooting

**502 Bad Gateway?**
```bash
docker-compose logs app
docker-compose restart app
```

**Out of disk space?**
```bash
df -h
docker system prune -a
```

**Database connection error?**
```bash
# Check DATABASE_URL
docker-compose config | grep DATABASE_URL
```

**Port already in use?**
```bash
# Change port in docker-compose.yml
# or kill existing process
sudo lsof -i :8000
```
