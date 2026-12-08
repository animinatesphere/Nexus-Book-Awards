// Central place for settings read from environment variables.
export const config = {
  appUrl: (process.env.APP_URL || 'http://localhost:5173').replace(/\/$/, ''),
  siteName: 'Nexus Book Awards',
  adminNotifyEmails: (process.env.ADMIN_NOTIFY_EMAILS || process.env.SMTP_FROM_EMAIL || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean),
  feePerEntryCents: 5340, // $53.40 — keep in sync with SITE_INFO.entryFee on the frontend
  currency: 'USD',
  maxUploadBytes: {
    manuscript: 50 * 1024 * 1024,
    cover: 15 * 1024 * 1024,
    author_photo: 15 * 1024 * 1024,
  },
  chunkBytes: 2 * 1024 * 1024, // 2 MB raw → ~2.7 MB base64, under Vercel's 4.5 MB limit
};
