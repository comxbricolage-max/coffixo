# Vercel Deployment Checklist - CAFFIXO

## ✅ Pre-Deployment Checklist

### 1. Code Readiness
- ✅ TypeScript compilation: PASS
- ✅ Build succeeds: `npm run build` works
- ✅ No runtime errors in development
- ✅ All dependencies installed

### 2. Security Review
- ✅ No secrets in client-side code
- ✅ MongoDB URI only used server-side
- ✅ Session cookies: `httpOnly: true`, `secure: true` in production
- ✅ No `NEXT_PUBLIC_` env vars exposing secrets

### 3. Configuration Files
- ✅ `vercel.json` created
- ✅ `.vercelignore` created
- ✅ `DEPLOYMENT.md` with instructions

## 📋 Deployment Steps

### Step 1: MongoDB Atlas Configuration

1. **Create/Verify MongoDB Atlas Cluster**
   - Go to https://cloud.mongodb.com/
   - Ensure cluster is running
   - Database name: `caffixo` (or update in `lib/mongodb.ts`)

2. **Configure Network Access**
   - Go to Network Access
   - Add IP: `0.0.0.0/0` (allows Vercel IPs)
   - Or add specific Vercel IP ranges

3. **Create Database User**
   - Go to Database Access
   - Create user with read/write permissions
   - Save username and password

4. **Get Connection String**
   - Go to Database → Connect → Drivers
   - Copy connection string
   - Format: `mongodb+srv://username:password@cluster.mongodb.net/caffixo?retryWrites=true&w=majority`
   - Replace `username`, `password`, and `cluster` with your values

### Step 2: Generate Session Secret

```bash
openssl rand -base64 32
```

Save this value - you'll need it for Vercel.

### Step 3: Deploy to Vercel

#### Option A: Vercel Dashboard (Recommended)

1. **Import Project**
   - Go to https://vercel.com/new
   - Import your Git repository (GitHub/GitLab/Bitbucket)
   - Or upload project folder

2. **Configure Project**
   - Framework: Next.js (auto-detected)
   - Root Directory: `./`
   - Build Command: `npm run build` (default)
   - Output Directory: `.next` (default)
   - Install Command: `npm install` (default)

3. **Add Environment Variables**
   Click "Environment Variables" and add:
   
   | Name | Value | Environment |
   |------|-------|-------------|
   | `MONGODB_URI` | Your MongoDB Atlas connection string | Production, Preview, Development |
   | `SESSION_SECRET` | Generated secret (32+ chars) | Production, Preview, Development |
   | `NODE_ENV` | `production` | Production (optional, auto-set) |

4. **Deploy**
   - Click "Deploy"
   - Wait for build to complete
   - Note the deployment URL

#### Option B: Vercel CLI

```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy (will prompt for env vars)
vercel --prod

# Or set env vars first
vercel env add MONGODB_URI production
vercel env add SESSION_SECRET production
vercel --prod
```

### Step 4: Post-Deployment Verification

1. **Check Build Logs**
   - Go to Vercel Dashboard → Deployments
   - Verify build succeeded (green checkmark)
   - Check for any warnings

2. **Test Production URL**
   - Open: `https://your-project.vercel.app`
   - Test homepage loads
   - Test `/app/signup` page loads

3. **Test Full Flow**
   - ✅ Create owner account via `/app/signup`
   - ✅ Login with created account
   - ✅ Access dashboard
   - ✅ Create restaurant settings
   - ✅ Add menu categories/products
   - ✅ Generate QR codes
   - ✅ Place test order (scan QR)
   - ✅ Accept order (as Serveur)
   - ✅ Update order status (as Caisse)

## 🔒 Security Verification

### Environment Variables
- ✅ `MONGODB_URI` is server-side only
- ✅ `SESSION_SECRET` is server-side only
- ✅ No secrets in client bundle
- ✅ No `NEXT_PUBLIC_` vars exposing secrets

### Cookies
- ✅ `httpOnly: true` (prevents XSS)
- ✅ `secure: true` in production (HTTPS only)
- ✅ `sameSite: 'lax'` (CSRF protection)

### Network
- ✅ MongoDB Atlas IP whitelist configured
- ✅ HTTPS enforced by Vercel

## 🐛 Troubleshooting

### Build Fails
**Error:** `MONGODB_URI environment variable is required`
- **Fix:** Add `MONGODB_URI` in Vercel environment variables

**Error:** TypeScript errors
- **Fix:** Run `npm run build` locally first, fix errors

### Database Connection Errors
**Error:** `MongoServerError: IP not whitelisted`
- **Fix:** Add `0.0.0.0/0` to MongoDB Atlas Network Access

**Error:** `Authentication failed`
- **Fix:** Verify database username/password in connection string

### Session Issues
**Issue:** Logout doesn't work
- **Fix:** Verify `SESSION_SECRET` is set in Vercel

**Issue:** Sessions not persisting
- **Fix:** Check cookie settings, ensure HTTPS

## 📊 Deployment Status

After deployment, update this section:

- **Production URL:** `https://[YOUR-PROJECT].vercel.app`
- **Deployment Status:** [SUCCESS / FAILED]
- **Build Time:** [TIMESTAMP]
- **MongoDB Status:** [CONNECTED / ERROR]
- **Environment Variables:** [ALL SET / MISSING]

## 🎯 Next Steps

1. **Custom Domain** (Optional)
   - Go to Vercel Dashboard → Settings → Domains
   - Add your custom domain
   - Configure DNS records

2. **Monitoring**
   - Enable Vercel Analytics (optional)
   - Set up error tracking (optional)

3. **Backup**
   - Export MongoDB data regularly
   - Keep environment variables backed up securely

