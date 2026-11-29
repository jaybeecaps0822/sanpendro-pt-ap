import nodemailer from 'nodemailer';
import { env } from '../env';

export async function sendMail(to: string, subject: string, html: string, devLink?: string) {
  if (env.emailDevMode) {
    console.log(`\n[mail:dev] To: ${to}\n[mail:dev] Subject: ${subject}\n[mail:dev] ${devLink ?? stripHtml(html)}\n`);
    return;
  }
  const transporter = nodemailer.createTransport({
    host: env.smtp.host, port: env.smtp.port, secure: env.smtp.port === 465,
    auth: env.smtp.user ? { user: env.smtp.user, pass: env.smtp.pass } : undefined,
  });
  await transporter.sendMail({ from: env.smtp.from, to, subject, html });
}
const stripHtml = (s: string) => s.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
