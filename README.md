## Paid · VLTRN Agency

Single-page site intended for `paid.vltrn.agency`.

### Customize
- Update the Pay button destination:
  - Option A (quick, local-only): open the page, run in console:
    ```js
    localStorage.setItem('paid_vltrn_pay_url', 'https://your-payment-portal.example.com');
    ```
  - Option B (deploy-time): replace the `href` on the `#pay-link` in `index.html` with your payment portal URL.

### Deploy options

#### Cloudflare Pages (recommended)
1. Create a new Pages project and connect this folder.
2. Build command: none. Output directory: root.
3. After first deploy, add a custom domain:
   - Project → Custom domains → Add → `paid.vltrn.agency`.
4. In Cloudflare DNS for `vltrn.agency`, add a CNAME:
   - Name: `paid`
   - Target: the Pages subdomain (e.g., `your-project.pages.dev`)
   - Proxy status: Proxied

#### Vercel
1. Import the project.
2. Framework preset: Other. Build command: none. Output directory: `.`
3. Add domain `paid.vltrn.agency` to the project.
4. In DNS (Cloudflare), add a CNAME for `paid` pointing to `cname.vercel-dns.com`.

#### Netlify
1. New site from Git. Build command: none. Publish directory: `.`
2. Add domain `paid.vltrn.agency`.
3. In DNS, add a CNAME for `paid` to your Netlify subdomain.

### DNS (Cloudflare) quick steps
1. Go to Cloudflare → `vltrn.agency` → DNS.
2. Add CNAME record:
   - Name: `paid`
   - Target: host’s provided target (Pages, Vercel, Netlify)
   - Proxy: On
3. If your host requires A/AAAA instead, follow their exact instructions.

### Security & performance
- All assets are static. Ensure HTTPS is enforced at the host and Cloudflare.
- Enable caching: 1 day for `styles.css` and `favicon.svg`; 5 minutes for `index.html`.


