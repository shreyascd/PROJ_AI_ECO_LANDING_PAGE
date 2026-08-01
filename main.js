/**
 * main.js — Page interactions, scroll animations, and navigation logic
 * for the Antigravity AI landing page.
 */

(function () {
    'use strict';

    // ─── Navigation Scroll Effect ─────────────────────────────────────
    const nav = document.getElementById('main-nav');
    const navToggle = document.getElementById('nav-toggle');
    const navLinks = document.getElementById('nav-links');

    let lastScrollY = 0;
    let ticking = false;

    function updateNav() {
        const scrollY = window.scrollY;

        if (scrollY > 60) {
            nav.classList.add('scrolled');
        } else {
            nav.classList.remove('scrolled');
        }

        // Hide nav on scroll down, show on scroll up (after hero)
        if (scrollY > window.innerHeight) {
            if (scrollY > lastScrollY + 5) {
                nav.classList.add('hidden');
            } else if (scrollY < lastScrollY - 5) {
                nav.classList.remove('hidden');
            }
        } else {
            nav.classList.remove('hidden');
        }

        lastScrollY = scrollY;
        ticking = false;
    }

    window.addEventListener('scroll', function () {
        if (!ticking) {
            requestAnimationFrame(updateNav);
            ticking = true;
        }
    }, { passive: true });

    // Mobile nav toggle
    if (navToggle) {
        navToggle.addEventListener('click', function () {
            navToggle.classList.toggle('active');
            navLinks.classList.toggle('open');
        });
    }

    // Close mobile nav on link click
    document.querySelectorAll('.nav-link').forEach(function (link) {
        link.addEventListener('click', function () {
            navToggle.classList.remove('active');
            navLinks.classList.remove('open');
        });
    });

    // ─── Smooth Scroll for Anchor Links ───────────────────────────────
    document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                const offset = 80; // nav height
                const top = target.getBoundingClientRect().top + window.scrollY - offset;
                window.scrollTo({ top: top, behavior: 'smooth' });
            }
        });
    });

    // ─── Scroll-Triggered Fade-In Animations ──────────────────────────
    const observerOptions = {
        root: null,
        rootMargin: '0px 0px -80px 0px',
        threshold: 0.1
    };

    const fadeObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                // Don't unobserve — let it stay visible
            }
        });
    }, observerOptions);

    // Observe all animatable elements
    function initScrollAnimations() {
        const animatables = document.querySelectorAll(
            '.section-header, .about-text, .about-paragraph, .stat-card, ' +
            '.service-card, .section-description, .arch-image-container, ' +
            '.arch-caption, .arch-feature, .contact-info, .contact-item, ' +
            '.cta-card, .about-heading'
        );

        animatables.forEach(function (el, index) {
            el.classList.add('fade-in-up');
            el.style.transitionDelay = (index % 6) * 0.08 + 's';
            fadeObserver.observe(el);
        });
    }

    // ─── Stat Counter Animation ───────────────────────────────────────
    const statObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (entry.isIntersecting) {
                const card = entry.target;
                card.classList.add('stat-animate');
                statObserver.unobserve(card);
            }
        });
    }, { threshold: 0.5 });

    document.querySelectorAll('.stat-card').forEach(function (card) {
        statObserver.observe(card);
    });

    // ─── Hero Text Stagger Animation ──────────────────────────────────
    function animateHero() {
        const badge = document.querySelector('.hero-badge');
        const titleLines = document.querySelectorAll('.title-line');
        const subtitle = document.querySelector('.hero-subtitle');
        const description = document.querySelector('.hero-description');
        const ctaGroup = document.querySelector('.hero-cta-group');
        const scrollIndicator = document.querySelector('.scroll-indicator');

        const elements = [badge, ...titleLines, subtitle, description, ctaGroup, scrollIndicator];

        elements.forEach(function (el, i) {
            if (el) {
                el.style.opacity = '0';
                el.style.transform = 'translateY(30px)';
                el.style.transition = 'opacity 0.8s cubic-bezier(0.16, 1, 0.3, 1), transform 0.8s cubic-bezier(0.16, 1, 0.3, 1)';

                setTimeout(function () {
                    el.style.opacity = '1';
                    el.style.transform = 'translateY(0)';
                }, 400 + i * 150);
            }
        });
    }

    // ─── Scroll Progress for Three.js Scene ───────────────────────────
    window.scrollProgress = 0;

    function updateScrollProgress() {
        const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
        window.scrollProgress = scrollHeight > 0 ? window.scrollY / scrollHeight : 0;
    }

    window.addEventListener('scroll', updateScrollProgress, { passive: true });

    // ─── Active Section Highlighting ──────────────────────────────────
    const sections = document.querySelectorAll('.section');
    const navLinkElements = document.querySelectorAll('.nav-link');

    const sectionObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (entry.isIntersecting) {
                const id = entry.target.getAttribute('id');
                navLinkElements.forEach(function (link) {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === '#' + id) {
                        link.classList.add('active');
                    }
                });
            }
        });
    }, { rootMargin: '-50% 0px -50% 0px' });

    sections.forEach(function (section) {
        sectionObserver.observe(section);
    });

    // ─── Parallax Effect on Hero ──────────────────────────────────────
    const heroContent = document.querySelector('.hero-content');

    function updateHeroParallax() {
        if (heroContent && window.scrollY < window.innerHeight) {
            const progress = window.scrollY / window.innerHeight;
            heroContent.style.transform = 'translateY(' + (progress * 80) + 'px)';
            heroContent.style.opacity = 1 - progress * 1.2;
        }
    }

    window.addEventListener('scroll', function () {
        requestAnimationFrame(updateHeroParallax);
    }, { passive: true });

    // ─── Cursor Glow Effect (Desktop Only) ────────────────────────────
    let cursorGlow = null;

    function initCursorGlow() {
        if (window.matchMedia('(pointer: fine)').matches) {
            cursorGlow = document.createElement('div');
            cursorGlow.className = 'cursor-glow';
            document.body.appendChild(cursorGlow);

            document.addEventListener('mousemove', function (e) {
                requestAnimationFrame(function () {
                    cursorGlow.style.left = e.clientX + 'px';
                    cursorGlow.style.top = e.clientY + 'px';
                });
            });
        }
    }

    // ─── Initialize ───────────────────────────────────────────────────
    document.addEventListener('DOMContentLoaded', function () {
        animateHero();
        initScrollAnimations();
        initCursorGlow();
        updateScrollProgress();
    });

})();
