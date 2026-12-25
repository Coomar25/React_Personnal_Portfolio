# Contact form Worker

The site is hosted on Netlify, which forwards `/api/contact` to this Worker (see `public/_redirects`). The Worker emails each message to Kumar through Cloudflare Email Routing.

## One-time setup in Cloudflare

`kumarchaudhary.com.np` already uses Cloudflare DNS, so nothing about the site's hosting has to change.

1. Turn on Email Routing for the domain. This adds MX records, so check first if the domain already receives email somewhere else.
2. In Email Routing, add `kumarbhetwal25@gmail.com` as a destination address and click the link in the verification email.

## Deploy

```sh
cd contact-worker
npm install
npx wrangler login
npm run deploy
```

The first deploy creates `contact-api.kumarchaudhary.com.np`. Deploy this before publishing the site, because the form depends on it.

## Local development

Run `npm run dev` here and `npm start` in the project root. The React dev server forwards `/api/contact` to the Worker, and Wrangler writes the email to a local file instead of sending it.

To receive messages at another address, verify it in Email Routing, then change it in both places in `wrangler.jsonc`.
