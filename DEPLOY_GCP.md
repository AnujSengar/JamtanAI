# Deploy to Google Cloud Run (Recommended)

## Prerequisites
- Google Cloud account
- `gcloud` CLI installed
- Project created on Google Cloud Console

## Step 1: Install gcloud CLI

```bash
# macOS with Homebrew
brew install google-cloud-sdk
gcloud init

# Linux/Windows - Download from:
# https://cloud.google.com/sdk/docs/install
```

## Step 2: Authenticate

```bash
gcloud auth login
gcloud config set project YOUR_PROJECT_ID
```

## Step 3: Build and Deploy

```bash
# Set variables
export PROJECT_ID=$(gcloud config get-value project)
export IMAGE_NAME=jamtanai
export REGION=us-central1

# Build and push to Container Registry
gcloud builds submit \
  --tag gcr.io/$PROJECT_ID/$IMAGE_NAME:latest \
  --substitutions=_REGION=$REGION

# Deploy to Cloud Run
gcloud run deploy $IMAGE_NAME \
  --image gcr.io/$PROJECT_ID/$IMAGE_NAME:latest \
  --platform managed \
  --region $REGION \
  --port 8000 \
  --memory 512Mi \
  --cpu 1 \
  --timeout 3600 \
  --allow-unauthenticated \
  --set-env-vars CORS_ORIGINS="['https://YOUR_CLOUD_RUN_URL']"
```

## Step 4: Get Your URL

```bash
gcloud run services describe jamtanai --region $REGION --format='value(status.url)'
```

## Environment Variables

Update the deployment with environment variables:

```bash
gcloud run deploy jamtanai \
  --update-env-vars \
  DATABASE_URL="sqlite:////workspace/jamtanai.db",\
  MAX_SEARCH_RADIUS_KM="50.0"
```

## Monitoring

```bash
# View logs
gcloud logging read "resource.service.name=jamtanai" --limit 50

# Or use Cloud Console
# https://console.cloud.google.com/run
```

## Cost Estimation
- **Free tier:** 2M requests/month
- **Beyond free tier:** $0.24 per 1M requests
- **Data storage:** Minimal (SQLite in container)

**Typical cost:** $0-5/month for low traffic

## Cleanup

```bash
gcloud run services delete jamtanai --region $REGION
```
