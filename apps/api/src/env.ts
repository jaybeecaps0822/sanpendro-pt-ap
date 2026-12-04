import 'dotenv/config';

function req(name: string, fallback?: string): string {
  const v = process.env[name]?.trim() || fallback;
  if (!v) throw new Error(`Missing required env var ${name}`);
  return v;
}

export const env = {
  databaseUrl: process.env.DATABASE_URL?.trim() ?? '',
  jwtAccessSecret: req('JWT_ACCESS_SECRET', 'apex-dev-access-secret-change-in-production'),
  jwtRefreshSecret: req('JWT_REFRESH_SECRET', 'apex-dev-refresh-secret-change-in-production'),
  port: Number(process.env.PORT?.trim() || 3000),
  appOrigin: req('APP_ORIGIN', 'http://localhost:3000'),
  corsOrigin: process.env.CORS_ORIGIN?.trim()
    ? process.env.CORS_ORIGIN.split(',').map((s) => s.trim()).filter(Boolean)
    : (true as boolean | string[]),
  emailDevMode: (process.env.EMAIL_DEV_MODE?.trim() || 'console') === 'console',
  smtp: {
    host: process.env.SMTP_HOST?.trim() ?? '',
    port: Number(process.env.SMTP_PORT?.trim() || 587),
    user: process.env.SMTP_USER?.trim() ?? '',
    pass: process.env.SMTP_PASS?.trim() ?? '',
    from: process.env.SMTP_FROM?.trim() || 'APEX <no-reply@sanpedro.edu.ph>',
  },
  allowedEmailDomains: (process.env.ALLOWED_EMAIL_DOMAINS?.trim() || 'sanpedro.edu.ph')
    .split(',').map((s) => s.trim().toLowerCase()).filter(Boolean),
};
