import 'dotenv/config';

function req(name: string, fallback?: string): string {
  const v = process.env[name] ?? fallback;
  if (!v) throw new Error(`Missing required env var ${name}`);
  return v;
}

export const env = {
  databaseUrl: process.env.DATABASE_URL ?? '',
  jwtAccessSecret: req('JWT_ACCESS_SECRET', 'apex-dev-access-secret-change-in-production'),
  jwtRefreshSecret: req('JWT_REFRESH_SECRET', 'apex-dev-refresh-secret-change-in-production'),
  port: Number(process.env.PORT ?? 3000),
  appOrigin: req('APP_ORIGIN', 'http://localhost:3000'),
  corsOrigin: process.env.CORS_ORIGIN
    ? process.env.CORS_ORIGIN.split(',').map((s) => s.trim())
    : (true as boolean | string[]),
  emailDevMode: (process.env.EMAIL_DEV_MODE ?? 'console') === 'console',
  smtp: {
    host: process.env.SMTP_HOST ?? '',
    port: Number(process.env.SMTP_PORT ?? 587),
    user: process.env.SMTP_USER ?? '',
    pass: process.env.SMTP_PASS ?? '',
    from: process.env.SMTP_FROM ?? 'APEX <no-reply@sanpedro.edu.ph>',
  },
  allowedEmailDomains: (process.env.ALLOWED_EMAIL_DOMAINS ?? 'sanpedro.edu.ph')
    .split(',').map((s) => s.trim().toLowerCase()),
};
