# Tari Li Xi 🧧

Private lucky-money gift links for Tari (XTM) — a static, open-source web app.

"Li xi" is the Vietnamese lucky-money tradition: a red envelope given for
Tet (Lunar New Year), birthdays, and other celebrations.

**Live demo:** https://nauquu.github.io/tari-lixi/

## What it does

- **Create** a li xi (red envelope) gift link: sender, recipient, XTM amount,
  occasion, message, optional recipient Tari address, optional expiry.
- **Open** the link to reveal the envelope with an animated red envelope.
- **Copy / share** via clipboard and the Web Share API.
- **Wallet checklist** guiding the actual XTM payment in Tari Universe.

## Privacy & honesty model

- Envelope details are encoded in the URL **fragment** (`#g=…`). Browsers never
  send fragments to servers, so nothing is uploaded or stored by this app.
- Anyone holding the link can view the envelope — share it privately.
- The app **never holds funds, keys, or seed phrases**. XTM moves directly
  wallet-to-wallet when the sender pays from Tari Universe.
- Metrics counters (created / opened / copied / shared) are **local demo
  counters in your own browser** (localStorage), clearly labelled as such.
  There are no global user numbers and no analytics.

## Run locally

Any static server works:

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

## Tech

Plain HTML/CSS/JavaScript, zero dependencies, no build step. Deployed with
GitHub Pages from `main`.

## License

MIT — see [LICENSE](LICENSE).

Independent community demo; not affiliated with Tari Labs.
