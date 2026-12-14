// analytics.js — Unified GA4 & Meta Pixel Event Tracking for Our County Line
(function () {
    function sendGA(eventName, params) {
        try {
            if (typeof window.gtag === 'function') {
                window.gtag('event', eventName, params || {});
            }
        } catch (e) {}
    }

    function sendFB(eventName, params) {
        try {
            if (typeof window.fbq === 'function') {
                window.fbq('track', eventName, params || {});
            }
        } catch (e) {}
    }

    function detectPlatform(el, href) {
        const title = (el.getAttribute('title') || el.getAttribute('aria-label') || '').toLowerCase();
        const url = (href || '').toLowerCase();
        if (url.includes('spotify.com') || title.includes('spotify')) return 'spotify';
        if (url.includes('music.apple.com') || title.includes('apple')) return 'apple_music';
        if (url.includes('youtube.com') || title.includes('youtube')) return 'youtube';
        if (url.includes('instagram.com') || title.includes('instagram')) return 'instagram';
        if (url.includes('facebook.com') || title.includes('facebook')) return 'facebook';
        if (url.includes('tiktok.com') || title.includes('tiktok')) return 'tiktok';
        return 'other';
    }

    document.addEventListener('click', function (e) {
        const link = e.target.closest('a');
        if (!link) return;

        const href = link.getAttribute('href') || '';

        // 1. Hero Latest Release DSP buttons
        if (link.classList.contains('hero-dsp-btn')) {
            const platform = detectPlatform(link, href);
            const titleEl = document.getElementById('heroReleaseTitle');
            const trackTitle = titleEl ? titleEl.textContent.trim() : 'Latest Release';
            sendGA('dsp_click', { platform: platform, track_title: trackTitle, placement: 'hero' });
            sendFB('ViewContent', { content_name: 'Hero-' + platform + '-' + trackTitle });
            return;
        }

        // 2. Featured Merch Ad CTA or Image Link
        if (link.classList.contains('merch-ad-cta') || link.classList.contains('merch-ad-media-link')) {
            sendGA('shop_click', { placement: 'merch_ad', link_url: href });
            sendFB('ViewContent', { content_name: 'Merch-Ad-CTA' });
            return;
        }

        // 3. Tracklist Row DSP & Liner Notes Buttons
        if (link.classList.contains('track-icon-btn')) {
            const row = link.closest('.track-row');
            const nameEl = row ? row.querySelector('.track-name') : null;
            const trackTitle = nameEl ? nameEl.textContent.trim() : 'Unknown Track';

            if (href === '#liner-notes') {
                sendGA('liner_notes_open', { track_title: trackTitle });
                sendFB('ViewContent', { content_name: 'LinerNotes-' + trackTitle });
            } else {
                const platform = detectPlatform(link, href);
                sendGA('dsp_click', { platform: platform, track_title: trackTitle, placement: 'tracklist' });
                sendFB('ViewContent', { content_name: 'Tracklist-' + platform + '-' + trackTitle });
            }
            return;
        }

        // 4. Liner Notes Modal DSP Buttons
        if (link.classList.contains('modal-platform-btn')) {
            const platform = detectPlatform(link, href);
            const titleEl = document.getElementById('modalTrackTitle');
            const trackTitle = titleEl ? titleEl.textContent.trim() : 'Modal Track';
            sendGA('dsp_click', { platform: platform, track_title: trackTitle, placement: 'modal' });
            sendFB('ViewContent', { content_name: 'Modal-' + platform + '-' + trackTitle });
            return;
        }

        // 5. Persistent Bottom Dock (Social & DSP)
        if (link.classList.contains('dock-item')) {
            const platform = detectPlatform(link, href);
            if (platform === 'spotify' || platform === 'apple_music' || platform === 'youtube') {
                sendGA('dsp_click', { platform: platform, track_title: 'Artist Profile', placement: 'bottom_dock' });
                sendFB('ViewContent', { content_name: 'Dock-' + platform });
            } else {
                sendGA('social_click', { platform: platform, placement: 'bottom_dock' });
                sendFB('Contact', { content_name: 'Dock-' + platform });
            }
            return;
        }

        // 6. Top Navigation Links
        if (link.closest('#primaryNav')) {
            if (href.includes('shop.ourcountyline.com')) {
                sendGA('shop_click', { placement: 'top_nav', link_url: href });
                sendFB('ViewContent', { content_name: 'Nav-Shop' });
            } else if (href.includes('/epk')) {
                sendGA('epk_click', { placement: 'top_nav', link_url: href });
                sendFB('ViewContent', { content_name: 'Nav-EPK' });
            } else if (href.includes('countyheritagerecords.com')) {
                sendGA('label_click', { placement: 'top_nav', link_url: href });
            } else if (href.startsWith('mailto:')) {
                sendGA('contact_click', { placement: 'top_nav' });
                sendFB('Contact', { content_name: 'Nav-Email' });
            }
        }
    });
})();
