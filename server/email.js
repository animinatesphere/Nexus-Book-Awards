import nodemailer from 'nodemailer';
import { query } from './db.js';

/*
 * Email goes out over plain SMTP, so any provider works: your domain mailbox
 * (e.g. submission@nexusbookawards.com via Zoho / Google Workspace / cPanel),
 * Gmail with an App Password, Brevo, Resend SMTP, Postmark, SES...
 *
 * Set RESEND_API_KEY to send through Resend, or SMTP_* for any other provider.
 * If neither is set (local dev), emails are printed to the terminal
 * instead of sent, and logged with status "logged".
 */
let transporter;

function getTransporter() {
  if (!transporter) {
    if (process.env.RESEND_API_KEY) {
      // Resend over SMTP: username is literally "resend", password is the API key.
      transporter = nodemailer.createTransport({
        host: 'smtp.resend.com',
        port: 465,
        secure: true,
        auth: { user: 'resend', pass: process.env.RESEND_API_KEY },
      });
    } else if (process.env.SMTP_HOST) {
      const port = Number(process.env.SMTP_PORT || 587);
      transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port,
        secure: port === 465, // 465 = implicit TLS, 587 = STARTTLS
        auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
      });
    } else {
      return null;
    }
  }
  return transporter;
}

const fromAddress = () =>
  `"${process.env.SMTP_FROM_NAME || 'Nexus Book Awards'}" <${process.env.SMTP_FROM_EMAIL || process.env.SMTP_USER || 'no-reply@localhost'}>`;

/**
 * Sends one email and records the attempt in email_log. Never throws:
 * a failed email must not fail the submission that triggered it.
 */
export async function sendEmail({ to, subject, html, text, replyTo, headers, template, submissionId = null }) {
  const t = getTransporter();
  let status = 'sent';
  let error = null;
  try {
    if (!t) {
      status = 'logged';
      console.log(`\n📧 [email not sent: SMTP not configured]\nTo: ${to}\nSubject: ${subject}\n${text}\n`);
    } else {
      await t.sendMail({ from: fromAddress(), to, subject, html, text, replyTo, headers });
    }
  } catch (err) {
    status = 'failed';
    error = String(err?.message || err).slice(0, 500);
    console.error('Email send failed:', error);
  }
  try {
    await query(
      `INSERT INTO email_log (submission_id, to_email, subject, template, status, error)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [submissionId, Array.isArray(to) ? to.join(', ') : to, subject, template, status, error]
    );
  } catch (err) {
    console.error('Could not write email_log:', err.message);
  }
  return { status, error };
}
