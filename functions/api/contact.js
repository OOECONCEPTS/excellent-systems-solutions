const json = (body, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
  },
});

const clean = (value, max) => String(value ?? "").trim().slice(0, max);
const escapeHtml = (value) => value.replace(/[&<>"']/g, (char) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
}[char]));

export async function onRequestPost({ request, env }) {
  if (!request.headers.get("content-type")?.includes("application/json")) {
    return json({ error: "Unsupported request format." }, 415);
  }

  let payload;
  try {
    const raw = await request.text();
    if (raw.length > 12000) return json({ error: "Your message is too large." }, 413);
    payload = JSON.parse(raw);
  } catch {
    return json({ error: "Please submit a valid enquiry." }, 400);
  }

  // Quietly accept honeypot submissions without sending mail.
  if (clean(payload.companyWebsite, 200)) return json({ ok: true });

  const name = clean(payload.name, 100);
  const email = clean(payload.email, 160);
  const phone = clean(payload.phone, 40);
  const service = clean(payload.service, 100);
  const message = clean(payload.message, 3000);
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!name || !email || !service || !message) {
    return json({ error: "Please complete all required fields." }, 400);
  }
  if (!emailPattern.test(email)) return json({ error: "Please enter a valid email address." }, 400);
  if (!env.RESEND_API_KEY || !env.CONTACT_FROM) {
    return json({ error: "The enquiry service is not configured yet. Please contact us by WhatsApp or email." }, 503);
  }

  const to = env.CONTACT_TO || "Olakunleolaleye.e@gmail.com";
  const subject = `Website enquiry: ${service}`;
  const html = `
    <h2>New website enquiry</h2>
    <p><strong>Name:</strong> ${escapeHtml(name)}</p>
    <p><strong>Email:</strong> ${escapeHtml(email)}</p>
    <p><strong>Phone:</strong> ${escapeHtml(phone || "Not provided")}</p>
    <p><strong>Service:</strong> ${escapeHtml(service)}</p>
    <p><strong>Message:</strong></p>
    <p>${escapeHtml(message).replace(/\n/g, "<br>")}</p>
  `;

  try {
    const mailResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: env.CONTACT_FROM,
        to: [to],
        reply_to: email,
        subject,
        html,
      }),
    });
    if (!mailResponse.ok) {
      return json({ error: "We could not deliver your enquiry right now. Please try WhatsApp or email." }, 502);
    }
    return json({ ok: true });
  } catch {
    return json({ error: "A temporary error occurred. Please try again or contact us directly." }, 502);
  }
}
