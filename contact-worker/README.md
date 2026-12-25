# Contact form Worker

The site is hosted on Netlify, which forwards `/api/contact` to this Worker (see `public/_redirects`). The Worker emails each message to the address in its `TO_ADDRESS` secret through Cloudflare Email Routing.

## One-time setup in Cloudflare

`kumarchaudhary.com.np` already uses Cloudflare DNS, so nothing about the site's hosting has to change.

1. Turn on Email Routing for the domain. This adds MX records, so check first if the domain already receives email somewhere else.
2. In Email Routing, add the inbox that should receive messages as a destination address and click the link in the verification email.

## Deploy

```sh
cd contact-worker
npm install
npx wrangler login
npm run deploy
npx wrangler secret put TO_ADDRESS   # first time only: the verified inbox
```

The first deploy creates `contact-api.kumarchaudhary.com.np`. Deploy this before publishing the site, because the form depends on it.

## Local development

Run `npm run dev` here and `npm start` in the project root. The React dev server forwards `/api/contact` to the Worker, and Wrangler writes the email to a local file instead of sending it. Put `TO_ADDRESS=you@example.com` in `contact-worker/.dev.vars` first.

To receive messages at another address, verify it in Email Routing, then run `npx wrangler secret put TO_ADDRESS` again.
