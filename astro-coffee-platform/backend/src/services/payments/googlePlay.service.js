'use strict';

const config = require('../../config');
const logger = require('../../config/logger');

// ---------------------------------------------------------------------------
// Google Play Billing — ARCHITECTURE / ENDPOINT PLACEHOLDER ONLY.
//
// No real Play Console service-account credentials exist in this project
// yet. This module intentionally never performs a live call to the Google
// Play Developer API. It exists so that:
//   1. The `payments` table / payment.service.js already understand
//      provider = 'GOOGLE_PLAY' end-to-end.
//   2. A future engineer only has to fill in `verifyPurchaseToken` with a
//      real googleapis androidpublisher.purchases.products.get (or
//      .subscriptions.get) call once real credentials are provisioned.
//   3. The RTDN (Real-time Developer Notifications) Pub/Sub webhook shape is
//      already parsed/validated so wiring a real Pub/Sub push subscription
//      later is a drop-in change.
// ---------------------------------------------------------------------------

function isConfigured() {
  return config.payments.googlePlay.enabled;
}

// Decodes the base64 Pub/Sub "message.data" envelope Google sends for RTDN.
// Real shape: { message: { data: <base64 json>, messageId, publishTime } }
function parseRtdnMessage(body) {
  try {
    const raw = body?.message?.data;
    if (!raw) return null;
    const json = Buffer.from(raw, 'base64').toString('utf8');
    return JSON.parse(json);
  } catch (err) {
    logger.warn('Failed to parse Google Play RTDN message payload');
    return null;
  }
}

// Would call androidpublisher.purchases.products.get / subscriptions.get to
// authoritatively confirm a purchaseToken with Google's servers. Until real
// service-account credentials are configured, this NEVER reports success —
// callers must treat any non-configured result as "cannot verify, do not
// grant credits".
async function verifyPurchaseToken({ purchaseToken, productId }) {
  if (!isConfigured()) {
    logger.info('Google Play verification skipped: no service account configured (architecture placeholder only)');
    return { verified: false, reason: 'NOT_CONFIGURED', purchaseToken, productId };
  }

  // Real implementation (once credentials exist), left commented as the
  // intended integration point:
  //
  // const { google } = require('googleapis');
  // const auth = new google.auth.GoogleAuth({
  //   credentials: JSON.parse(config.payments.googlePlay.serviceAccountJson),
  //   scopes: ['https://www.googleapis.com/auth/androidpublisher'],
  // });
  // const androidpublisher = google.androidpublisher({ version: 'v3', auth });
  // const { data } = await androidpublisher.purchases.products.get({
  //   packageName: config.payments.googlePlay.packageName,
  //   productId,
  //   token: purchaseToken,
  // });
  // return { verified: data.purchaseState === 0, raw: data };

  return { verified: false, reason: 'NOT_IMPLEMENTED', purchaseToken, productId };
}

module.exports = { isConfigured, parseRtdnMessage, verifyPurchaseToken };
