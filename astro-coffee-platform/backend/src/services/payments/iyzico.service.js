'use strict';

const config = require('../../config');

let client = null;
function getClient() {
  if (!config.payments.iyzico.enabled) return null;
  if (!client) {
    const Iyzipay = require('iyzipay');
    client = new Iyzipay({
      apiKey: config.payments.iyzico.apiKey,
      secretKey: config.payments.iyzico.secretKey,
      uri: config.payments.iyzico.baseUrl,
    });
  }
  return client;
}

function isMockMode() {
  return !config.payments.iyzico.enabled;
}

// Creates an iyzico "Checkout Form" (hosted payment page, SANDBOX only).
// Returns { checkoutFormContent, token, mock }. The buyer is redirected to
// callbackUrl by iyzico's own servers after paying — that callback carries a
// `token` which MUST be re-verified server-side via retrieveCheckoutResult
// (see below) before any credit is granted. iyzico's Checkout Form product
// does not sign webhooks with an HMAC secret the way Stripe does; instead
// the security guarantee comes from the backend independently asking
// iyzico's API "what really happened to this token", which an attacker
// cannot forge without our secret key.
async function createCheckoutForm({ paymentId, packageCode, amount, currency, callbackUrl, buyer }) {
  const iyzipay = getClient();
  if (!iyzipay) {
    return {
      mock: true,
      token: `mock_iyzico_${paymentId}`,
      checkoutFormContent: '',
      paymentPageUrl: `${callbackUrl}?mock=1&token=mock_iyzico_${paymentId}`,
    };
  }

  const request = {
    locale: 'tr',
    conversationId: paymentId,
    price: String(amount),
    paidPrice: String(amount),
    currency: currency || 'TRY',
    basketId: paymentId,
    paymentGroup: 'PRODUCT',
    callbackUrl,
    buyer: buyer || {
      id: paymentId,
      name: 'Test',
      surname: 'Buyer',
      gsmNumber: '+905000000000',
      email: 'test.buyer@falora.test',
      identityNumber: '11111111111',
      registrationAddress: 'Test address',
      ip: '127.0.0.1',
      city: 'Istanbul',
      country: 'Turkey',
    },
    shippingAddress: {
      contactName: 'Test Buyer',
      city: 'Istanbul',
      country: 'Turkey',
      address: 'Test address',
    },
    billingAddress: {
      contactName: 'Test Buyer',
      city: 'Istanbul',
      country: 'Turkey',
      address: 'Test address',
    },
    basketItems: [
      {
        id: packageCode,
        name: `FALORA ${packageCode} package`,
        category1: 'Digital',
        itemType: 'VIRTUAL',
        price: String(amount),
      },
    ],
  };

  return new Promise((resolve, reject) => {
    iyzipay.checkoutFormInitialize.create(request, (err, result) => {
      if (err) return reject(err);
      if (result.status !== 'success') {
        return reject(new Error(result.errorMessage || 'iyzico checkout form initialize failed'));
      }
      resolve({ mock: false, token: result.token, checkoutFormContent: result.checkoutFormContent, paymentPageUrl: result.paymentPageUrl });
    });
  });
}

// Authoritative server-to-server verification of a checkout token. This is
// what replaces "signature verification" for iyzico: only our secret key can
// successfully ask iyzico's API for the true outcome of a token, so a
// forged callback body without a valid, still-pending token cannot grant
// credits.
async function retrieveCheckoutResult(token) {
  const iyzipay = getClient();
  if (!iyzipay) {
    return { mock: true, status: 'success', paymentStatus: 'SUCCESS', token, paidPrice: 0, currency: 'TRY' };
  }

  return new Promise((resolve, reject) => {
    iyzipay.checkoutForm.retrieve({ locale: 'tr', token }, (err, result) => {
      if (err) return reject(err);
      resolve(result);
    });
  });
}

module.exports = { createCheckoutForm, retrieveCheckoutResult, isMockMode };
