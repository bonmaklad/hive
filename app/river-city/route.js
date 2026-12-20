import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { events } from '../../lib/events';

// A public, read-only homepage for the River City game. A Route Handler keeps
// platform sessions, pixels, agent scripts and forms out of the embedded page.
// Keep global SAMEORIGIN intact. The enforced frame-ancestors directive on this
// response takes precedence in CSP-aware browsers (CSP 3, section 6.4.2.2).
export const dynamic = 'force-static';
const game = 'https://whanganui-river-city.web.app';
const safe = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const digest = text => "'sha256-" + createHash('sha256').update(text).digest('base64') + "'";
const outbound = 'target="_blank" rel="noopener noreferrer"';
const script = `
    if (window.parent !== window) {
        const notify = type => window.parent.postMessage({ type }, '${game}');
        notify('hive:ready');
        window.addEventListener('keydown', event => {
            if (event.key === 'Escape') {
                event.preventDefault();
                notify('hive:close');
            }
        });
    }
`;

export async function GET() {
    const font = await readFile(path.join(process.cwd(), 'app/fonts/SpaceGrotesk-Variable.ttf'));
    const styles = `
        @font-face{font-family:Space;src:url(data:font/ttf;base64,${font.toString('base64')}) format('truetype');font-weight:400 700;font-display:swap}
        *{box-sizing:border-box}
        :root{color-scheme:dark;--ink:#0b0c10;--steel:#2a3847;--mint:#6fffb6;--sand:#f5efe0;--wood:#8a5a3c;--gutter:clamp(18px,6vw,62px)}
        body{margin:0;background:#12141b;color:#e2e7ec;font:16px/1.55 Space,system-ui,sans-serif;overflow-wrap:anywhere}
        a{color:inherit;text-decoration:none}
        a:focus-visible,summary:focus-visible{outline:3px solid var(--mint);outline-offset:4px}
        a:hover,summary:hover{color:var(--mint)}
        .hero{display:flex;flex-direction:column;justify-content:space-between;min-height:min(725px,90svh);padding:25px var(--gutter) 35px;position:relative;isolation:isolate;background:var(--ink)}
        .hero:before,.hero img.photo{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:-2}
        .hero:before{content:"";z-index:-1;background:linear-gradient(130deg,rgba(11,12,16,.84),rgba(28,38,52,.48) 80%),linear-gradient(0deg,#0b111c 0%,transparent 83%)}
        nav,.links,footer{display:flex;align-items:center;gap:clamp(12px,3.4vw,34px);flex-wrap:wrap}
        nav{font-size:clamp(13px,2.2vw,16px);font-weight:600}
        nav a:first-child{margin-right:auto;line-height:0}
        nav img{width:clamp(51px,9vw,75px)}
        .copy{margin:clamp(42px,9vh,100px) 0 32px}
        .eyebrow{margin:0 0 12px;color:var(--mint);font-size:12px;letter-spacing:.21em;font-weight:600;text-transform:uppercase}
        h1,h2{font-weight:600;letter-spacing:-.048em;line-height:1.045;margin:12px 0 18px;text-wrap:balance;color:#fff}
        h1{font-size:clamp(34px,8.1vw,74px);max-width:15ch}
        h2{font-size:clamp(27px,5vw,47px)}
        p{color:#cbd4de;max-width:53ch;margin:0 0 22px}
        .copy p:not(.eyebrow){font-size:clamp(16px,2.6vw,20px);max-width:42ch;color:#ecedf0}
        .links{gap:12px}
        .links a{display:inline-flex;align-items:center;justify-content:center;border:1px solid #ffffff55;background:#13233355;padding:13px 21px;border-radius:40px;letter-spacing:.05em;text-transform:uppercase;font-size:13px;font-weight:700;color:#fff}
        .links a:first-child{background:var(--wood);border-color:#b67d58}
        .links a:hover{background:#b67d58;color:var(--ink)}
        .goals{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;padding-top:24px;border-top:1px solid #fff4}
        .goals div{display:flex;flex-direction:column;color:#d6dfe8;font-size:clamp(12px,2vw,15px)}
        .goals b{font-size:clamp(24px,5vw,41px);letter-spacing:-.04em;color:var(--sand);line-height:1.2}
        section{padding:clamp(35px,8vw,80px) var(--gutter);border-bottom:1px solid #ffffff18}
        #where{background:linear-gradient(120deg,#1c2634,#12141b)}
        .space{display:block;width:100%;height:clamp(140px,41vw,360px);object-fit:cover;border-radius:14px;margin:26px 0}
        details{border-top:1px solid #ffffff28;padding:17px 0}
        details p{margin:10px 0 8px;font-size:15px}
        details a,footer a{color:var(--mint);text-decoration:underline;text-underline-offset:4px}
        summary{display:flex;gap:12px;justify-content:space-between;align-items:center;cursor:pointer;list-style:none;font-weight:600;font-size:clamp(16px,3.1vw,21px)}
        summary::-webkit-details-marker{display:none}
        summary:after{content:'+';color:var(--mint);font-size:24px;font-weight:400}
        details[open] summary:after{content:'−'}
        #programs .links{margin-top:20px}
        footer{padding:24px var(--gutter);font-size:14px;background:var(--ink)}
        @media(max-width:510px){.hero{min-height:0}.copy{margin:50px 0 27px}nav a:first-child{flex-basis:100%}.links a{padding:12px 16px;font-size:12px}}
        @media(max-width:340px){:root{--gutter:12px}h1{font-size:clamp(21px,8.3vw,28px)}h2{font-size:22px}body,.copy p:not(.eyebrow){font-size:14px}.eyebrow{letter-spacing:.1em;font-size:10px}.goals{grid-template-columns:1fr}.goals div{gap:5px}.links a{width:100%;padding:10px 8px;letter-spacing:0}nav{gap:10px}nav img{width:48px}.copy{margin-top:30px}}
        @media(prefers-reduced-motion:no-preference){html{scroll-behavior:smooth}}
    `;
    const programs = events.map(item => `<details>
        <summary>${safe(item.title)}</summary>
        <p>${safe(item.copy)}</p>
        <a href="/events/${encodeURIComponent(item.slug)}" ${outbound}>Programme details ↗</a>
    </details>`).join('');
    const html = `<!doctype html>
<html lang="en-NZ"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex,nofollow"><link rel="canonical" href="https://hivehq.nz/">
<title>HIVE Whanganui | Tech Incubator &amp; Workspace</title>
<style>${styles}</style></head>
<body>
<header class="hero" id="top">
    <img class="photo" src="/hero/hive-hero-800.webp" srcset="/hero/hive-hero-800.webp 800w, /hero/hive-hero-1600.webp 1600w" sizes="100vw" alt="">
    <nav aria-label="HIVE">
        <a href="#top"><img src="/logo-square.png" alt="HIVE"></a>
        <a href="#why">Mission</a><a href="#where">Location</a><a href="#programs">Programs</a><a href="/bookings" ${outbound}>Bookings ↗</a>
    </nav>
    <div class="copy">
        <p class="eyebrow">Technology Capital of Aotearoa</p>
        <h1>Where collaboration meets momentum.</h1>
        <p>HIVE brings founders, mentors and investors together in a tech incubator and shared workspace in central Whanganui.</p>
        <div class="links"><a href="#memberships">See memberships</a><a href="#programs">Explore programs</a></div>
    </div>
    <div class="goals" aria-label="HIVE regional goals">
        <div><b>1,000</b>Startups</div><div><b>3,000</b>High-income jobs</div><div><b>$1B</b>Additional GDP</div>
    </div>
</header>
<main>
    <section id="why">
        <p class="eyebrow">Our mission</p><h2>Start and grow a business in Whanganui</h2>
        <p>Get feedback on a prototype, meet a mentor or make your first sale. Our goal is to help 1,000 local startups grow, create 3,000 high-income jobs and add $1 billion to the regional economy.</p>
        <div class="links"><a href="/directory" ${outbound}>Meet the community ↗</a></div>
    </section>
    <section id="where">
        <p class="eyebrow">Visit HIVE</p><h2>Level 2, 120 Victoria Avenue</h2>
        <p>Whanganui, New Zealand<br>Monday to Friday, 9 am to 5 pm</p>
        <img class="space" src="/_next/image?url=%2FHive%205.JPG&amp;w=750&amp;q=60" loading="lazy" width="750" height="405" alt="Inside HIVE’s shared workspace">
        <div id="memberships">
            <h2>Find your workspace</h2>
            <p>Try a hot desk for the day, make a dedicated desk your base or move your team into a private office. HIVE also has meeting rooms, a boardroom and space for training and events.</p>
            <div class="links"><a href="/#memberships" ${outbound}>Membership options ↗</a><a href="/bookings" ${outbound}>Book a space ↗</a></div>
        </div>
    </section>
    <section id="programs">
        <p class="eyebrow">Events and programmes</p><h2>Take your next step</h2>
        ${programs}
        <div class="links"><a href="/events" ${outbound}>All events ↗</a><a href="/insights" ${outbound}>Insights ↗</a></div>
    </section>
</main>
<footer><a href="#top">Back to top ↑</a><a href="/" ${outbound}>Visit hivehq.nz ↗</a></footer>
<script>${script}</script>
</body></html>`;
    return new Response(html, {
        headers: {
            'Content-Type': 'text/html; charset=utf-8',
            'Cache-Control': 'public, max-age=0, must-revalidate',
            'Content-Security-Policy': [
                `frame-ancestors ${game}`, "default-src 'none'", "base-uri 'none'", "form-action 'none'",
                "img-src 'self'", 'font-src data:', `style-src ${digest(styles)}`, `script-src ${digest(script)}`
            ].join('; '),
            'X-Robots-Tag': 'noindex, nofollow'
        }
    });
}
