// site-honorelevate: Cloudflare Workers Static Assets + CIPA consent gate + GA + form intake binding.
const TRK_SRC = /googletagmanager\.com|google-analytics\.com|connect\.facebook\.net|static\.hotjar\.com|clarity\.ms|analytics\.tiktok\.com|snap\.licdn\.com|leadconnectorhq\.com\/loader\.js|leadconnectorhq\.com\/chat-widget|reputationhub\.site/i;
const TRK_INLINE = /gtag\(\s*['"]config['"]|fbq\(\s*['"]init['"]|_hjSettings|clarity\(\s*['"]|ttq\.load|_linkedin_partner_id|leadconnectorhq\.com\/loader\.js/;
const BAR = `<div id="cwh-cc" hidden role="region" aria-label="Cookie choices" style="position:fixed;left:12px;right:12px;bottom:12px;z-index:2147483000;max-width:560px;margin:0 auto;background:#0f1626;color:#eef2f8;border:1px solid #2a3653;border-radius:14px;box-shadow:0 10px 30px rgba(0,0,0,.35);padding:14px 16px;font:14px/1.45 ui-sans-serif,-apple-system,Segoe UI,Roboto,sans-serif"><p style="margin:0 0 10px;color:#eef2f8">This site uses analytics and ad cookies only if you say yes. Forms, calls and texts work either way. <a href="/privacy-policy" style="color:#d9b45a">Privacy</a></p><div style="display:flex;gap:10px"><button type="button" data-cc="no" style="flex:1;min-height:44px;border-radius:10px;border:1px solid #6b7a99;background:#1b2538;color:#fff;font:600 15px/1 inherit;cursor:pointer">Reject</button><button type="button" data-cc="yes" style="flex:1;min-height:44px;border-radius:10px;border:1px solid #6b7a99;background:#1b2538;color:#fff;font:600 15px/1 inherit;cursor:pointer">Accept</button></div></div>
<script>(function(){var K="cwh_consent",b=document.getElementById("cwh-cc");function get(){try{return localStorage.getItem(K)}catch(e){return null}}function set(v){try{localStorage.setItem(K,v)}catch(e){}}var on=false;function run(){if(on)return;on=true;if(window.fbq&&window.fbq.cwhStub){try{delete window.fbq}catch(e){window.fbq=undefined}}var l=document.querySelectorAll('script[data-cwh-consent]');for(var i=0;i<l.length;i++){var o=l[i],n=document.createElement("script");for(var j=0;j<o.attributes.length;j++){var a=o.attributes[j];if(a.name!=="type"&&a.name!=="data-cwh-consent"&&a.name!=="data-cwh-src")n.setAttribute(a.name,a.value)}var s=o.getAttribute("data-cwh-src");if(s){n.src=s}else{n.text=o.text}o.parentNode.replaceChild(n,o)}}var v=get();if(v==="yes")run();else if(v!=="no"&&b)b.hidden=false;if(b)b.addEventListener("click",function(e){var t=e.target.getAttribute&&e.target.getAttribute("data-cc");if(!t)return;set(t);b.hidden=true;if(t==="yes")run()});window.cwhCookieChoices=function(){if(b)b.hidden=false};document.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("[data-cwh-cc-open]");if(a){e.preventDefault();window.cwhCookieChoices()}})})();</script>`;

function gateTrackers(html) {
  let n = 0;
  html = html.replace(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi, (m, attrs, body) => {
    if (/data-cwh-consent|type\s*=\s*["']?(application\/ld\+json|text\/plain)/i.test(attrs)) return m;
    const src = (attrs.match(/\ssrc\s*=\s*["']([^"']+)["']/i) || [])[1];
    if (src ? TRK_SRC.test(src) : (body.length < 4000 && TRK_INLINE.test(body))) {
      n++;
      let a = attrs.replace(/\stype\s*=\s*["'][^"']*["']/i, "");
      if (src) a = a.replace(/\ssrc\s*=\s*["'][^"']+["']/i, ` data-cwh-src="${src}"`);
      return `<script type="text/plain" data-cwh-consent${a}>${body}</script>`;
    }
    return m;
  });
  html = html.replace(/<img\b([^>]*)\ssrc\s*=\s*["'](https:\/\/www\.facebook\.com\/tr[^"']*)["']/gi, (m, a, s) => {
    n++;
    return `<img${a} data-cwh-src="${s}"`;
  });
  if (n && !/id="cwh-cc"/.test(html)) {
    const stub = `<script>window.dataLayer=window.dataLayer||[];window.gtag=window.gtag||function(){dataLayer.push(arguments)};if(!window.fbq){window.fbq=function(){};window.fbq.cwhStub=1}</script>`;
    html = /<head[^>]*>/i.test(html) ? html.replace(/<head[^>]*>/i, (h) => h + stub) : stub + html;
    const link = `<div style="text-align:center;font:12px/1.4 system-ui,sans-serif;opacity:.7;padding:4px 0 10px"><a href="#" data-cwh-cc-open style="color:inherit">Cookie choices</a></div>`;
    html = /<\/body>/i.test(html) ? html.replace(/<\/body>(?![\s\S]*<\/body>)/i, () => link + BAR + "</body>") : html + link + BAR;
  }
  return html;
}

const PRIVATE = /^\/(vault|h|report|reports|thank-you-valencia|unsubscribe)(\/|$)/i;
const MARK = "data-cwh-ga";
const GA_ID = "G-EDXF862NB2";
const GA_LINE = "If you tap Accept, we use Google Analytics to count visits, forms sent and call taps. It uses cookies and sees your device type and general location. We never send Google your name, phone, email or address.";

function gaInline(id) {
  return `(function(){var w=window,d=document,l=location,k=/^(utm_[a-z]+|gclid|gbraid|wbraid|fbclid|ref|src)$/i,q=new URLSearchParams(l.search),o=new URLSearchParams();` +
    `q.forEach(function(v,n){if(k.test(n)&&!/@|\\d{7}/.test(v))o.set(n,v)});var s=o.toString(),u=l.origin+l.pathname+(s?"?"+s:"");` +
    `w.dataLayer=w.dataLayer||[];w.gtag=w.gtag||function(){dataLayer.push(arguments)};` +
    `gtag('js',new Date());gtag('config','${id}',{page_location:u,allow_google_signals:false,allow_ad_personalization_signals:false});` +
    `if(w.cwhLeads)return;w.cwhLeads=1;function hit(n,p){p.site=l.hostname.replace(/^www\\./,"");p.page_path=l.pathname;p.transport_type="beacon";gtag('event',n,p)}` +
    `d.addEventListener("submit",function(e){var f=e.target;if(!f||!f.querySelector||f.__cwh)return;if(!f.querySelector('input[type=email],input[type=tel],input[name*=email i],input[name*=phone i]'))return;` +
    `if(f.querySelector('input[type=password]'))return;var bad=0;f.querySelectorAll('[required]').forEach(function(x){if((x.type==="checkbox"?!x.checked:!x.value))bad=1});if(bad)return;f.__cwh=1;setTimeout(function(){f.__cwh=0},15000);` +
    `hit("generate_lead",{method:"form"})},true);` +
    `d.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest('a[href^="tel:"],a[href^="sms:"]');if(a)hit(/^sms/i.test(a.getAttribute("href"))?"text_tap":"call_tap",{method:"link"})},true)})();`;
}

function addAnalytics(html, id, path) {
  if (!/<\/head>/i.test(html) || html.includes(MARK) || PRIVATE.test(path || "/")) return html;
  if (/<meta[^>]+name=["']robots["'][^>]+noindex/i.test(html)) return html;
  const lib = /googletagmanager\.com\/gtag\/js/i.test(html) ? "" : `<script async src="https://www.googletagmanager.com/gtag/js?id=${id}"></script>`;
  return html.replace(/<\/head>/i, () => lib + `<script ${MARK}>${gaInline(id)}</script></head>`);
}

function addPrivacyLine(html, path) {
  if (!/^\/privacy(-policy)?(\/|\.html)?$/i.test(path || "") || /Google Analytics/i.test(html) || !/privacy/i.test((html.match(/<title[^>]*>([^<]*)/i) || [])[1] || "")) return html;
  const add = `<section data-cwh-ga-privacy style="max-width:760px;margin:24px auto;padding:0 18px"><h2>Google Analytics</h2><p>${GA_LINE}</p></section>`;
  for (const at of [/<\/main>/i, /<footer\b/i, /<\/body>/i]) if (at.test(html)) return html.replace(at, (m) => add + m);
  return html;
}

const SEC_HEADERS = {
  "Content-Security-Policy-Report-Only": "default-src 'self' https: data: blob: 'unsafe-inline' 'unsafe-eval'; frame-ancestors 'self'",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "SAMEORIGIN",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
  "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
};

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname === "/start" || url.pathname === "/start/") {
      return Response.redirect("https://hireaivoice.com/start/", 301);
    }
    if (url.hostname === "www.honorelevate.com") {
      return Response.redirect("https://honorelevate.com" + url.pathname + url.search, 301);
    }
    if ((req.method !== "GET" && req.method !== "HEAD") || url.pathname.startsWith("/.netlify/")) {
      return env.MIRROR.fetch(req);
    }
    const res = await env.ASSETS.fetch(req);
    const h = new Headers(res.headers);
    for (const [k, v] of Object.entries(SEC_HEADERS)) {
      if (!h.has(k)) h.set(k, v);
    }
    const ct = h.get("content-type") || "";
    if (req.method !== "GET" || res.status !== 200 || !ct.includes("text/html")) {
      return new Response(res.body, { status: res.status, statusText: res.statusText, headers: h });
    }
    let html = gateTrackers(addPrivacyLine(addAnalytics(await res.text(), GA_ID, url.pathname), url.pathname));
    html = html.split('href="/privacy"').join('href="/privacy-policy"');
    h.delete("content-length");
    h.delete("etag");
    return new Response(html, { status: res.status, statusText: res.statusText, headers: h });
  },
};
