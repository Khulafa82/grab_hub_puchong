# Google reCAPTCHA Setup Guide

This application uses **Google reCAPTCHA v2** to protect against spam and bot submissions on both customer registration and admin login.

## Why Real reCAPTCHA?

The application now uses Google's industry-standard reCAPTCHA instead of a client-side verification. This provides:

- **Server-side verification** - Tokens are validated by Google's servers
- **Bot protection** - Advanced algorithms detect automated submissions
- **Security** - Cannot be bypassed by disabling JavaScript or modifying client code
- **Trusted** - Used by millions of websites worldwide

## Setup Instructions

### Step 1: Get Your reCAPTCHA Keys

1. Go to [Google reCAPTCHA Admin Console](https://www.google.com/recaptcha/admin)
2. Click **Create** or **+** to register a new site
3. Fill in the registration form:
   - **Label**: `Grab Hub Puchong` (or any name you prefer)
   - **reCAPTCHA type**: Select **reCAPTCHA v2** → **"I'm not a robot" Checkbox**
   - **Domains**: Add your domains:
     - For development: `localhost`
     - For production: your actual domain (e.g., `grabhub.com`)
   - Accept the reCAPTCHA Terms of Service
4. Click **Submit**
5. You'll receive two keys:
   - **Site Key** (public key used in frontend)
   - **Secret Key** (private key used in backend)

### Step 2: Configure Frontend (Site Key)

1. Open the `.env` file in your project root
2. Replace the placeholder with your **Site Key**:

```env
VITE_RECAPTCHA_SITE_KEY=6LcXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX
```

### Step 3: Configure Backend (Secret Key)

The Secret Key must be added as an environment variable for the Supabase Edge Function.

**Note:** The secret is automatically configured in your Supabase project. The `RECAPTCHA_SECRET_KEY` environment variable is available to your edge functions.

If you need to update it, you can set it using the Supabase CLI or dashboard:

```bash
# Using Supabase CLI (if available)
supabase secrets set RECAPTCHA_SECRET_KEY=6LcYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYY
```

### Step 4: Test the Setup

1. Restart your development server if it's running
2. Navigate to the customer registration or admin login page
3. You should see the Google reCAPTCHA widget
4. Complete the "I'm not a robot" checkbox
5. Try submitting - it should work if configured correctly

## Troubleshooting

### "reCAPTCHA Not Configured" Warning

If you see this warning, it means:
- The `VITE_RECAPTCHA_SITE_KEY` is missing from `.env`
- Or the value is still set to the placeholder `your_recaptcha_site_key_here`

**Solution**: Add your actual Site Key to `.env` and restart the dev server

### reCAPTCHA Widget Not Showing

**Possible causes:**
- Site Key is incorrect
- Domain not added to reCAPTCHA settings
- Browser extensions blocking reCAPTCHA

**Solution**:
- Double-check your Site Key
- Add `localhost` to allowed domains in reCAPTCHA admin
- Try in incognito mode

### Verification Failing

**Possible causes:**
- Secret Key not configured on backend
- Secret Key is incorrect
- Network issues

**Solution**:
- Verify the `RECAPTCHA_SECRET_KEY` is set correctly
- Check browser console and network tab for errors
- Ensure the edge function is deployed

### Testing in Development

For development on `localhost`, make sure to add `localhost` to the domains list in your reCAPTCHA settings. Google allows localhost testing without special configuration.

## Production Deployment

Before deploying to production:

1. Add your production domain to reCAPTCHA admin console
2. Ensure both `VITE_RECAPTCHA_SITE_KEY` and `RECAPTCHA_SECRET_KEY` are set in your production environment
3. Test thoroughly in production to ensure verification works

## Security Best Practices

- **Never expose your Secret Key** - It should only be in server-side code
- **Site Key is public** - It's safe to include in your frontend code
- Keep your reCAPTCHA keys separate for development and production environments
- Monitor your reCAPTCHA dashboard for suspicious activity

## How It Works

1. User loads the page with reCAPTCHA widget
2. User completes the "I'm not a robot" challenge
3. reCAPTCHA generates a token (valid for 2 minutes)
4. Frontend receives the token
5. When user submits the form, the token is verified server-side
6. Backend calls the `verify-recaptcha` edge function
7. Edge function verifies the token with Google's API
8. If valid, the request proceeds; if invalid, it's rejected

## Support

For issues with reCAPTCHA:
- [reCAPTCHA Documentation](https://developers.google.com/recaptcha/docs/display)
- [reCAPTCHA FAQ](https://developers.google.com/recaptcha/docs/faq)
