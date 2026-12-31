EXCELLENT SYSTEMS SOLUTIONS — CLOUDFLARE PAGES DEPLOYMENT
========================================================

CONTENTS
- index.html: responsive website; company logo is embedded in the page.
- functions/api/contact.js: serverless contact-form endpoint.
- _headers: basic browser security headers and static asset caching.
- robots.txt and sitemap.xml: basic search-engine discovery files.
- assets/favicon.png: browser tab icon.

DEPLOY THE WEBSITE (RECOMMENDED: WRANGLER CLI)
The contact form has a Cloudflare Pages Function. Dashboard drag-and-drop deployments do not compile the /functions folder, so deploy this package with Wrangler or connect it to a Git repository. For the simplest command-line route:

1. Install Node.js (LTS) on your computer if it is not already installed.
2. Extract this ZIP to a folder, then open Command Prompt / PowerShell inside the extracted ess-production folder (the folder containing index.html and the functions folder).
3. Run:
   npx wrangler login
4. Create a Pages project (choose a project name such as excellent-systems-solutions):
   npx wrangler pages project create excellent-systems-solutions
5. Deploy the current folder:
   npx wrangler pages deploy . --project-name=excellent-systems-solutions
6. Cloudflare will show a pages.dev preview URL. Open it and test the responsive layout, navigation, phone link and WhatsApp link.
7. In Cloudflare Dashboard > Workers & Pages > your Pages project > Custom domains, add www.ess01.com and optionally www.ess01.com. Follow Cloudflare's DNS prompts and choose one preferred canonical hostname.

You can also use Git integration instead of Wrangler. Put this folder in a GitHub repository and connect it to a Pages project; configure the root directory as the project root and no build command is needed for this plain HTML site. Keep the /functions directory at the project root.

ENABLE THE CONTACT FORM (ONE-TIME CONFIGURATION)
The form uses a Cloudflare Pages Function and Resend to deliver enquiries by email. The function is included, but email delivery will not work until the following settings are added.

A. Create/verify a sending domain in Resend (https://resend.com/) and add the DNS records Resend provides to your Cloudflare DNS zone.
B. Create a Resend API key.
C. Add these as encrypted secrets using Cloudflare Dashboard > Workers & Pages > your Pages project > Settings > Variables and Secrets, or run the Wrangler commands below from the project folder:
   RESEND_API_KEY = your Resend API key
   CONTACT_FROM = Excellent Systems Solutions <website@YOUR-VERIFIED-DOMAIN>
   CONTACT_TO = Olakunleolaleye.e@gmail.com

   npx wrangler pages secret put RESEND_API_KEY --project-name=excellent-systems-solutions
   npx wrangler pages secret put CONTACT_FROM --project-name=excellent-systems-solutions
   npx wrangler pages secret put CONTACT_TO --project-name=excellent-systems-solutions

D. Redeploy the project after adding the function and configuration. Submit a test enquiry and confirm it arrives in the inbox.

IMPORTANT
- Replace website@YOUR-VERIFIED-DOMAIN with a sender address on the domain you verified in Resend. Do not paste your API key into the HTML or share it publicly.
- The form does not store enquiries in a database; it emails them to CONTACT_TO.
- Add a Cloudflare rate-limiting rule for POST /api/contact to reduce automated spam. The honeypot field is an additional basic anti-spam measure, not a substitute for rate limiting or CAPTCHA if spam becomes a problem.
- The canonical URL and sitemap currently use https://www.ess01.com/. If you choose the non-www hostname, update the canonical and sitemap URLs to match.
- Check that the domain is active and DNS is correctly configured before announcing the site.

LOCAL PREVIEW
Open index.html in a browser for a visual-only preview. To test the enquiry form locally, install/use Wrangler and run: npx wrangler pages dev . The serverless email delivery still requires the Resend secrets above.
