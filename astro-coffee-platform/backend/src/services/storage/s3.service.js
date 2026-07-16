'use strict';

const fs = require('fs');
const path = require('path');
const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');
const { randomUUID } = require('crypto');
const config = require('../../config');
const logger = require('../../config/logger');

let s3Client;

function getClient() {
  if (!s3Client) {
    s3Client = new S3Client({
      region: config.storage.region,
      endpoint: config.storage.endpoint || undefined,
      forcePathStyle: config.storage.forcePathStyle,
      credentials: config.storage.accessKeyId
        ? {
            accessKeyId: config.storage.accessKeyId,
            secretAccessKey: config.storage.secretAccessKey,
          }
        : undefined,
    });
  }
  return s3Client;
}

const UPLOADS_DIR = path.resolve(process.cwd(), config.storage.localUploadsDir);

function ensureUploadsDir() {
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
}

// Saves the image buffer to a local /uploads folder and returns a URL served
// statically by the Express app (see app.js). This is the default storage
// mode for local development / MOCK_MODE and requires no cloud credentials.
function saveLocal(buffer, mimeType) {
  ensureUploadsDir();
  const filename = `${randomUUID()}.${mimeType.split('/')[1] || 'jpg'}`;
  fs.writeFileSync(path.join(UPLOADS_DIR, filename), buffer);
  return `${config.appBaseUrl}/uploads/${filename}`;
}

// Uploads an image buffer to S3-compatible storage (AWS S3, Supabase Storage,
// MinIO, ...) and returns a publicly accessible URL. Used only when
// MOCK_MODE is false AND real S3 credentials are configured; otherwise the
// image is written to the local /uploads folder instead.
async function uploadImage(buffer, mimeType) {
  if (config.mockMode || !config.storage.accessKeyId) {
    logger.warn('Storage running in local mode (MOCK_MODE or missing S3 credentials) — saving to /uploads');
    return saveLocal(buffer, mimeType);
  }

  const key = `fortunes/${randomUUID()}.${mimeType.split('/')[1] || 'jpg'}`;

  try {
    await getClient().send(
      new PutObjectCommand({
        Bucket: config.storage.bucket,
        Key: key,
        Body: buffer,
        ContentType: mimeType,
        ACL: 'public-read',
      })
    );

    const base = config.storage.publicBaseUrl || `https://${config.storage.bucket}.s3.amazonaws.com`;
    return `${base}/${key}`;
  } catch (err) {
    logger.error('S3 upload failed', { error: err.message });
    throw err;
  }
}

module.exports = { uploadImage };
