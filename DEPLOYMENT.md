# CAFFIXO Deployment Guide

## Prerequisites

1. **Vercel Account**: Sign up at https://vercel.com
2. **MongoDB Atlas Account**: Sign up at https://www.mongodb.com/cloud/atlas
3. **Git Repository**: Code should be in a Git repository (GitHub, GitLab, or Bitbucket)

## Step 1: MongoDB Atlas Setup

1. Create a MongoDB Atlas cluster (Free tier is fine for MVP)
2. Create a database user with read/write permissions
3. Whitelist IP addresses:
   - For Vercel: Add `0.0.0.0/0` (all IPs) or use Vercel's IP ranges
4. Get your connection string:
   - Format: `mongodb+srv://username:password@cluster.mongodb.net/caffixo?retryWrites=true&w=majority`
   - Replace `username`, `password`, and `cluster` with your values

## Step 2: Generate Session Secret

```bash
openssl rand -base64 32
```

Save this value - you'll need it for Vercel environment variables.

## Step 3: Deploy to Vercel

### Option A: Via Vercel Dashboard (Recommended)

1. Go to https://vercel.com/new
2. Import your Git repository
3. Configure project:
   - **Framework Preset**: Next.js (auto-detected)
   - **Root Directory**: `./` (default)
   - **Build Command**: `npm run build` (default)
   - **Output Directory**: `.next` (default)
   - **Install Command**: `npm install` (default)

4. Add Environment Variables:
   - `MONGODB_URI`: Your MongoDB Atlas connection string
   - `SESSION_SECRET`: The random secret you generated
   - `NODE_ENV`: `production` (optional, auto-set by Vercel)

5. Click **Deploy**

### Option B: Via Vercel CLI

```bash
# Install Vercel CLI
npm i -g vercel

# Login to Vercel
vercel login

# Deploy
vercel --prod

# When prompted, add environment variables:
# MONGODB_URI: your-mongodb-connection-string
# SESSION_SECRET: your-session-secret
```

## Step 4: Post-Deployment

1. **Verify Build**: Check Vercel dashboard for successful build
2. **Test Production URL**: Open the provided Vercel URL
3. **Test Flow**:
   - Homepage loads
   - Signup creates owner account
   - Login works
   - Dashboard accessible
   - Menu management works
   - Order creation works
   - Order status updates work

## Environment Variables Reference

| Variable | Required | Description | Example |
|----------|----------|-------------|---------|
| `MONGODB_URI` | Yes | MongoDB Atlas connection string | `mongodb+srv://...` |
| `SESSION_SECRET` | Yes | Secret for session encryption | Random 32+ char string |
| `NODE_ENV` | Auto | Environment mode | `production` (auto-set) |

## Security Checklist

- ✅ Cookies are `httpOnly` in production
- ✅ Cookies are `secure` in production (HTTPS only)
- ✅ Environment variables are not exposed in client code
- ✅ MongoDB connection string is server-side only
- ✅ Session secret is never logged or exposed

## Troubleshooting

### Build Fails
- Check MongoDB connection string format
- Verify all environment variables are set
- Check build logs in Vercel dashboard

### Database Connection Errors
- Verify MongoDB Atlas IP whitelist includes Vercel IPs
- Check database user permissions
- Verify connection string format

### Session Issues
- Ensure `SESSION_SECRET` is set
- Verify cookies are working (check browser dev tools)
- Check that `NODE_ENV=production` is set

## Production URL

After deployment, your app will be available at:
- `https://your-project-name.vercel.app`
- Custom domain can be added in Vercel settings

