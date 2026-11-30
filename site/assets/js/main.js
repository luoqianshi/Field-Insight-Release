(function () {
    'use strict';

    var header = document.getElementById('site-header');
    var nav = document.getElementById('site-nav');
    var toggle = document.querySelector('.nav-toggle');
    var yearEl = document.getElementById('year');

    if (yearEl) {
        yearEl.textContent = String(new Date().getFullYear());
    }

    function setNav(open) {
        if (!nav || !toggle) return;
        nav.classList.toggle('is-open', open);
        toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    }

    if (toggle) {
        toggle.addEventListener('click', function () {
            setNav(toggle.getAttribute('aria-expanded') !== 'true');
        });
    }

    if (nav) {
        nav.addEventListener('click', function (event) {
            if (event.target.closest('a')) setNav(false);
        });
    }

    document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape') setNav(false);
    });

    document.addEventListener('click', function (event) {
        if (!nav || !toggle || !nav.classList.contains('is-open')) return;
        if (!nav.contains(event.target) && !toggle.contains(event.target)) setNav(false);
    });

    function updateHeader() {
        if (!header) return;
        header.classList.toggle('is-scrolled', window.scrollY > 8);
    }

    // 发布单页左侧时间线：随滚动高亮当前版本
    var railLinks = Array.prototype.slice.call(
        document.querySelectorAll('.release-timeline a[href^="#"]')
    );
    var railPairs = railLinks
        .map(function (link) {
            return { link: link, target: document.getElementById(link.getAttribute('href').slice(1)) };
        })
        .filter(function (pair) { return !!pair.target; })
        .sort(function (a, b) { return a.target.offsetTop - b.target.offsetTop; });

    function markRail(activeLink) {
        railLinks.forEach(function (link) {
            var on = link === activeLink;
            link.classList.toggle('is-active', on);
            if (on) {
                link.setAttribute('aria-current', 'true');
            } else {
                link.removeAttribute('aria-current');
            }
        });
    }

    function updateRailActive() {
        if (!railPairs.length) return;
        var probe = 160;
        var active = railPairs[0];
        for (var i = 0; i < railPairs.length; i++) {
            if (railPairs[i].target.getBoundingClientRect().top - probe <= 0) active = railPairs[i];
        }
        if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
            active = railPairs[railPairs.length - 1];
        }
        markRail(active.link);
    }

    if (railPairs.length) {
        railLinks.forEach(function (link) {
            link.addEventListener('click', function () {
                markRail(link);
            });
        });
    }

    function onScroll() {
        updateHeader();
        updateRailActive();
    }

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    var revealItems = Array.prototype.slice.call(document.querySelectorAll('[data-reveal]'));
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!('IntersectionObserver' in window) || reduceMotion) {
        revealItems.forEach(function (el) {
            el.classList.add('is-visible');
        });
        return;
    }

    var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
        });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });

    revealItems.forEach(function (el) {
        observer.observe(el);
    });
})();