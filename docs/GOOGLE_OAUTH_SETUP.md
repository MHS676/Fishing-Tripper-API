# Google OAuth Configuration Guide

## What Was Fixed

The Google OAuth login was not working because:

1. **Passport.js was not initialized** - All passport middleware was commented out
2. **Google OAuth Strategy was not configured** - The GoogleStrategy setup was commented out
3. **Environment variables were missing from config** - `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` were not exported in the config

## Changes Made

### 1. Updated `src/app.ts`
- Added passport and GoogleStrategy imports
- Initialized `passport.initialize()` and `passport.session()` middleware
- Configured passport serialization/deserialization
- Activated Google OAuth Strategy with proper configuration

### 2. Updated `src/config/index.ts`
- Added `google_client_id` and `google_client_secret` configuration exports

## Environment Variables Required

Add these variables to your `.env` file (both development and production):

```env
# Google OAuth Configuration
GOOGLE_CLIENT_ID=your_google_client_id_here
GOOGLE_CLIENT_SECRET=your_google_client_secret_here

# OAuth Default Password (for Google/social login users)
# This is hashed and stored internally - users don't need to know it
OAUTH_DEFAULT_PASS=your_secure_random_password_here
```

**Important:** The `OAUTH_DEFAULT_PASS` is used as a placeholder password for users who sign up via Google OAuth. It should be a secure random string (e.g., a UUID or long random password). Users logging in via Google will never need to know or use this password.

## How to Get Google OAuth Credentials

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the **Google+ API** (People API)
4. Go to **Credentials** → **Create Credentials** → **OAuth 2.0 Client ID**
5. Configure the OAuth consent screen if not already done
6. For Application Type, select **Web application**
7. Add Authorized JavaScript origins:
   - Development: `http://localhost:5000` (or your dev server)
   - Production: `https://api.fishingtripper.com`
8. Add Authorized redirect URIs:
   - Development: `http://localhost:5000/api/v1/auth/google/callback`
   - Production: `https://api.fishingtripper.com/api/v1/auth/google/callback`
9. Copy the **Client ID** and **Client Secret**

## OAuth Flow

1. User clicks "Login with Google" on frontend
2. Frontend redirects to: `GET /api/v1/auth/google`
3. Google handles authentication
4. Google redirects back to: `GET /api/v1/auth/google/callback`
5. Backend processes user data and creates/retrieves user from database
6. Backend redirects to: `GET /api/v1/auth/success`
7. Success endpoint generates JWT token and redirects to frontend with token

## Testing the Setup

1. **Start the server** with the environment variables configured
2. **Navigate to**: `http://localhost:5000/api/v1/auth/google`
3. You should be redirected to Google's login page
4. After successful login, you'll be redirected back with an access token

## Deployment Checklist

- [ ] Add `GOOGLE_CLIENT_ID` to Coolify environment variables
- [ ] Add `GOOGLE_CLIENT_SECRET` to Coolify environment variables
- [ ] Add `OAUTH_DEFAULT_PASS` to Coolify environment variables (secure random string)
- [ ] Ensure redirect URI in Google Console matches production URL
- [ ] Set `NODE_ENV=production` in production environment
- [ ] Verify `PROD_BASE_URL_SERVER` is set to `https://api.fishingtripper.com`
- [ ] Verify `PROD_BASE_URL_CLIENT` is set to `https://fishingtripper.com`
- [ ] Test OAuth flow after deployment

## Troubleshooting

### Error: "redirect_uri_mismatch"
- Check that the redirect URI in your Google Console exactly matches the one being used
- Format: `https://api.fishingtripper.com/api/v1/auth/google/callback`

### Error: "Invalid client"
- Verify `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are correct
- Ensure they're properly set in environment variables

### Session issues
- Verify `SECRET` environment variable is set (used for session encryption)
- Check that cookies are being sent properly (credentials must be included in CORS)

### CORS errors
- Ensure your frontend domain is listed in the CORS origins in `src/app.ts`
- Verify credentials are set to `true` in CORS configuration

## Additional Notes

- Users logging in via Google don't need email verification (automatically set to verified)
- A Stripe customer is automatically created for each Google OAuth user
- Users who registered via email/password cannot use Google OAuth (and vice versa) - they must use their original registration method
