'use strict';

const { createClient } = require('@supabase/supabase-js');
const config = require('./index');
const logger = require('./logger');

let client = null;
let warned = false;

// Lazily creates a Supabase client using the SERVICE ROLE key. This module
// is backend-only — the service role key must never be sent to web/mobile.
function getSupabaseClient() {
  if (!config.supabase.configured) {
    return null;
  }

  if (!client) {
    client = createClient(config.supabase.url, config.supabase.serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
  }

  return client;
}

function warnMisconfiguredOnce() {
  if (!warned) {
    warned = true;
    logger.warn('Supabase URL/service role key missing or invalid — falling back to local disk storage.');
  }
}

module.exports = { getSupabaseClient, warnMisconfiguredOnce };
