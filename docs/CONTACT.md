# Contact delivery

Inquiries are configured for `info@otium.group` through the FormSubmit AJAX endpoint in `data/site.js`. This configuration also controls the contact page's displayed address and the direct email link shown after a delivery failure.

## How the form is connected

1. The contact page loads `data/site.js`, `js/main.js` and `js/contact.js`.
2. `js/main.js` displays `OTIUM_SITE.email` as a clickable email address.
3. `js/contact.js` validates the visitor's fields and sends a JSON POST to `https://formsubmit.co/ajax/info@otium.group` using Fetch. There are no SMTP credentials or email-server connections in the browser.
4. FormSubmit delivers the notification to the verified recipient. The subject includes the inquiry type; the payload includes the visitor's language and page URL.
5. The visitor's `email` field supplies the reply-to address. It must remain the visitor's address so replying to an inquiry reaches that visitor.

Changing the recipient does not configure a custom From address. The owner plans to make `info@otium.group` an alias of Sam's primary Spacemail mailbox. Confirm the primary mailbox spelling before configuring authentication: the website domain is `otium.group`, not `otuim.group`. Sign in using the primary mailbox, then select the alias as the From address for replies. Automated notifications or acknowledgements that must be sent from this address require a server-side sender authenticated with the mailbox provider or a verified transactional email service. Do not put mailbox passwords or mail API keys in public site files.

## Planned authenticated delivery

The recipient change below is an interim FormSubmit configuration, not a completed sender migration. To meet the requested Otium sender identity:

1. Confirm the primary mailbox and create its `info@otium.group` alias in Spacemail Manager. Verify receiving and sending with that alias first.
2. Add a server-side contact endpoint in this existing Vercel project, with input validation and abuse protection. Authenticate to Spacemail SMTP as the primary mailbox; use `Otium <info@otium.group>` as From, `info@otium.group` as the notification recipient, and the visitor's validated address as Reply-To.
3. If an automatic visitor acknowledgement is required, send it separately from the same Otium alias with Reply-To set to `info@otium.group`. Preserve the selected language.
4. Store SMTP authentication only in server-side deployment environment variables. Enter the password securely in the hosting settings, never in chat, Git, or browser configuration. This requires owner setup; the repository currently has no authenticated mail endpoint or SMTP environment-variable integration.
5. Point the browser form at the new endpoint after implementation and validation. Test deployed receipt, reply behavior, sender headers and spam placement before retiring FormSubmit.

No authenticated endpoint or automatic acknowledgement has been implemented as part of the recipient-only change.

## Required activation

1. Confirm that `info@otium.group` is a working alias: receive an email from another account in its primary mailbox and reply using From `info@otium.group`.
2. Publish the reviewed recipient change to the existing GitHub/Vercel deployment.
3. Submit a clearly marked test inquiry from `https://www.otium.group/contact/` using an email address you control.
4. Open the `info@otium.group` inbox and spam folder, find FormSubmit's activation email and follow its confirmation link. Changing the recipient requires activation again. Repeat only if FormSubmit requests activation for another hosting origin.
5. Submit a second test inquiry and verify it actually arrives in the client mailbox.
6. Reply from that mailbox. Check that the outgoing From address is `info@otium.group` and the recipient is the visitor's address.

Browser tests intercept delivery responses and do not establish inbox delivery, mailbox ownership or activation. No test emails are sent by those checks.

## Client mailbox access

A read-only public MX lookup during the migration pointed `otium.group` to `mx1.spacemail.com` and `mx2.spacemail.com`. This indicates Spacemail handles incoming mail; it does not prove the individual `info` mailbox exists or that it can send.

In the domain owner's Spaceship account, open Launchpad > Spacemail Manager > the subscription. Open the three-dot menu beside Sam's primary mailbox and choose Set aliases; add `info@otium.group`. Spacemail aliases support receiving and sending but have no separate login or inbox. The client signs in at `https://www.spacemail.com/` using the primary mailbox credentials and selects From `info@otium.group` when composing or replying. All messages to the alias arrive in that primary inbox; access to it also exposes that mailbox's other mail. If separate client access is needed, use a separate mailbox instead of an alias.

For Outlook, Apple Mail or another mail app, Spacemail lists IMAP `mail.spacemail.com`, port `993`, SSL, and SMTP `mail.spacemail.com`, port `465`, SSL. The username is the full mailbox address; obtain the current configuration through Spacemail webmail Settings > IMAP/SMTP/POP3 > See configuration. Sending from an unrelated personal account will not automatically use the business mailbox identity.

No DNS, email-provider or Vercel dashboard settings are changed by the repository update.

The form only shows success after an accepted service response. Activation and failure responses preserve entered fields and display the direct email link. French and Arabic messages are included. FormSubmit processes submitted details; its documentation says submissions are retained for 30 days.

The current AJAX integration does not send an automatic acknowledgement to the visitor. FormSubmit documents that its `_autoresponse` feature does not work with AJAX submissions. Implementing a branded acknowledgement requires a separate authenticated sending path.

Set `formEndpoint` to an empty string to restore the local downloadable-brief behavior. Run `node scripts/check-contact.cjs` against the local preview to test delivery behavior without sending messages.

Service references: [AJAX integration](https://formsubmit.co/ajax-documentation), [activation help](https://formsubmit.co/help), [field options and retention](https://formsubmit.co/documentation), [Spacemail aliases](https://www.spaceship.com/en-GB/knowledgebase/setup-email-aliases-spacemail/), [Spacemail mail-app settings](https://www.spaceship.com/knowledgebase/connect-spacemail-to-email-client/).
