# 🚀 JamTanai - Deployment Quick Start

Choose your deployment method based on your needs and experience level.

---

## 🎯 Quickest Deploy (3 minutes)

### Railway.app
```bash
1. Push code to GitHub
2. Connect GitHub to Railway.app
3. Click "Deploy" → Done!
```
- **Cost:** $0-5/month
- **Effort:** Minimal
- **Best for:** Beginners, rapid prototyping

👉 [Full Guide: DEPLOY_RAILWAY.md](DEPLOY_RAILWAY.md)

---

## 🏆 Best Overall (5 minutes + learning)

### Google Cloud Run
```bash
gcloud run deploy jamtanai --source .
```
- **Cost:** $0-5/month (free tier generous)
- **Effort:** Low (requires gcloud CLI)
- **Best for:** Scalability, enterprise

👉 [Full Guide: DEPLOY_GCP.md](DEPLOY_GCP.md)

---

## 💪 Most Control (15 minutes)

### DigitalOcean Droplet + Docker
```bash
1. Create $5 Droplet (Ubuntu 22.04)
2. SSH and install Docker
3. Clone repo and run: docker-compose up -d
```
- **Cost:** $5-12/month
- **Effort:** Medium
- **Best for:** Learning, full control

👉 [Full Guide: DEPLOY_DIGITALOCEAN.md](DEPLOY_DIGITALOCEAN.md)

---

## 📊 Platform Comparison

| Feature | Railway | Google Cloud Run | DigitalOcean |
|---------|---------|------------------|--------------|
| Setup Time | 3 min | 10 min | 15 min |
| Cost/Month | $0-5 | $0-5 | $5-12 |
| Free Tier | $5 credit | $2.5M requests | None |
| Database | PostgreSQL included | Cloud SQL | Manual/RDS |
| Auto-Deploy | ✅ Yes | ✅ Yes | ❌ Manual |
| Learning Curve | Very Easy | Easy | Medium |
| Best For | Beginners | Scalability | Full Control |

---

## 🔧 System Requirements

### For All Deployments
- **Python 3.10+**
- **Node.js 18+** (only for building frontend)
- **2GB RAM** minimum
- **500MB disk** space
- **Docker** (recommended, not required for App Platform)

### Dependencies Included
```
Backend: FastAPI, SQLAlchemy, pandas, rapidfuzz, uvicorn
Frontend: React, Vite, TailwindCSS, React Query
```

---

## 📋 Essential Environment Variables

```env
# Database (auto-configured on cloud platforms)
DATABASE_URL=sqlite:////data/jamtanai.db

# Frontend origin(s) - CRITICAL to update!
CORS_ORIGINS=["https://yourdomain.com"]

# Optional
MAX_SEARCH_RADIUS_KM=50.0
EXCEL_PATH=/app/Data/JamtanaiDataSheet.xlsx
```

⚠️ **Critical:** Update `CORS_ORIGINS` to include your domain!

---

## 🐳 Local Docker Testing

Before deploying to cloud, test locally:

```bash
# Build image
docker build -t jamtanai:latest .

# Run with compose
docker-compose up -d

# Test
open http://localhost:8000

# View logs
docker-compose logs -f app
```

---

## 🎬 Step-by-Step for Each Platform

### Option 1: Railway.app (Easiest)
```
1. Visit railway.app
2. Sign up with GitHub
3. Click "New Project" → "Deploy from GitHub"
4. Select your jamtanai repo
5. Add environment variables
6. Click "Deploy"
7. Wait ~3 minutes
8. Done! Your app is live
```

### Option 2: Google Cloud Run (Most Scalable)
```
1. Create Google Cloud project
2. Install gcloud CLI: gcloud init
3. Run: gcloud run deploy jamtanai --source .
4. Choose region (us-central1 recommended)
5. Get public URL
6. Update CORS_ORIGINS
7. Done!
```

### Option 3: DigitalOcean Droplet (Full Control)
```
1. Create Droplet ($5/month, Ubuntu 22.04)
2. SSH: ssh root@your_ip
3. Install Docker: curl -fsSL https://get.docker.com | sh
4. Clone repo: git clone <your-repo>
5. Configure .env
6. Run: docker-compose up -d
7. Access via IP address
8. (Optional) Add domain & SSL
```

---

## 📚 Advanced Deployments

### PostgreSQL for Production
Instead of SQLite, use PostgreSQL:
- **Cloud Platforms:** Included in Railway, available in GCP/DO
- **Connection String:** `postgresql://user:pass@host:5432/db`

### Custom Domain + HTTPS
- **Railway/GCP:** Point DNS to platform, auto SSL
- **DigitalOcean:** Update DNS records, use Let's Encrypt

### Continuous Deployment
- **Auto-deploys on Git push:**
  - Railway: ✅ Automatic
  - Google Cloud Run: ✅ Optional (setup GitHub integration)
  - DigitalOcean: ❌ Manual or cron job

### Monitoring & Alerts
- **Health Check URL:** `GET /api/health`
- **Tools:** 
  - UptimeRobot (free, sends alerts)
  - Cloud provider's native monitoring
  - Sentry for error tracking

---

## 💰 Cost Breakdown

### Option 1: Railway (Cheapest)
- App Platform: $0-5/month
- PostgreSQL: Included
- **Total: $0-5/month** ← Recommended for startups

### Option 2: Google Cloud Run (Scalable)
- First 2M requests free/month
- Beyond: $0.24 per 1M requests
- **Total: $0-5/month** (for typical usage)

### Option 3: DigitalOcean
- Droplet: $5-12/month
- PostgreSQL: $15-50/month (optional)
- **Total: $5-12/month** (basic), $20-60/month (with DB)

---

## ✅ Pre-Deployment Checklist

- [ ] Code pushed to GitHub (for auto-deploy options)
- [ ] `.env.production.example` reviewed
- [ ] Database data imported (already done locally)
- [ ] Frontend built successfully: `npm run build`
- [ ] Backend tests passing
- [ ] CORS_ORIGINS updated for your domain
- [ ] SSL/HTTPS configured (for production)
- [ ] Health check endpoint tested: `/api/health`
- [ ] Backup strategy planned
- [ ] Monitoring/alerts configured

---

## 🚨 Troubleshooting

### App won't start
```bash
# Check logs
docker-compose logs app

# Verify environment variables
docker-compose config

# Restart
docker-compose restart app
```

### 502 Bad Gateway
- Check backend is running
- Verify CORS_ORIGINS includes your domain
- Check database connection

### Database errors
- Verify DATABASE_URL is set correctly
- Check if database file permissions are correct
- For PostgreSQL, verify connection string

### Frontend blank page
- Clear browser cache
- Check browser console for errors
- Verify static files are built and copied

---

## 📞 Support & Resources

- **General Deployment Help:** See `DEPLOYMENT.md`
- **Railway Questions:** https://railway.app/docs
- **Google Cloud Questions:** https://cloud.google.com/docs
- **DigitalOcean Questions:** https://docs.digitalocean.com
- **Docker Questions:** https://docs.docker.com

---

## 🎓 Learning Paths

### Beginner Path
1. **Deploy with Railway** (learn basics)
2. **Add custom domain** (learn DNS)
3. **Upgrade to PostgreSQL** (learn databases)

### Developer Path
1. **Deploy with Docker locally** (learn containers)
2. **Deploy to DigitalOcean** (learn infrastructure)
3. **Setup CI/CD pipeline** (learn automation)

### Enterprise Path
1. **Deploy to Kubernetes** (learn orchestration)
2. **Setup monitoring/logging** (learn observability)
3. **Setup disaster recovery** (learn redundancy)

---

## ✨ Next Steps

1. **Choose a platform** (Railway for easiest, Docker for most control)
2. **Follow the specific guide** (DEPLOY_RAILWAY.md, DEPLOY_GCP.md, or DEPLOY_DIGITALOCEAN.md)
3. **Test your deployment** (health check, search functionality)
4. **Monitor your app** (set up alerts, watch logs)
5. **Update your team** (share the public URL)

---

**Questions?** Check the specific deployment guide for your chosen platform! 🚀
