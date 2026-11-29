'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import styles from './WebsiteAdvertising.module.css';

const googleAds = 'AW-18191951847';
const metaPixel = '1152306297519531';
const preferenceKey = 'hive.advertising-consent.v1';

function setProviderConsent(granted) {
    const value = granted ? 'granted' : 'denied';
    window.gtag('consent', 'update', {
        ad_storage: value,
        ad_user_data: value,
        ad_personalization: value
    });
    window.fbq?.('consent', granted ? 'grant' : 'revoke');
}

function configureTags() {
    if (!window.fbq) {
        function fbq(...args) {
            if (fbq.callMethod) fbq.callMethod(...args);
            else fbq.queue.push(args);
        }
        fbq.queue = [];
        fbq.push = fbq;
        fbq.loaded = true;
        fbq.version = '2.0';
        fbq.disablePushState = true;
        window.fbq = fbq;
        window._fbq = fbq;
        const script = document.createElement('script');
        script.async = true;
        script.src = 'https://connect.facebook.net/en_US/fbevents.js';
        document.head.appendChild(script);
    }
    window.fbq('set', 'autoConfig', false, metaPixel);
    window.fbq('init', metaPixel);
    window.gtag('config', googleAds, { send_page_view: false });
}

export default function WebsiteAdvertising() {
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const publicPage = pathname === '/' || /^\/(bookings|directory|events|insights)(\/|$)/.test(pathname);
    const [choice, setChoice] = useState(null);
    const [ready, setReady] = useState(false);
    const [editing, setEditing] = useState(false);
    const settingsButton = useRef(null);
    const configured = useRef(false);
    const granted = useRef(false);
    const lastPage = useRef(null);

    useEffect(() => {
        function readChoice() {
            let saved;
            try { saved = localStorage.getItem(preferenceKey); } catch { /* Session choice is still available. */ }
            setChoice(saved === 'allow' || saved === 'decline' ? saved : null);
        }
        function onStorage(event) {
            if (event.key === preferenceKey || event.key === null) readChoice();
        }
        readChoice();
        setReady(true);
        window.addEventListener('storage', onStorage);
        return () => window.removeEventListener('storage', onStorage);
    }, []);

    useEffect(() => {
        if (!ready) return;
        // Advertise public site visits only. Private links may include invitation or login details.
        const url = new URL(window.location.href);
        const sensitiveLink = [...url.searchParams.keys()].some(key =>
            !/^(utm_[a-z_]+|gclid|fbclid|gbraid|wbraid)$/i.test(key)) || /[=?&]/.test(url.hash);
        const enabled = publicPage && !sensitiveLink && choice === 'allow'
            && ['hivehq.nz', 'www.hivehq.nz'].includes(url.hostname);
        if (!enabled) {
            if (granted.current) setProviderConsent(false);
            granted.current = false;
            lastPage.current = null;
            return;
        }
        if (!granted.current) {
            setProviderConsent(true);
            granted.current = true;
        }
        if (!configured.current) {
            configureTags();
            configured.current = true;
        }
        if (lastPage.current === pathname) return;
        lastPage.current = pathname;
        window.fbq('trackSingle', metaPixel, 'PageView');
        window.gtag('event', 'page_view', { send_to: googleAds, page_location: url.origin + pathname });
    }, [ready, publicPage, pathname, searchParams, choice]);

    function save(value) {
        try { localStorage.setItem(preferenceKey, value); } catch { /* Apply to this visit. */ }
        setChoice(value);
        setEditing(false);
        settingsButton.current?.focus();
    }

    if (!publicPage || !ready) return null;
    return <>
        <button type="button" ref={settingsButton} className={styles.preferences}
            aria-expanded={editing} aria-controls="website-advertising-preferences"
            onClick={() => setEditing(open => !open)}>Advertising cookie settings</button>
        <section id="website-advertising-preferences" hidden={!editing} className={styles.panel} aria-label="Advertising cookies">
            <p>Allow HIVE to share visits to this public website with Google Ads and Meta to measure advertising and reach visitors again?</p>
            <div>
                <button type="button" onClick={() => save('decline')}>Decline</button>
                <button type="button" onClick={() => save('allow')}>Allow advertising</button>
            </div>
        </section>
    </>;
}
