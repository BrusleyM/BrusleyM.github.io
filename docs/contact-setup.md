# Contact form setup

The site stays on GitHub Pages. One Netlify Function (`netlify/functions/contact.mts`) receives the form and sends two emails through Resend: your copy of the message, with the visitor as reply-to, and a fixed confirmation to the visitor.

The form is hidden until step 4 is done.

## 1. Create a send-only Resend key

1. Resend > API Keys > Create API Key.
2. Name `portfolio-contact`, permission **Sending access**, domain `mail.neoxr.co.za`.
3. Copy the key once. Do not reuse the key of another product, and never put it in this repository.

## 2. Create the Netlify site

1. Netlify > Add new project > Import an existing project > GitHub > `BrusleyM/BrusleyM.github.io`, branch `main`.
2. Leave the build settings as detected: `netlify.toml` already sets them. Nothing of the website is published there, only the function.
3. Under Project configuration > Build & deploy > Branches and deploy contexts, turn **Deploy Previews** off and deploy only `main`. The repository is public, and previews would run other people's pull requests next to your key.

## 3. Set the environment variables

Project configuration > Environment variables. Add each one for the **Production** context only, and mark the key as secret.

| Name | Value |
| --- | --- |
| `RESEND_API_KEY` | the key from step 1 |
| `CONTACT_TO` | the address that should receive enquiries |
| `CONTACT_FROM` | `Brusley <contact@mail.neoxr.co.za>` |

Then Deploys > Trigger deploy, so the function reads them.

## 4. Turn the form on

In `src/data/site.ts` set `formEndpoint` to `https://YOUR-PROJECT.netlify.app/api/contact`, commit, and merge to `main`.

## 5. Check it

1. Send a message from https://brusleym.github.io with an address you can read. Expect your copy, a confirmation, and replying to your copy should address the visitor.
2. This must answer `403`:

```bash
curl -i -X POST https://YOUR-PROJECT.netlify.app/api/contact -H 'Content-Type: application/json' -d '{}'
```

3. Netlify > Blobs should show a `contact-limits` store after the first message. If sending answers `503`, read the function log: it names the failing part and never contains messages or addresses. If it keeps saying `contact-usage-store-failed`, delete the entry in the `contact-limits` store and try again.
4. Send six messages within a day from one connection: the sixth must be refused.

## Limits

Set in `netlify/contact/quota.ts`, counted per UTC day and stored in Netlify Blobs:

- 40 emails in total, of which at most 20 confirmations. Resend's free allowance may be shared with another product.
- 5 messages per connection in 24 hours.
- 1 confirmation per mailbox, and 1 per connection, in 24 hours.
- Netlify also limits each connection to 10 requests a minute before the function runs.

Only keyed fingerprints of connections and mailboxes are stored. Changing the Resend key resets them.

## If it is being abused

Clear `formEndpoint` in `src/data/site.ts` to hide the form, and delete the Resend key to stop all sending at once.
