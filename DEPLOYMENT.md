# JamTanai - Deployment Guide

## Quick Start (Local Docker)

```bash
# Build and run
docker-compose up -d

# Access at http://localhost:8000
```

---

## Deployment Options & Requirements

### **1. Docker Container Deployment (BEST FOR PRODUCTION)**

**Supported Platforms:**
- Any cloud provider with Docker support
- Local VMs with Docker
- Kubernetes clusters
- AWS ECS, Google Cloud Run, Azure Container Instances

**Requirements:**
- Docker & Docker Compose installed
- 2GB RAM minimum
- 500MB disk for database + data

**Setup Instructions:**

```bash
# Clone repository
git clone <repo> jamtanai
cd jamtanai

# Build Docker image
docker build -t jamtanai:latest .

# Run with Docker Compose
docker-compose up -d

# View logs
docker-compose logs -f app
```

**Ports:**
- API Backend: 8000
- Frontend: Served on 8000/static
- Nginx Reverse Proxy: 80/443

---

### **2. Cloud Platform Deployments**

#### **A. Heroku (Easiest)**
**Pros:** No DevOps knowledge needed, free tier available  
**Cons:** Limited free tier, can be expensive

```bash
# Install Heroku CLI
# Login
heroku login

# Create app
heroku create jamtanai-app

# Deploy with Docker
heroku container:push web
heroku container:release web

# View logs
heroku logs --tail
```

Requirements in `Procfile`:
```
web: uvicorn app.main:app --host 0.0.0.0 --port $PORT
```

#### **B. Railway.app (Recommended - Fast Setup)**
**Pros:** Auto-deploys from GitHub, generous free tier, PostgreSQL included  
**Cons:** Relatively new platform

1. Push code to GitHub
2. Connect GitHub to Railway.app
3. Railway auto-detects Python + Node.js
4. Set environment variables
5. Deploy!

#### **C. Render.com**
**Pros:** Free tier, simple deployment, PostgreSQL included  
**Process:**
1. Push code to GitHub
2. Connect to Render.com
3. Deploy from Git

#### **D. AWS Deployment Options**

**Option D1: EC2 + Docker**
```bash
# SSH into EC2
ssh -i key.pem ec2-user@your-instance

# Install Docker
sudo yum install docker -y
sudo systemctl start docker

# Clone and run
git clone <repo>
cd jamtanai
docker-compose up -d
```

**Option D2: ECS (Elastic Container Service)**
- Push image to ECR (Elastic Container Registry)
- Create ECS task definition
- Deploy as service

**Option D3: Lambda + API Gateway (Backend Only)**
- Limited by 15-minute timeout
- Not recommended due to SQLite limitations

#### **E. Google Cloud**

**Cloud Run (Recommended for Google)**
```bash
# Authenticate
gcloud auth login

# Build and push to Container Registry
gcloud builds submit --tag gcr.io/PROJECT_ID/jamtanai

# Deploy
gcloud run deploy jamtanai \
  --image gcr.io/PROJECT_ID/jamtanai \
  --platform managed \
  --region us-central1 \
  --port 8000
```

#### **F. DigitalOcean**

**Option F1: App Platform (Easiest)**
1. Connect GitHub repository
2. DigitalOcean auto-detects Python + Node.js
3. Deploy

**Option F2: Droplet (VPS)**
```bash
# Connect to Droplet
ssh root@your-droplet-ip

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Clone and deploy
git clone <repo>
cd jamtanai
docker-compose up -d
```

---

## Requirements for Any Deployment

### **Backend Requirements:**
```
Python 3.10+
SQLAlchemy 2.0+
FastAPI 0.115+
pandas 2.2+
rapidfuzz 3.10+
Uvicorn 0.32+
```

### **Frontend Requirements:**
```
Node.js 18+
npm 9+
```

### **System Resources:**
- **Minimum:** 512MB RAM, 1 vCPU
- **Recommended:** 2GB RAM, 2 vCPU
- **Disk:** 500MB+ (data + database)

### **Database Options:**
1. **SQLite** (Current, development/small scale)
   - File-based, no setup needed
   - Suitable for <100,000 records

2. **PostgreSQL** (Production recommended)
   - Better performance
   - Supports concurrent users
   - Cloud options: AWS RDS, Azure Database, Google Cloud SQL

### **Environment Variables Needed:**
```
DATABASE_URL
CORS_ORIGINS
EXCEL_PATH
MAX_SEARCH_RADIUS_KM
LOG_LEVEL
```

---

## Production Checklist

- [ ] Update CORS origins in `.env.production`
- [ ] Set up HTTPS/SSL certificate (Let's Encrypt free option)
- [ ] Configure database (SQLite for small, PostgreSQL for production)
- [ ] Set up monitoring/logging (cloud provider dashboard)
- [ ] Configure backup strategy for database
- [ ] Set up automatic restarts (Docker restart policy)
- [ ] Enable health checks (`/api/health` endpoint)
- [ ] Configure rate limiting on `/api/drugs/search`
- [ ] Set up CI/CD pipeline (GitHub Actions recommended)

---

## Cost Comparison

| Platform | Free Tier | Monthly Cost |
|----------|-----------|-------------|
| Heroku | Limited (30min sleep) | $7-25 |
| Railway | $5/month credits | Pay-as-you-go |
| Render | 0.5GB RAM | $7+ |
| DigitalOcean App | No | $5-12 |
| DigitalOcean Droplet | No | $5-12 |
| AWS EC2 | 12 months free tier | $5-20 |
| Google Cloud Run | Free usage included | $0.24/1M requests |

---

## Sample Commands by Platform

### **Docker (Any Server)**
```bash
docker-compose up -d
docker-compose logs -f
docker-compose down
```

### **Local VM (Ubuntu/Debian)**
```bash
# Install dependencies
sudo apt-get update
sudo apt-get install python3.11 nodejs npm

# Setup backend
cd backend
python3.11 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --host 0.0.0.0 --port 8000

# Setup frontend (separate terminal)
cd frontend
npm install
npm run build
# Serve dist folder with nginx or simple-http-server
```

### **Windows Server**
```powershell
# Install Python 3.11 and Node.js

# Backend
cd backend
python -m venv venv
.\venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --host 0.0.0.0 --port 8000

# Frontend
cd frontend
npm install
npm run build
```

---

## Monitoring & Maintenance

### **Recommended Tools:**
- **Uptime Monitoring:** Uptime Robot (free)
- **Logs:** Cloud provider's native logging
- **Alerts:** Email/Slack notifications on failure
- **Backups:** Automated database backups (cloud provider)

### **Health Check URL:**
```
GET /api/health
```
Returns:
```json
{
  "status": "ok",
  "database": "connected"
}
```

---

## Recommended Stack for Production

1. **Backend:** FastAPI in Docker container
2. **Frontend:** Built static files served from backend
3. **Database:** PostgreSQL on managed cloud database
4. **Reverse Proxy:** Nginx
5. **Hosting:** DigitalOcean App Platform or Google Cloud Run
6. **Domain:** Custom domain + SSL (Let's Encrypt free)
7. **Monitoring:** Cloud provider + Uptime Robot

**Total Cost:** ~$10-15/month

---

## Quick Deploy Examples

### **Google Cloud Run (5 minutes)**
```bash
gcloud run deploy jamtanai \
  --source . \
  --region us-central1 \
  --port 8000 \
  --set-env-vars CORS_ORIGINS="['https://yourdomain.com']"
```

### **Railway.app (3 minutes)**
1. Push to GitHub
2. Connect repository on Railway
3. Click Deploy

### **DigitalOcean Droplet**
```bash
# SSH into droplet
ssh root@your-ip

# Install Docker
curl -fsSL https://get.docker.com | sh

# Deploy
git clone <your-repo>
cd jamtanai
docker-compose up -d
```

---

## Security Best Practices

1. **HTTPS Only:** Use SSL certificate (Let's Encrypt free)
2. **Environment Variables:** Never commit secrets to git
3. **Rate Limiting:** Implement on API endpoints
4. **Input Validation:** Already done by FastAPI/Pydantic
5. **Database:** Use PostgreSQL for production (not SQLite)
6. **Regular Backups:** Automated cloud backups
7. **Update Dependencies:** Regular security patches

---

## Troubleshooting

**502 Bad Gateway (Nginx)?**
- Check if app container is running: `docker-compose ps`
- Check logs: `docker-compose logs app`

**Database Connection Error?**
- Verify DATABASE_URL environment variable
- Check database service is running

**CORS Error?**
- Update CORS_ORIGINS in environment to include your domain

**High Memory Usage?**
- Increase container memory limits in docker-compose.yml

---

For questions or issues: Check cloud provider documentation specific to your platform.
