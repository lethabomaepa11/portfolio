import { json } from '@sveltejs/kit';
import { env } from '$env/dynamic/private';
import { rateLimit } from '$lib/rateLimiter.js';

const OWNER_EMAIL = 'lethabomaepa11@gmail.com';
const BREVO_API_KEY = env.BREVO_API_KEY;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const escapeHtml = (value) =>
	String(value ?? '')
		.replaceAll('&', '&amp;')
		.replaceAll('<', '&lt;')
		.replaceAll('>', '&gt;')
		.replaceAll('"', '&quot;')
		.replaceAll("'", '&#039;');

const template = ({ heading, body }) => `<!doctype html>
<html lang="en"><body style="margin:0;background:#f3f4f6;padding:32px;font-family:Arial,sans-serif;color:#111827">
<main style="max-width:620px;margin:auto;background:#fff;border-radius:14px;padding:28px;border:1px solid #e5e7eb">
<p style="font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:#0369a1">Lethabo Maepa · Software Engineer</p>
<h1 style="font-size:24px;margin:12px 0">${heading}</h1>
<div style="white-space:pre-wrap;line-height:1.65;color:#374151">${body}</div>
</main></body></html>`;

const sendEmail = async ({ to, subject, htmlContent, replyTo }) => {
	const response = await fetch('https://api.brevo.com/v3/smtp/email', {
		method: 'POST',
		headers: { 'Content-Type': 'application/json', 'api-key': BREVO_API_KEY },
		body: JSON.stringify({
			sender: { email: OWNER_EMAIL, name: 'Lethabo Maepa' },
			to: [{ email: to }],
			replyTo,
			subject,
			htmlContent
		})
	});
	return response.ok;
};

export const POST = async ({ request, getClientAddress }) => {
	const address = getClientAddress();
	if (!rateLimit(`contact:${address}`, { requests: 3, windowMinutes: 30 })) {
		return json(
			{ success: false, error: 'Too many messages. Please try again later.' },
			{ status: 429 }
		);
	}

	let payload;
	try {
		payload = (await request.json())?.data ?? {};
	} catch {
		return json({ success: false, error: 'Invalid request.' }, { status: 400 });
	}

	const name = String(payload.name ?? '')
		.trim()
		.slice(0, 80);
	const email = String(payload.email ?? '')
		.trim()
		.toLowerCase()
		.slice(0, 160);
	const message = String(payload.message ?? '')
		.trim()
		.slice(0, 4000);
	if (!name || !EMAIL_PATTERN.test(email) || message.length < 10) {
		return json(
			{ success: false, error: 'Please provide a valid name, email, and message.' },
			{ status: 400 }
		);
	}

	const safeName = escapeHtml(name);
	const safeEmail = escapeHtml(email);
	const safeMessage = escapeHtml(message);
	const ownerSent = await sendEmail({
		to: OWNER_EMAIL,
		replyTo: { email, name },
		subject: `Portfolio enquiry from ${name}`,
		htmlContent: template({
			heading: `New message from ${safeName}`,
			body: `<strong>Reply to:</strong> ${safeEmail}<br><br>${safeMessage}`
		})
	});

	if (!ownerSent) {
		return json({ success: false, error: 'Unable to send message right now.' }, { status: 502 });
	}

	await sendEmail({
		to: email,
		subject: 'Your message reached Lethabo',
		htmlContent: template({
			heading: `Thanks for reaching out, ${safeName}`,
			body: 'I have received your message and will get back to you as soon as possible.'
		})
	});

	return json({ success: true });
};
