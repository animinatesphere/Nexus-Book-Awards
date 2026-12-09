import { config } from './config.js';

/*
 * Email-safe HTML: table layout + inline styles (Gmail/Outlook ignore <style> and flexbox).
 * Every template returns { subject, html, text } — the plain-text part helps deliverability.
 */

const esc = (s = '') =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/** The person who filled in the form: an agent or publisher when they submitted for the author. */
const greetName = (s) => s.submitter_name || s.author_name;

export const money = (cents, currency = 'USD') =>
  new Intl.NumberFormat(currency === 'NGN' ? 'en-NG' : 'en-US', {
    style: 'currency',
    currency,
    // ₦20,000 rather than NGN 20,000.00; dollars keep their cents ($53.40)
    minimumFractionDigits: currency === 'NGN' && cents % 100 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(cents / 100);

function layout({ preheader, heading, body, unsubscribeUrl }) {
  return `<!doctype html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(heading)}</title></head>
<body style="margin:0;padding:0;background:#FAF8F4;font-family:Arial,Helvetica,sans-serif;color:#111827;">
<span style="display:none;max-height:0;overflow:hidden;opacity:0;">${esc(preheader)}</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#FAF8F4;padding:32px 12px;">
<tr><td align="center">
  <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #ece6d8;">
    <tr><td style="background:#0B1C2D;padding:28px 32px;text-align:center;">
      <img src="${config.appUrl}/images/logo/logo-192.png" width="96" height="96" alt="Nexus Book Awards" style="display:block;margin:0 auto 10px;width:96px;height:96px;">
      <div style="font-family:Georgia,'Times New Roman',serif;font-size:26px;font-weight:bold;color:#ffffff;letter-spacing:2px;">NEXUS</div>
      <div style="font-size:11px;letter-spacing:4px;color:#E2BE53;text-transform:uppercase;margin-top:4px;">Book Awards</div>
    </td></tr>
    <tr><td style="height:4px;background:#C59B27;"></td></tr>
    <tr><td style="padding:32px;">
      <h1 style="font-family:Georgia,'Times New Roman',serif;font-size:26px;line-height:1.25;color:#0B1C2D;margin:0 0 16px;">${esc(heading)}</h1>
      ${body}
    </td></tr>
    <tr><td style="background:#F1ECE1;padding:20px 32px;font-size:12px;color:#6b7280;text-align:center;line-height:1.6;">
      Nexus Book Awards · Celebrating Literary Excellence<br>
      Questions? Reply to this email or write to <a href="mailto:submission@nexusbookawards.com" style="color:#9E7918;">submission@nexusbookawards.com</a>
      ${unsubscribeUrl ? `<br><a href="${esc(unsubscribeUrl)}" style="color:#6b7280;">Unsubscribe from the newsletter</a>` : ''}
    </td></tr>
  </table>
</td></tr></table>
</body></html>`;
}

const p = (html) => `<p style="font-size:15px;line-height:1.6;margin:0 0 14px;color:#374151;">${html}</p>`;

function detailsTable(rows) {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #ece6d8;border-radius:10px;margin:18px 0;border-collapse:separate;">
${rows
  .filter(([, v]) => v !== undefined && v !== null && v !== '')
  .map(
    ([k, v], i) => `<tr>
  <td style="padding:10px 14px;font-size:12px;text-transform:uppercase;letter-spacing:1px;color:#9E7918;font-weight:bold;width:38%;vertical-align:top;${i ? 'border-top:1px solid #f1ece1;' : ''}">${esc(k)}</td>
  <td style="padding:10px 14px;font-size:14px;color:#0B1C2D;vertical-align:top;${i ? 'border-top:1px solid #f1ece1;' : ''}">${v}</td>
</tr>`
  )
  .join('')}
</table>`;
}

const button = (href, label) =>
  `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:22px 0;"><tr><td style="background:#C59B27;border-radius:999px;">
<a href="${esc(href)}" style="display:inline-block;padding:13px 28px;font-size:13px;font-weight:bold;letter-spacing:1px;text-transform:uppercase;color:#0B1C2D;text-decoration:none;">${esc(label)}</a>
</td></tr></table>`;

const categoryList = (cats) => cats.map((c) => esc(c)).join('<br>');

/* ── Author: "we received your entry" ── */
export function authorConfirmation(s) {
  const subject = `Entry received: “${s.book_title}” (${s.reference})`;
  const paid = s.payment_status === 'paid';
  const html = layout({
    preheader: `Thank you for entering the Nexus Book Awards. Your reference is ${s.reference}.`,
    heading: `Thank you, ${greetName(s).split(' ')[0]}. Your entry is in.`,
    body: [
      p(`We’ve received your nomination for <strong>“${esc(s.book_title)}”</strong>. Please keep your entry reference for any correspondence with us.`),
      detailsTable([
        ['Reference', `<strong>${esc(s.reference)}</strong>`],
        ['Book', esc(s.book_title)],
        ['Categories', categoryList(s.categories)],
        ['Magazine cycle', esc(s.edition_target)],
        ['Total', `${money(s.total_cents, s.currency)} (${s.categories.length} × ${money(s.fee_per_entry_cents, s.currency)})`],
        ['Payment', paid ? 'Received, thank you' : 'Pending'],
      ]),
      paid
        ? ''
        : p(`<strong>Payment pending.</strong> If you didn’t finish checkout, reply to this email and we’ll send you a payment link, or follow the manual payment instructions on our website.`),
      `<h2 style="font-family:Georgia,serif;font-size:19px;color:#0B1C2D;margin:24px 0 8px;">What happens next</h2>`,
      `<ol style="padding-left:20px;margin:0 0 14px;font-size:14px;line-height:1.7;color:#374151;">
        <li><strong>Check-in</strong> — our team processes entries manually within a few business days.</li>
        <li><strong>Initial screening</strong> — if your book is declined at this stage, your fee is refunded in full.</li>
        <li><strong>Judging</strong> — our panel reviews your book over 3–4 weeks.</li>
        <li><strong>Decision</strong> — you’ll get an email with a summary report and three selected judge comments.</li>
      </ol>`,
      p(`Please add <a href="mailto:submission@nexusbookawards.com" style="color:#9E7918;">submission@nexusbookawards.com</a> to your contacts so our updates don’t land in spam.`),
      button(`${config.appUrl}/guidelines`, 'Read the guidelines'),
    ].join(''),
  });
  const text = `Thank you, ${greetName(s)}. We've received your nomination for "${s.book_title}".

Reference: ${s.reference}
Categories: ${s.categories.join('; ')}
Magazine cycle: ${s.edition_target}
Total: ${money(s.total_cents, s.currency)}
Payment: ${paid ? 'received' : 'pending'}

What happens next:
1. Check-in within a few business days.
2. Initial screening (full refund if declined at this stage).
3. Judging over 3-4 weeks.
4. Decision email with a summary report and three judge comments.

Questions? Reply to this email or write to submission@nexusbookawards.com`;
  return { subject, html, text };
}

/* ── Admin: "new entry" ── */
export function adminNewSubmission(s, files = []) {
  const subject = `New entry ${s.reference}: “${s.book_title}” by ${s.author_name} (${s.categories.length} ${s.categories.length === 1 ? 'category' : 'categories'})`;
  const adminLink = `${config.appUrl}/admin/submissions/${s.id}`;
  const html = layout({
    preheader: `${s.author_name} entered “${s.book_title}” in ${s.categories.length} categories.`,
    heading: 'New book entry received',
    body: [
      detailsTable([
        ['Reference', `<strong>${esc(s.reference)}</strong>`],
        ['Author', esc(s.author_name) + (s.pen_name ? ` (pen name: ${esc(s.pen_name)})` : '')],
        ['Submitted by', s.submitter_relationship && s.submitter_relationship !== 'author'
          ? `${esc(s.submitter_name || '')} (${esc(s.submitter_relationship)})` : 'The author'],
        ['Email', `<a href="mailto:${esc(s.email)}" style="color:#9E7918;">${esc(s.email)}</a>`],
        ['Phone', esc(s.phone || '')],
        ['Book', esc(s.book_title) + (s.subtitle ? `: ${esc(s.subtitle)}` : '')],
        ['Publishing path', esc(s.publisher_type)],
        ['Copyright year', String(s.copyright_year)],
        ['ISBN', esc(s.isbn || '')],
        ['Categories', categoryList(s.categories)],
        ['Magazine cycle', esc(s.edition_target)],
        ['Total', money(s.total_cents, s.currency)],
        ['Payment', esc(s.payment_status)],
        ['Audiobook', s.is_audiobook ? `Yes, gift code: ${esc(s.audiobook_gift_code || '')}` : 'No'],
        ['Website & socials', Object.entries(s.social_links || {}).map(([k, u]) => `${esc(k)}: <a href="${esc(u)}" style="color:#9E7918;">${esc(u)}</a>`).join('<br>')],
        ['Public page consent', s.consent_public_page ? 'Yes' : 'No'],
        ['Files', files.length ? files.map((f) => `${esc(f.kind)}: ${esc(f.filename)}`).join('<br>') : 'None uploaded'],
      ]),
      button(adminLink, 'Open in admin'),
    ].join(''),
  });
  const text = `New entry ${s.reference}
Author: ${s.author_name} <${s.email}>
Book: ${s.book_title}
Categories: ${s.categories.join('; ')}
Total: ${money(s.total_cents, s.currency)} — payment ${s.payment_status}
Open in admin: ${adminLink}`;
  return { subject, html, text };
}

/* ── Author + admin: payment confirmed ── */
export function paymentReceived(s) {
  const subject = `Payment received for “${s.book_title}” (${s.reference})`;
  const html = layout({
    preheader: `We've received your payment of ${money(s.total_cents, s.currency)}.`,
    heading: 'Payment received',
    body: [
      p(`Thank you. We’ve received your payment for <strong>“${esc(s.book_title)}”</strong>. Your entry now moves to check-in and initial screening.`),
      detailsTable([
        ['Reference', `<strong>${esc(s.reference)}</strong>`],
        ['Amount', money(s.total_cents, s.currency)],
        ['Categories', categoryList(s.categories)],
      ]),
    ].join(''),
  });
  const text = `Payment received for "${s.book_title}" (${s.reference}): ${money(s.total_cents, s.currency)}.`;
  return { subject, html, text };
}

/* ── Author: status update sent from the admin ── */
const STATUS_COPY = {
  screening: ['Your book is in initial screening', 'Your entry has been checked in and is now in initial screening.'],
  judging: ['Your book is with our judges', 'Good news: your book passed initial screening and has been assigned to our judging panel. Reviews take 3–4 weeks.'],
  gold: ['Congratulations: Gold Medalist!', 'We’re delighted to tell you that your book has been awarded a <strong>Gold Medal</strong>. Your summary report and medalist packet will follow.'],
  silver: ['Congratulations: Silver Medalist!', 'We’re delighted to tell you that your book has been awarded a <strong>Silver Medal</strong>. Your summary report and medalist packet will follow.'],
  bronze: ['Congratulations: Bronze Medalist!', 'We’re delighted to tell you that your book has been awarded a <strong>Bronze Medal</strong>. Your summary report and medalist packet will follow.'],
  not_awarded: ['Your Nexus Book Awards decision', 'Thank you for entering. After careful review, your book was not selected for a medal this cycle. Your summary report with the judges’ ratings and comments is below or will follow shortly.'],
  declined: ['Update on your entry', 'Thank you for entering. Your book did not meet our initial screening criteria, so your processing fee will be refunded in full.'],
};

const MEDAL_IMAGE = { gold: 'gold', silver: 'silver', bronze: 'bronze' };

export function statusUpdate(s, status, message) {
  const [title, intro] = STATUS_COPY[status] || ['Update on your entry', 'There’s an update on your entry.'];
  const medal = MEDAL_IMAGE[status];
  const seal = medal
    ? `<div style="text-align:center;margin:4px 0 18px;"><img src="${config.appUrl}/images/medals/${medal}-email.png" width="160" height="160" alt="Nexus Book Award ${medal} seal" style="display:inline-block;width:160px;height:160px;"></div>`
    : '';
  const subject = `${title} — “${s.book_title}” (${s.reference})`;
  const html = layout({
    preheader: title,
    heading: title,
    body: [
      seal,
      p(`Dear ${esc(greetName(s))},`),
      p(intro),
      message ? `<div style="border-left:3px solid #C59B27;padding:6px 14px;margin:16px 0;font-size:15px;line-height:1.6;color:#374151;white-space:pre-line;">${esc(message)}</div>` : '',
      detailsTable([
        ['Reference', esc(s.reference)],
        ['Book', esc(s.book_title)],
      ]),
    ].join(''),
  });
  const text = `Dear ${greetName(s)},\n\n${intro.replace(/<[^>]+>/g, '')}\n\n${message || ''}\n\nReference: ${s.reference}`;
  return { subject, html, text };
}

/* ── Author: public book page is live ── */
export function bookPagePublished(s) {
  const bookUrl = `${config.appUrl}/books/${s.book_slug}`;
  const authorUrl = `${config.appUrl}/authors/${s.author_slug}`;
  const subject = `Your book page is live: “${s.book_title}”`;
  const html = layout({
    preheader: 'Your permanent book and author pages are now on the Nexus Book Awards website.',
    heading: 'Your book page is live',
    body: [
      p(`Dear ${esc(greetName(s))},`),
      p(`Your permanent book page for <strong>“${esc(s.book_title)}”</strong> and your author page are now published on the Nexus Book Awards website. Share them with your readers, on social media and in your press kit.`),
      button(bookUrl, 'View your book page'),
      p(`Your author page: <a href="${esc(authorUrl)}" style="color:#9E7918;">${esc(authorUrl)}</a>`),
      p('If anything needs correcting, just reply to this email.'),
    ].join(''),
  });
  const text = `Dear ${greetName(s)},\n\nYour book page for "${s.book_title}" is now live: ${bookUrl}\nYour author page: ${authorUrl}\n\nIf anything needs correcting, reply to this email.`;
  return { subject, html, text };
}

/* ── Contact form ── */
export function adminContactMessage(m) {
  return {
    subject: `Website inquiry: ${m.subject}`,
    html: layout({
      preheader: `${m.name} sent a message`,
      heading: 'New website inquiry',
      body: [
        detailsTable([
          ['From', `${esc(m.name)} &lt;<a href="mailto:${esc(m.email)}" style="color:#9E7918;">${esc(m.email)}</a>&gt;`],
          ['Subject', esc(m.subject)],
        ]),
        `<div style="font-size:15px;line-height:1.6;color:#374151;white-space:pre-line;">${esc(m.message)}</div>`,
      ].join(''),
    }),
    text: `From: ${m.name} <${m.email}>\nSubject: ${m.subject}\n\n${m.message}`,
  };
}

/* Sent right after someone joins the newsletter. */
export function newsletterWelcome({ name, unsubscribeUrl }) {
  const first = name ? name.trim().split(/\s+/)[0] : '';
  return {
    subject: 'Welcome to the Nexus Book Awards newsletter',
    html: layout({
      preheader: 'Deadlines, winners and Alákọ̀wé features, a few times a year.',
      heading: first ? `Welcome, ${first}!` : 'Welcome to the Nexus newsletter!',
      unsubscribeUrl,
      body: [
        p('Thank you for subscribing. Here’s what you can expect from us, a few times a year:'),
        p('• <strong>Entry deadline reminders</strong>, so you never miss a magazine cycle<br>'
          + '• <strong>Medalist announcements</strong> and the books that won<br>'
          + '• <strong>Alákọ̀wé Magazine</strong> and <strong>Book Show</strong> features<br>'
          + '• Tips for authors on getting books noticed'),
        button(`${config.appUrl}/medalists`, 'See this year’s medalists'),
        p('<span style="font-size:13px;color:#6b7280;">You can unsubscribe at any time with the link at the bottom of every email.</span>'),
      ].join(''),
    }),
    text: `${first ? `Welcome, ${first}!` : 'Welcome!'} Thank you for subscribing to the Nexus Book Awards newsletter. `
      + `Expect entry deadline reminders, medalist announcements and Alákọ̀wé features a few times a year.\n\n`
      + `See the medalists: ${config.appUrl}/medalists\n\nUnsubscribe: ${unsubscribeUrl}`,
  };
}

export function contactAutoReply(m) {
  return {
    subject: 'We received your message — Nexus Book Awards',
    html: layout({
      preheader: 'Thanks for getting in touch.',
      heading: `Thanks, ${m.name.split(' ')[0]}. We got your message.`,
      body: [
        p('Our submissions team will reply within a few business days.'),
        detailsTable([['Your subject', esc(m.subject)]]),
      ].join(''),
    }),
    text: `Thanks, ${m.name}. We received your message ("${m.subject}") and will reply within a few business days.`,
  };
}
