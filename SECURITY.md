# Security notes

This portfolio is a static GitHub Pages site. Most hardening happens in the repo; a few controls still require DNS or host settings.

## Done in this repository

- Content-Security-Policy allowlist (meta) for scripts, styles, fonts, images, and analytics connections
- Permissions-Policy disabling unused browser features
- Referrer-Policy: `strict-origin-when-cross-origin`
- Client HTTPS upgrade for production hosts
- No contact forms or server endpoints (low injection surface)
- `/.well-known/security.txt` for vulnerability contact discovery
- Privacy page documenting Umami analytics
- Domain-aligned `robots.txt` / `sitemap.xml` (canonical host: `www.1percentnerd.com`)
- AI training crawler disallows in `robots.txt`

## DNS records to add yourself (or via Grokbot)

GitHub Pages cannot publish these. Add them at your DNS provider for `1percentnerd.com` (and `nerdpioneer.com` if that domain still points here).

If the domain **does not send email**:

```text
TXT  @     "v=spf1 -all"
TXT  _dmarc  "v=DMARC1; p=reject; sp=reject; adkim=s; aspf=s;"
```

Optional certificate authority restriction (GitHub Pages uses Let’s Encrypt):

```text
CAA  @  0 issue "letsencrypt.org"
CAA  @  0 issuewild "letsencrypt.org"
```

If you later send mail from the domain, replace the SPF `-all` policy with your provider’s SPF before enabling DMARC reject.

## Host limits (GitHub Pages)

These cannot be set from static files alone:

- Real `Strict-Transport-Security` (HSTS) response header
- `X-Frame-Options` / CSP `frame-ancestors` (ignored in `<meta>` CSP)
- Most other transport security headers

Keep “Enforce HTTPS” enabled in the GitHub Pages settings. For HSTS preload-level protection, open a GitHub Support request or move the site to a host that supports custom headers.

## Reporting

See `/.well-known/security.txt` for preferred contacts.
