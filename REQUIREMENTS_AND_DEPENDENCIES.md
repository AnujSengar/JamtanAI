# JamTanai - Complete Dependencies & Requirements

## 📋 Quick Summary

**To run JamTanai anywhere, you need:**
1. **Python 3.10+** (for backend)
2. **Node.js 18+** (for frontend - only needed for building)
3. **Docker** (recommended for cloud/VM deployments)
4. **SQLite or PostgreSQL** (database)
5. **2GB RAM, 500MB disk minimum**

---

## 🐍 Backend Dependencies

### Python Version
- **Minimum:** Python 3.10
- **Recommended:** Python 3.11+
- **Check version:** `python --version`

### Python Packages (from `requirements.txt`)

```
fastapi>=0.115.0              # Web framework
uvicorn[standard]>=0.32.0     # ASGI server
sqlalchemy>=2.0.36            # ORM/database
pandas>=2.2.0                 # Data processing
openpyxl>=3.1.5               # Excel file reading
rapidfuzz>=3.10.0             # Fuzzy string matching (search)
pydantic-settings>=2.6.0      # Configuration management
python-multipart>=0.0.12      # Form data handling
```

### Installation
```bash
# Option 1: Using pip
pip install -r backend/requirements.txt

# Option 2: Using conda
conda install -c conda-forge --file backend/requirements.txt
```

---

## 📦 Frontend Dependencies

### Node.js Version
- **Minimum:** Node.js 16
- **Recommended:** Node.js 18+
- **Check version:** `node --version`

### NPM Packages (from `frontend/package.json`)

**Production Dependencies:**
```
@tailwindcss/vite@^4.3.0      # CSS framework
@tanstack/react-query@^5.100  # Data fetching & caching
react@^19.2.6                 # UI framework
react-dom@^19.2.6             # React DOM renderer
tailwindcss@^4.3.0            # CSS framework
```

**Dev Dependencies:**
```
@vitejs/plugin-react@^6.0.1   # React plugin for Vite
vite@^8.0.12                  # Build tool
typescript@~6.0.2             # TypeScript support
eslint@^10.3.0                # Code linting
```

### Installation
```bash
# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Build for production
npm run build
```

---

## 🐳 Docker & Containerization

### Docker Requirements
```
Docker Engine >= 20.10
Docker Compose >= 2.0
```

### Installation by OS

**macOS:**
```bash
brew install docker docker-compose
# Or install Docker Desktop
```

**Linux (Ubuntu/Debian):**
```bash
curl -fsSL https://get.docker.com | sh
sudo usermod -aG docker $USER
docker --version
```

**Windows:**
- Download Docker Desktop
- Enable WSL 2
- Install from installer

### What's Included in Docker
- Python environment with all packages
- Node.js build environment for frontend
- Pre-compiled binaries
- No need to install anything on host

---

## 🗄️ Database Options

### Option 1: SQLite (Development/Small Scale)
- **File-based, no setup needed**
- **Location:** `backend/jamtanai.db`
- **Connection String:** `sqlite:///./jamtanai.db`
- **Suitable for:** Development, <100,000 records
- **Pros:** Zero configuration, portable
- **Cons:** Single user only, limited scalability

### Option 2: PostgreSQL (Production Recommended)
- **Separate database server**
- **Better performance and concurrency**
- **Cloud options available**

**Installation:**
```bash
# macOS
brew install postgresql

# Linux
sudo apt-get install postgresql postgresql-contrib

# Docker
docker run --name postgres -e POSTGRES_PASSWORD=password -d postgres
```

**Connection String:**
```
postgresql://user:password@localhost:5432/jamtanai
```

**Create Database:**
```sql
CREATE DATABASE jamtanai;
```

---

## 🖥️ System Requirements by Deployment

### Minimum (Development)
- **CPU:** 1 core
- **RAM:** 512 MB
- **Disk:** 1 GB
- **Network:** Any internet connection

### Recommended (Production)
- **CPU:** 2 cores
- **RAM:** 2 GB
- **Disk:** 5-10 GB
- **Network:** Stable, 10+ Mbps

### For High Traffic (>1000 users/day)
- **CPU:** 4+ cores
- **RAM:** 4-8 GB
- **Disk:** 20+ GB
- **Database:** PostgreSQL (not SQLite)
- **Cache:** Redis (optional)

---

## 🔄 Operating System Support

### Linux (Ubuntu 20.04+)
```bash
# All dependencies available via apt
sudo apt-get update
sudo apt-get install python3.11 nodejs npm docker.io
```

### macOS (10.14+)
```bash
# Using Homebrew
brew install python@3.11 node docker
```

### Windows 10/11
- **Option 1:** WSL 2 + Ubuntu + apt packages
- **Option 2:** Docker Desktop (includes everything)
- **Option 3:** Native Python + Node.js + Docker Desktop

### Raspberry Pi / ARM Devices
- Supported with Docker (multi-arch image)
- May need to build image for ARM platform

---

## 📦 External Data Requirements

### Excel Data File
- **Location:** `Data/JamtanaiDataSheet.xlsx`
- **Format:** Excel with multiple sheets:
  - `Niamey_Pharmacies` - Pharmacy locations
  - `master_drugs` - Master drug catalog
  - `Drugs` - Extended drug list
  - `Inventory_Seed` - Pharmacy inventory
- **Size:** Typically 2-5 MB
- **Required:** Yes (for data import)

### Data Import
```bash
# Run from backend directory
python -m scripts.import_excel --file ../Data/JamtanaiDataSheet.xlsx
```

---

## 🔐 Security & Production Requirements

### HTTPS/SSL Certificate
- **For production:** Must use HTTPS
- **Free option:** Let's Encrypt
- **Tools:** Certbot, Nginx

```bash
# Using Certbot + Let's Encrypt
sudo certbot certonly --standalone -d yourdomain.com
```

### Environment Variables
Create `.env` file (never commit to Git):
```env
DATABASE_URL=your_database_url
CORS_ORIGINS=["https://yourdomain.com"]
```

### Firewall Rules
```bash
# Allow SSH
sudo ufw allow 22/tcp

# Allow HTTP
sudo ufw allow 80/tcp

# Allow HTTPS
sudo ufw allow 443/tcp

# Enable firewall
sudo ufw enable
```

---

## 📊 Storage & Bandwidth Requirements

### Database Size
- **SQLite file:** 10-50 MB (depends on data volume)
- **With backups:** 50-100 MB
- **Growing rate:** ~1 MB per 1000 inventory records

### Data Transfer
- **Frontend:** ~500 KB per page load (initial)
- **API requests:** 1-10 KB each
- **Monthly traffic:** Depends on usage

**Typical:**
- 1000 users/month: 5-10 GB bandwidth
- 10,000 users/month: 50-100 GB bandwidth

---

## ⚡ Performance Optimization

### Backend
- **Caching:** React Query (frontend caching)
- **Indexing:** Database indexes on drug name, pharmacy ID
- **Connection pooling:** SQLAlchemy configured

### Frontend
- **Code splitting:** Vite handles automatically
- **Lazy loading:** React Suspense ready
- **Caching:** HTTP cache headers

### Deployment
- **Reverse proxy:** Nginx recommended
- **Compression:** Gzip enabled
- **CDN:** Optional (for static files)

---

## 🛠️ Development Tools (Optional)

### For Local Development
```bash
# Python
pip install pytest pytest-cov black flake8

# JavaScript
npm install --save-dev prettier husky lint-staged
```

### Git Hooks (optional)
```bash
# Auto-format on commit
husky install
husky add .husky/pre-commit "npm run lint"
```

---

## 🔍 Verify Installation

### Backend Check
```bash
python -c "import fastapi; print(f'FastAPI {fastapi.__version__}')"
python -c "import sqlalchemy; print(f'SQLAlchemy {sqlalchemy.__version__}')"
```

### Frontend Check
```bash
node --version    # Should be v18+
npm --version     # Should be 9+
npm list react    # Should show React version
```

### Docker Check
```bash
docker --version
docker-compose --version
docker run hello-world
```

### Database Check
```bash
# SQLite
file backend/jamtanai.db

# PostgreSQL
psql --version
```

---

## 📝 Installation Scenarios

### Scenario 1: Local Development (Easiest)
1. `python3.11 -m venv venv`
2. `source venv/bin/activate`
3. `pip install -r backend/requirements.txt`
4. `cd frontend && npm install`
5. Run backend: `uvicorn app.main:app --reload`
6. Run frontend: `npm run dev`

### Scenario 2: Docker Development
1. `docker build -t jamtanai:dev .`
2. `docker-compose up`
3. Access at `http://localhost:8000`

### Scenario 3: Cloud Deployment (Railway)
1. Push to GitHub
2. Connect Railway.app
3. Set environment variables
4. Click Deploy → Done!

### Scenario 4: VPS Deployment (DigitalOcean)
1. Create droplet
2. Install Docker
3. Clone repo
4. `docker-compose up -d`

---

## 🚨 Common Issues

### Python Version Not Found
```bash
# Install specific version
brew install python@3.11  # macOS
sudo apt-get install python3.11  # Linux

# Use explicitly
python3.11 -m pip install -r requirements.txt
```

### Node/npm Not Found
```bash
# Install Node
brew install node  # macOS
sudo apt-get install nodejs npm  # Linux

# Verify
node --version
npm --version
```

### Docker Daemon Not Running
```bash
# Start Docker Desktop or
sudo systemctl start docker  # Linux
```

### Port Already in Use
```bash
# Find process using port 8000
lsof -i :8000

# Kill it
kill -9 <PID>
```

---

## 📚 Resource Calculation

### Minimum VPS Specs
```
$5/month tier:
- 1 vCPU
- 512 MB RAM
- 20 GB SSD
```

### Recommended VPS Specs
```
$10-15/month tier:
- 2 vCPU
- 2 GB RAM
- 50 GB SSD
```

### High Traffic VPS
```
$40-60/month tier:
- 4 vCPU
- 4-8 GB RAM
- 100 GB SSD
- PostgreSQL database
```

---

## 🎯 Quick Reference: What to Install Where

| Component | Docker | Local Dev | VPS |
|-----------|--------|-----------|-----|
| Python 3.11 | ✅ Included | ✅ Need | ✅ Need |
| Node.js | ✅ Included | ✅ Need | ⚠️ For building |
| PostgreSQL | ⚠️ Optional | ✅ Optional | ✅ Recommended |
| Docker | ❌ Not needed | ✅ Recommended | ✅ Recommended |
| Nginx | ✅ Included | ❌ Not needed | ✅ Recommended |

---

For deployment guides specific to your platform, see:
- `DEPLOY_QUICKSTART.md` - Overview
- `DEPLOY_RAILWAY.md` - Railway.app
- `DEPLOY_GCP.md` - Google Cloud
- `DEPLOY_DIGITALOCEAN.md` - DigitalOcean
