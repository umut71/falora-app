'use strict';

const fs = require('fs');
const path = require('path');
const { randomUUID } = require('crypto');
const config = require('../../config');
const logger = require('../../config/logger');
const { getSupabaseClient, warnMisconfiguredOnce } = require('../../config/supabaseClient');

const UPLOADS_DIR = path.resolve(process.cwd(), config.storage.localUploadsDir);

function ensureUploadsDir() {
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
}

// Saves the image buffer to the local /uploads folder and returns a URL
// served statically by the Express app (see app.js). Used whenever
// MOCK_MODE=true or Supabase is not configured.
function saveLocal(buffer, mimeType) {
  ensureUploadsDir();
  const filename = `${randomUUID()}.${(mimeType.split('/')[1] || 'jpg').replace(/[^a-z0-9]/gi, '')}`;
  fs.writeFileSync(path.join(UPLOADS_DIR, filename), buffer);
  return `${config.appBaseUrl}/uploads/${filename}`;
}

// Uploads to the Supabase Storage bucket (default: fortune-images) and
// returns its public URL. Falls back to local storage — with a single
// warning, never a crash — if Supabase is unreachable or misconfigured.
async function uploadImage(buffer, mimeType) {
  if (config.mockMode) {
    return saveLocal(buffer, mimeType);
  }

  const supabase = getSupabaseClient();
  if (!supabase) {
    warnMisconfiguredOnce();
    return saveLocal(buffer, mimeType);
  }

  const filename = `${randomUUID()}.${(mimeType.split('/')[1] || 'jpg').replace(/[^a-z0-9]/gi, '')}`;
  const objectPath = `fortunes/${filename}`;

  try {
    const { error } = await supabase.storage
      .from(config.supabase.storageBucket)
      .upload(objectPath, buffer, { contentType: mimeType, upsert: false });

    if (error) throw error;

    const { data } = supabase.storage.from(config.supabase.storageBucket).getPublicUrl(objectPath);
    return data.publicUrl;
  } catch (err) {
    logger.warn('Supabase Storage upload failed — falling back to local storage', { error: err.message });
    return saveLocal(buffer, mimeType);
  }
}

module.exports = { uploadImage, saveLocal };
