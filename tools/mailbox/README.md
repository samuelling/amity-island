# The mailbox

A browser cannot reach your iCloud. So when a tank is shared between the app and a browser, it travels through this small mailbox: a Cloudflare Worker with one Durable Object for each box.

- A box holds one letter, the newest one, locked with a key that only the owner's devices have (AES-GCM, made in `src/box.js` and `ios/Jawz/Box.swift`). The address of a box is worked out from the same key. Whoever runs the mailbox sees neither key nor content.
- Nobody signs in, and nothing is written to a log. A box that has had no new letter for 180 days is cleared away; the one behind a code after ten minutes.
- Whoever writes says which letter they know. If somebody was faster, they get that letter instead, and nothing is overwritten.
- From one internet address: 300 looks and 40 letters a minute. From everybody together: 900,000 requests a month (`MONTH` in `wrangler.toml`), which stays inside Cloudflare's Workers Paid plan. Beyond that the boxes stay shut until the next month, and every device goes on by itself.

`.github/workflows/mailbox.yml` puts it up whenever something here changes, and then runs `check.mjs` against it. To try it on your own computer: `npx wrangler dev --port 8799` here, `node tools/mailbox/check.mjs http://127.0.0.1:8799`, and open the page on `localhost` with `?box=http://127.0.0.1:8799`.
