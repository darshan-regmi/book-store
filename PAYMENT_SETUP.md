# Payment Gateway Setup Guide

This comprehensive guide will help you set up multiple payment gateways for your e-book store, including international and regional payment methods.

## Overview

The application supports the following payment methods:

### International Payment Methods

- **Stripe**: Credit/debit cards, digital wallets
- **PayPal**: Global digital wallet and credit cards
- **Google Pay**: Quick mobile payments
- **Apple Pay**: Secure iOS payments

### Regional Payment Methods

- **eSewa**: Nepal's leading digital wallet
- **Khalti**: Popular Nepali payment system  
- **Razorpay**: Comprehensive Indian payment solution

## 1. Stripe Setup (International)

### Step 1: Create Stripe Account

1. Go to [stripe.com](https://stripe.com)
2. Click "Start now" and create an account
3. Complete business verification (required for live payments)

### Step 2: Get API Keys

1. Go to Dashboard → Developers → API keys
2. Copy the **Publishable key** and **Secret key**
3. Use test keys for development, live keys for production

### Step 3: Configure Environment Variables

```env
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_51...
STRIPE_SECRET_KEY=sk_test_51...
```

### Step 4: Test Integration

- Use test card: `4242 4242 4242 4242`
- Any future expiry date and CVC

## 2. PayPal Setup (International)

### Step 1: Create PayPal Developer Account

1. Go to [developer.paypal.com](https://developer.paypal.com)
2. Log in with your PayPal account
3. Create a new app in the dashboard

### Step 2: Get Credentials

1. Select your app from the dashboard
2. Copy **Client ID** and **Client Secret**
3. Note the sandbox/live environment URLs

### Step 3: Configure Environment Variables

```env
NEXT_PUBLIC_PAYPAL_CLIENT_ID=AYour_PayPal_Client_ID
PAYPAL_CLIENT_SECRET=EYour_PayPal_Client_Secret
```

### Step 4: Test Integration

- Use PayPal sandbox accounts for testing
- Create test buyer and seller accounts

## 3. eSewa Setup (Nepal)

### Step 1: Register Merchant Account

1. Visit [esewa.com.np](https://esewa.com.np)
2. Go to "Merchant" section
3. Fill out merchant registration form
4. Submit required documents (business license, etc.)

### Step 2: Get Merchant Credentials

1. After approval, log into merchant dashboard
2. Get **Merchant ID** and **Secret Key**
3. Note the API endpoints (test/live)

### Step 3: Configure Environment Variables

```env
NEXT_PUBLIC_ESEWA_MERCHANT_ID=your_merchant_id
NEXT_PUBLIC_ESEWA_SECRET_KEY=your_secret_key
NEXT_PUBLIC_ESEWA_BASE_URL=https://uat.esewa.com.np/epay/main
```

### Step 4: Test Integration

- Use test environment: `https://uat.esewa.com.np/epay/main`
- Test with small amounts (Rs. 10-100)

## 4. Khalti Setup (Nepal)

### Step 1: Create Khalti Merchant Account

1. Go to [khalti.com](https://khalti.com)
2. Click "Merchant" and register
3. Complete KYC verification
4. Submit required business documents

### Step 2: Get API Keys

1. Log into Khalti merchant dashboard
2. Go to Settings → API Keys
3. Copy **Public Key** and **Secret Key**

### Step 3: Configure Environment Variables

```env
NEXT_PUBLIC_KHALTI_PUBLIC_KEY=test_public_key_your_key
KHALTI_SECRET_KEY=test_secret_key_your_key
NEXT_PUBLIC_KHALTI_BASE_URL=https://khalti.com/api/v2/
```

### Step 4: Test Integration

- Use test credentials for development
- Test with Khalti test wallet: 9800000000, 9800000001

## 5. Razorpay Setup (India)

### Step 1: Create Razorpay Account

1. Go to [razorpay.com](https://razorpay.com)
2. Sign up and complete business verification
3. Submit required documents (PAN, business proof)

### Step 2: Get API Keys

1. Go to Dashboard → Settings → API Keys
2. Generate and copy **Key ID** and **Key Secret**
3. Download and save the keys securely

### Step 3: Configure Environment Variables

```env
NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_test_your_key_id
RAZORPAY_KEY_SECRET=your_key_secret
```

### Step 4: Test Integration

- Use test mode for development
- Test cards: 4111111111111111, 5555555555554444

## 6. Google Pay Setup

### Step 1: Enable Google Pay

Google Pay is automatically available on supported devices and browsers. No additional merchant setup required for basic integration.

### Step 2: Advanced Setup (Optional)

1. Go to [pay.google.com/business](https://pay.google.com/business)
2. Set up Google Pay business profile
3. Configure advanced features if needed

### Step 3: Test Integration

- Test on Android devices with Google Pay enabled
- Use Chrome browser for web testing

## 7. Apple Pay Setup

### Step 1: Apple Developer Account

1. Enroll in Apple Developer Program ($99/year)
2. Create Merchant ID in developer console
3. Generate payment processing certificate

### Step 2: Domain Verification

1. Download domain verification file
2. Host it at `https://yourdomain.com/.well-known/apple-developer-merchantid-domain-association`
3. Verify domain in Apple Developer console

### Step 3: Test Integration

- Test on iOS devices with Apple Pay enabled
- Use Safari browser for web testing

## Environment Variables Summary

Create a `.env.local` file with all payment gateway credentials:

```env
# Stripe
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_SECRET_KEY=sk_test_...

# PayPal
NEXT_PUBLIC_PAYPAL_CLIENT_ID=...
PAYPAL_CLIENT_SECRET=...

# eSewa
NEXT_PUBLIC_ESEWA_MERCHANT_ID=...
NEXT_PUBLIC_ESEWA_SECRET_KEY=...
NEXT_PUBLIC_ESEWA_BASE_URL=https://uat.esewa.com.np/epay/main

# Khalti
NEXT_PUBLIC_KHALTI_PUBLIC_KEY=test_public_key_...
KHALTI_SECRET_KEY=test_secret_key_...
NEXT_PUBLIC_KHALTI_BASE_URL=https://khalti.com/api/v2/

# Razorpay
NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_test_...
RAZORPAY_KEY_SECRET=...

# Base URL
NEXT_PUBLIC_BASE_URL=http://localhost:3000
```

## Security Best Practices

### 1. API Key Management

- Never commit API keys to version control
- Use environment variables for all credentials
- Rotate keys regularly
- Use different keys for test/live environments

### 2. Webhook Security

- Verify webhook signatures
- Use HTTPS for all webhook endpoints
- Implement idempotency for webhook handling
- Log all webhook events for debugging

### 3. Payment Validation

- Always verify payment amounts server-side
- Validate payment status before fulfilling orders
- Implement proper error handling
- Use secure random order IDs

### 4. PCI Compliance

- Never store card details on your servers
- Use payment gateway's secure forms
- Implement proper SSL/TLS encryption
- Regular security audits

## Testing Checklist

### Before Going Live

- [ ] Test all payment methods in sandbox/test mode
- [ ] Verify webhook endpoints are working
- [ ] Test payment failure scenarios
- [ ] Verify order creation and fulfillment
- [ ] Test refund processes (if applicable)
- [ ] Check mobile responsiveness
- [ ] Verify SSL certificates
- [ ] Test with different currencies (if applicable)

### Test Cards and Accounts

#### Stripe Test Cards

- Success: `4242 4242 4242 4242`
- Decline: `4000 0000 0000 0002`
- Insufficient funds: `4000 0000 0000 9995`

#### PayPal Test Accounts

- Create sandbox accounts in PayPal Developer dashboard
- Use test buyer/seller accounts for transactions

#### Regional Payment Test Data

- **eSewa**: Use test environment with small amounts
- **Khalti**: Test wallets 9800000000, 9800000001
- **Razorpay**: Test cards 4111111111111111, 5555555555554444

## Troubleshooting

### Common Issues

#### 1. Payment Method Not Available

- Check browser/device compatibility
- Verify API keys are correct
- Ensure proper environment variables

#### 2. Payment Fails

- Check network connectivity
- Verify payment amount and currency
- Check API key permissions
- Review error logs

#### 3. Webhook Not Received

- Verify webhook URL is accessible
- Check SSL certificate validity
- Ensure proper HTTP response codes
- Review webhook signature verification

#### 4. Regional Payment Issues

- Verify merchant account status
- Check currency and amount limits
- Ensure proper documentation submitted
- Contact payment provider support

### Getting Help

#### Stripe

- Documentation: [stripe.com/docs](https://stripe.com/docs)
- Support: Dashboard → Help & Support

#### PayPal

- Documentation: [developer.paypal.com/docs](https://developer.paypal.com/docs)
- Support: Developer community forums

#### eSewa

- Documentation: Contact eSewa merchant support
- Support: <merchant@esewa.com.np>

#### Khalti

- Documentation: [docs.khalti.com](https://docs.khalti.com)
- Support: <merchant@khalti.com>

#### Razorpay

- Documentation: [razorpay.com/docs](https://razorpay.com/docs)
- Support: Dashboard → Support

## Cost Analysis

### Transaction Fees Comparison

| Payment Method | International | Domestic | Setup Fee | Monthly Fee |
|---------------|---------------|----------|-----------|-------------|
| Stripe | 2.9% + $0.30 | 2.9% + $0.30 | Free | Free |
| PayPal | 2.9% + $0.30 | 2.9% + $0.30 | Free | Free |
| eSewa | N/A | 1.5% | Free | Free |
| Khalti | N/A | 1.5% | Free | Free |
| Razorpay | 3% | 2% | Free | Free |
| Google Pay | 2.9% | 2.9% | Free | Free |
| Apple Pay | 2.9% | 2.9% | $99/year | Free |

### Recommendations

#### For Global Reach

- **Primary**: Stripe (best international coverage)
- **Secondary**: PayPal (widely recognized)
- **Mobile**: Google Pay + Apple Pay

#### For Nepal Market

- **Primary**: eSewa (market leader)
- **Secondary**: Khalti (growing popularity)
- **Backup**: Stripe for international cards

#### For India Market

- **Primary**: Razorpay (comprehensive local support)
- **Secondary**: Stripe for international
- **UPI**: Razorpay UPI integration

This setup provides comprehensive payment coverage for your e-book store across different markets and user preferences.
