# Deploy to Railway.app (Easiest & Recommended)

## Why Railway?
- **Easiest setup** - connects to GitHub, auto-deploys
- **Generous free tier** - $5/month credits
- **Built-in PostgreSQL** - upgrade from SQLite easily
- **No DevOps needed** - point and click
- **Fast deploys** - triggered by Git push

## Prerequisites
- GitHub account with your code pushed
- Railway.app account

## Step-by-Step

### Step 1: Sign Up on Railway.app
- Go to https://railway.app
- Sign up with GitHub
- Authorize GitHub

### Step 2: Create New Project
- Click "New Project"
- Select "Deploy from GitHub repo"
- Find and select `jamtanai` repository
- Click "Deploy"

### Step 3: Configure Environment
Railway auto-detects Python + Node.js

1. Go to **Variables** tab
2. Add these variables:
```
DATABASE_URL=sqlite:////tmp/jamtanai.db
CORS_ORIGINS=["https://your-railway-domain.railway.app"]
EXCEL_PATH=/app/Data/JamtanaiDataSheet.xlsx
```

### Step 4: Add PostgreSQL (Optional but Recommended)
For production, upgrade from SQLite to PostgreSQL:

1. Click **+ Create**
2. Select **PostgreSQL**
3. Railway automatically sets `DATABASE_URL`
4. Deploy

### Step 5: Monitor Deployment
- Watch the build logs in real-time
- Once deployed, you get a public URL
- Every Git push triggers auto-deploy

## Custom Domain (Optional)

```
1. Settings → Domains
2. Add custom domain
3. Update DNS records to Railway's nameservers
4. Wait 15-30 minutes for DNS propagation
```

## Auto-Redeploy on Git Push

Already enabled! Just push to GitHub:

```bash
git push origin main  # Triggers automatic redeploy
```

## Useful Commands

```bash
# View logs in Railway Dashboard
# Settings → Logs tab

# Redeploy manually
# Settings → Redeploy button

# View deployed URL
# In Railway dashboard, click Deployments tab
```

## Environment Variables Reference

```env
# Required
DATABASE_URL=postgresql://user:pass@host/db

# Optional
CORS_ORIGINS=["https://yourdomain.com"]
MAX_SEARCH_RADIUS_KM=50.0
```

## Cost
- **Free tier:** $5/month credit (usually enough)
- **PostgreSQL:** Included in free tier
- **Beyond free:** Pay-as-you-go ($0.50/vCPU/day, $0.10/GB/day)

**Typical cost:** $0-5/month

## Troubleshooting

**Deployment fails?**
- Check build logs in Railway dashboard
- Ensure `Procfile` exists (Railway auto-detects for Python/Node)
- Check environment variables are set correctly

**502 Bad Gateway?**
- Check Railway logs
- Verify CORS_ORIGINS includes your domain
- Restart deployment

## Next Steps
- Monitor app health: Railway dashboard → Health tab
- Set up alerts: Settings → Alerts
- Enable GitHub PR previews: Settings → GitHub Integration
