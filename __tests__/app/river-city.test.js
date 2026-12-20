import { createHash } from 'node:crypto';
import { GET } from '../../app/river-city/route';
import config from '../../next.config';

test('only the River City response grants the single game origin framing access', async () => {
    const response = await GET();
    const html = await response.text();
    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toMatch(/^text\/html/);
    const policy = response.headers.get('content-security-policy').split('; ');
    expect(policy.filter(d => d.startsWith('frame-ancestors'))).toEqual(['frame-ancestors https://whanganui-river-city.web.app']);
    expect(policy).toContain("default-src 'none'");
    expect(policy).toContain("form-action 'none'");
    for (const tag of ['style', 'script']) {
        const body = html.split('<' + tag + '>')[1].split('</' + tag + '>')[0];
        expect(policy).toContain(tag + "-src 'sha256-" + createHash('sha256').update(body).digest('base64') + "'");
    }
    const globals = (await config.headers()).find(rule => rule.source === '/(.*)').headers;
    expect(globals).toContainEqual({ key: 'X-Frame-Options', value: 'SAMEORIGIN' });
    expect(globals.some(h => /frame-ancestors/.test(h.value))).toBe(false);
    expect(html).not.toMatch(/<form\b|<iframe\b|\/platform|\.cookie|localStorage|<script src=/i);
    expect(html).toContain('hive:ready');
    expect(html).toContain('hive:close');
    expect(html).toContain('120 Victoria Avenue');
    expect(html).toContain('/events/startup-weekend');
    for (const link of html.matchAll(/<a href="(?!#)[^>]*>/g)) {
        expect(link[0]).toContain('target="_blank" rel="noopener noreferrer"');
    }
});
