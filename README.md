# Birthday website for Vishakha

Open `index.html` (double-click). No photos, no build step. Add `?skip=1` to the address to skip the envelope.

Everything personal is in `content.js`:
- `together.since` sets the live counter (currently 2026-08-05)
- `story`, `us` (flip cards), `quiz`, `vouchers`, `someday`, `openWhen`, `reasons`, `letter`, `closing`
- `closing.reply.href` shows a reply button (for example a WhatsApp link)

Voucher and someday-list ticks are remembered on her device.
To put it online, drag this folder onto netlify.com/drop.
