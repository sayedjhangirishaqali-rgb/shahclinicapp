import nodemailer from "nodemailer";

/**
 * Gmail SMTP mailer. Set these in .env.local (and in Vercel env vars):
 *   EMAIL_USER  — Gmail address (e.g. shahclinic@gmail.com)
 *   EMAIL_PASS  — Gmail App Password (16 chars, NOT the normal Gmail password)
 *   ADMIN_EMAIL — where contact-form notifications go (defaults to EMAIL_USER)
 */

export const ADMIN_EMAIL = process.env.ADMIN_EMAIL || process.env.EMAIL_USER || "";

export function getTransporter() {
  const user = process.env.EMAIL_USER;
  const pass = process.env.EMAIL_PASS;
  if (!user || !pass) {
    throw new Error("Email is not configured. Add EMAIL_USER and EMAIL_PASS to .env.local.");
  }
  return nodemailer.createTransport({
    service: "gmail",
    auth: { user, pass },
  });
}

const esc = (s = "") =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

/** Send the 6-digit login OTP to the customer. */
export async function sendOtpEmail(to, code) {
  const transporter = getTransporter();
  await transporter.sendMail({
    from: `"Shah Clinic & Medical Store" <${process.env.EMAIL_USER}>`,
    to,
    subject: `Your Shah Clinic login code: ${code}`,
    html: `
      <div style="font-family: Arial, Helvetica, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 16px;">
        <h2 style="color: #0f766e; margin: 0 0 8px;">Shah Clinic &amp; Medical Store</h2>
        <p style="color: #334155;">Use this code to verify your email and continue:</p>
        <p style="font-size: 34px; font-weight: 800; letter-spacing: 8px; color: #0f172a; margin: 16px 0;">${code}</p>
        <p style="color: #64748b; font-size: 13px;">This code is valid for 10 minutes. Do not share it with anyone.</p>
        <p style="color: #94a3b8; font-size: 12px;">If you did not request this code, you can ignore this email.</p>
      </div>`,
  });
}

/** Notify the admin about a new customer message / enquiry. */
export async function sendAdminNotificationEmail(message) {
  const transporter = getTransporter();
  const to = ADMIN_EMAIL || process.env.EMAIL_USER;
  await transporter.sendMail({
    from: `"Shah Clinic Website" <${process.env.EMAIL_USER}>`,
    to,
    replyTo: message.email,
    subject: `New message from ${message.name} — ${message.subject || "Website Enquiry"}`,
    html: `
      <div style="font-family: Arial, Helvetica, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 16px;">
        <h2 style="color: #0f766e; margin: 0 0 12px;">New Customer Message</h2>
        <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
          <tr><td style="padding: 6px 0; color: #64748b; width: 110px;">Name:</td><td style="color: #0f172a; font-weight: 700;">${esc(message.name)}</td></tr>
          <tr><td style="padding: 6px 0; color: #64748b;">Email:</td><td><a href="mailto:${esc(message.email)}" style="color: #0f766e;">${esc(message.email)}</a></td></tr>
          <tr><td style="padding: 6px 0; color: #64748b;">Phone:</td><td style="color: #0f172a;">${esc(message.phone || "—")}</td></tr>
          <tr><td style="padding: 6px 0; color: #64748b;">Type:</td><td style="color: #0f172a;">${esc(message.type || "other")}</td></tr>
          <tr><td style="padding: 6px 0; color: #64748b;">Subject:</td><td style="color: #0f172a;">${esc(message.subject || "—")}</td></tr>
        </table>
        <div style="margin-top: 14px; padding: 14px; background: #f8fafc; border-radius: 10px; color: #0f172a; line-height: 1.6; white-space: pre-wrap;">${esc(message.message)}</div>
        <p style="margin-top: 16px; color: #64748b; font-size: 13px;">Reply from the dashboard → <strong>Messages</strong> page. Your reply will be emailed directly to the customer.</p>
      </div>`,
  });
}

/** Send the admin's reply to the customer. */
export async function sendReplyEmail(to, customerName, originalMessage, reply) {
  const transporter = getTransporter();
  await transporter.sendMail({
    from: `"Shah Clinic & Medical Store" <${process.env.EMAIL_USER}>`,
    to,
    subject: "Reply from Shah Clinic & Medical Store",
    html: `
      <div style="font-family: Arial, Helvetica, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 16px;">
        <h2 style="color: #0f766e; margin: 0 0 12px;">Shah Clinic &amp; Medical Store</h2>
        <p style="color: #334155;">Hello <strong>${esc(customerName || "there")}</strong>,</p>
        <div style="margin: 12px 0; padding: 14px; background: #f0fdfa; border-left: 4px solid #0f766e; border-radius: 8px; color: #0f172a; line-height: 1.6; white-space: pre-wrap;">${esc(reply)}</div>
        <hr style="border: 0; border-top: 1px dashed #cbd5e1; margin: 18px 0;" />
        <p style="color: #64748b; font-size: 13px; margin: 0 0 4px;"><strong>Your original message:</strong></p>
        <p style="color: #64748b; font-size: 13px; line-height: 1.6; white-space: pre-wrap; margin: 0;">${esc(originalMessage)}</p>
        <p style="color: #94a3b8; font-size: 12px; margin-top: 18px;">Shah Clinic &amp; Medical Store — Clinic &amp; Medical Store</p>
      </div>`,
  });
}
