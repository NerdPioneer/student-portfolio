// ==============================================
// UMIAMI ANALYTICS TRACKING
// ==============================================

// Enhanced Umami tracking for better insights
function trackEvent(eventName, eventData = {}) {
    try {
        if (typeof umami !== 'undefined') {
            umami.track(eventName, eventData);
        }
    } catch (error) {
        console.warn('Analytics tracking error:', error);
    }
}

// Track page views and user interactions
function initAnalytics() {
    // Track page load (path only — Umami already handles privacy-preserving defaults)
    trackEvent('page_view', {
        page: window.location.pathname
    });
    
    // Track navigation clicks
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', (e) => {
            trackEvent('navigation_click', {
                link_text: e.target.textContent.trim(),
                link_href: e.target.href,
                section: e.target.getAttribute('href')?.replace('#', '') || 'unknown'
            });
        });
    });
    
    // Track project interactions (legacy and current layouts)
    document.querySelectorAll('.project-card, .project-case').forEach(card => {
        card.addEventListener('click', (e) => {
            const projectTitle = card.querySelector('h3')?.textContent || 'Unknown Project';
            trackEvent('project_interaction', {
                project: projectTitle,
                action: 'click'
            });
        });
    });
    
    
    // Track scroll depth with throttling for performance
    let maxScrollDepth = 0;
    let scrollTimeout;
    const handleScroll = () => {
        if (scrollTimeout) return;
        scrollTimeout = setTimeout(() => {
            const scrollDepth = Math.round((window.scrollY / (document.body.scrollHeight - window.innerHeight)) * 100);
            if (scrollDepth > maxScrollDepth) {
                maxScrollDepth = scrollDepth;
                if (maxScrollDepth % 25 === 0) { // Track every 25%
                    trackEvent('scroll_depth', {
                        depth: maxScrollDepth,
                        page: window.location.pathname
                    });
                }
            }
            scrollTimeout = null;
        }, 100); // Throttle to 100ms
    };
    
    window.addEventListener('scroll', handleScroll, { passive: true });
    
    // Track time on page
    let startTime = Date.now();
    window.addEventListener('beforeunload', () => {
        const timeOnPage = Math.round((Date.now() - startTime) / 1000);
        trackEvent('time_on_page', {
            seconds: timeOnPage,
            page: window.location.pathname
        });
    });
}

// ==============================================
// BODY SCROLL LOCK HELPERS (used by mobile menu)
// ==============================================
//
// On iOS Safari, plain `overflow: hidden` on <body> does not actually lock
// scroll. The standard fix is `position: fixed`, but that loses the
// scroll position. We capture window.scrollY before locking, write it as a
// negative `top` so the page visually stays put, then jump back to that
// position when we unlock. The position/width/overflow rules live in CSS
// (body.menu-open), so the JS only manages the dynamic top + the class.

function lockBodyScroll() {
    if (document.body.classList.contains('menu-open')) return;
    const y = window.scrollY || window.pageYOffset || 0;
    document.body.dataset.scrollY = String(y);
    document.body.style.top = `-${y}px`;
    document.body.classList.add('menu-open');
}

function unlockBodyScroll() {
    if (!document.body.classList.contains('menu-open')) return;
    const y = parseInt(document.body.dataset.scrollY || '0', 10);
    document.body.classList.remove('menu-open');
    document.body.style.top = '';
    delete document.body.dataset.scrollY;
    window.scrollTo(0, y);
}

// ==============================================
// NAVBAR FUNCTIONALITY
// ==============================================

function initNavbar() {
    const desktopNav = document.querySelector('.desktop-nav');
    const navToggle = document.querySelector('.nav-toggle');
    const navMenu = document.querySelector('.nav-menu');
    const hamburgerLines = document.querySelectorAll('.hamburger-line');

    // Tighten the bar chrome once the page is scrolled past the hero fold
    if (desktopNav) {
        let navFrame = null;
        const syncNavScrollState = () => {
            navFrame = null;
            const y = window.scrollY || 0;
            const scrollable = document.documentElement.scrollHeight - window.innerHeight;
            const progress = scrollable > 0 ? Math.min(1, Math.max(0, y / scrollable)) : 0;
            desktopNav.classList.toggle('is-scrolled', y > 16);
            desktopNav.style.setProperty('--nav-progress', progress.toFixed(4));
        };
        const queueNavScrollState = () => {
            if (navFrame === null) navFrame = requestAnimationFrame(syncNavScrollState);
        };
        window.addEventListener('scroll', queueNavScrollState, { passive: true });
        window.addEventListener('resize', queueNavScrollState, { passive: true });
        syncNavScrollState();
    }

    if (!navToggle || !navMenu) {
        return;
    }

    // Toggle mobile menu with enhanced animations
    function toggleMobileMenu(e) {
        e.preventDefault();
        e.stopPropagation();
        const isOpen = navMenu.classList.contains('open');
        
        if (isOpen) {
            // Enhanced close animation
            navMenu.style.transition = 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)';
            navMenu.classList.remove('open');
            navMenu.style.maxHeight = '0px';
            navMenu.style.opacity = '0';
            navMenu.style.transform = 'translateY(-10px)';
            
            setTimeout(() => {
                navMenu.style.display = '';
                navMenu.style.transition = '';
            }, 400);
            
            navToggle.setAttribute('aria-expanded', 'false');
            hamburgerLines.forEach((line, index) => {
                line.style.transition = 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)';
                line.style.transform = '';
                line.style.opacity = '';
            });

            unlockBodyScroll();
        } else {
            // Enhanced open animation
            navMenu.style.display = 'block';
            navMenu.style.transition = 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)';
            navMenu.style.opacity = '0';
            navMenu.style.transform = 'translateY(-10px)';
            
            // Force reflow
            navMenu.offsetHeight;
            
            const setHeight = () => {
                navMenu.style.maxHeight = navMenu.scrollHeight + 'px';
                navMenu.style.opacity = '1';
                navMenu.style.transform = 'translateY(0)';
            };
            
            requestAnimationFrame(setHeight);
            
            navMenu.classList.add('open');
            navToggle.setAttribute('aria-expanded', 'true');
            
            // Enhanced hamburger animation
            hamburgerLines.forEach((line, index) => {
                line.style.transition = 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)';
                
                if (index === 0) {
                    line.style.transform = 'rotate(45deg) translate(5px, 5px)';
                } else if (index === 1) {
                    line.style.opacity = '0';
                } else if (index === 2) {
                    line.style.transform = 'rotate(-45deg) translate(7px, -6px)';
                }
            });
            
            lockBodyScroll();
        }
    }
    
    // Add click event to toggle button
    navToggle.addEventListener('click', toggleMobileMenu);
    
    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
        if (!navToggle.contains(e.target) && !navMenu.contains(e.target)) {
            if (navMenu.classList.contains('open')) {
                toggleMobileMenu(e);
            }
        }
    });
    
    // Close menu when pressing Escape
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && navMenu.classList.contains('open')) {
            toggleMobileMenu(e);
        }
    });
    
    // Handle window resize
    let resizeTimer;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
            if (window.innerWidth > 1024 && navMenu.classList.contains('open')) {
                navMenu.classList.remove('open');
                navMenu.style.maxHeight = '';
                navMenu.style.opacity = '';
                navMenu.style.transform = '';
                navToggle.setAttribute('aria-expanded', 'false');
                
                hamburgerLines.forEach(line => {
                    line.style.transition = '';
                    line.style.transform = '';
                    line.style.opacity = '';
                });

                unlockBodyScroll();
            }
        }, 250);
    });
}

// ==============================================
// PHOTO CAROUSEL FUNCTIONALITY
// ==============================================

let currentSlide = 0;
let slidesCount = 0;
let autoPlayInterval;

function initCarousel() {
    const carouselContainer = document.querySelector('.carousel-container');
    const slides = document.querySelectorAll('.carousel-slide');
    const dots = document.querySelectorAll('.carousel-dot');
    
    if (!carouselContainer || slides.length === 0) {
        return;
    }
    
    slidesCount = slides.length;
    
    // Initialize first slide
    updateCarousel();

    if (slidesCount < 2) {
        return;
    }
    
    // Add dot click events
    dots.forEach((dot, index) => {
        dot.addEventListener('click', () => goToSlide(index));
    });
    
    // Auto-play functionality
    startAutoPlay();
    
    // Pause auto-play on hover
    carouselContainer.addEventListener('mouseenter', stopAutoPlay);
    carouselContainer.addEventListener('mouseleave', startAutoPlay);
    
    // Touch/swipe support for mobile
    let startX = 0;
    let endX = 0;
    
    carouselContainer.addEventListener('touchstart', (e) => {
        startX = e.touches[0].clientX;
    });
    
    carouselContainer.addEventListener('touchend', (e) => {
        endX = e.changedTouches[0].clientX;
        handleSwipe();
    });
    
    function handleSwipe() {
        const swipeThreshold = 50;
        const diff = startX - endX;
        
        if (Math.abs(diff) > swipeThreshold) {
            if (diff > 0) {
                changeSlide(1); // Swipe left
            } else {
                changeSlide(-1); // Swipe right
            }
        }
    }
}

function changeSlide(direction) {
    currentSlide = (currentSlide + direction + slidesCount) % slidesCount;
    updateCarousel();
    resetAutoPlay();
}

function goToSlide(index) {
    currentSlide = index;
    updateCarousel();
    resetAutoPlay();
}

function updateCarousel() {
    const slides = document.querySelectorAll('.carousel-slide');
    const dots = document.querySelectorAll('.carousel-dot');
    
    // Update slides
    slides.forEach((slide, index) => {
        if (index === currentSlide) {
            slide.classList.add('active');
        } else {
            slide.classList.remove('active');
        }
    });
    
    // Update dots
    dots.forEach((dot, index) => {
        if (index === currentSlide) {
            dot.classList.add('active');
        } else {
            dot.classList.remove('active');
        }
    });
}

function startAutoPlay() {
    if (autoPlayInterval) return;
    
    autoPlayInterval = setInterval(() => {
        changeSlide(1);
    }, 5000);
}

function stopAutoPlay() {
    if (autoPlayInterval) {
        clearInterval(autoPlayInterval);
        autoPlayInterval = null;
    }
}

function resetAutoPlay() {
    stopAutoPlay();
    startAutoPlay();
}

// ==============================================
// SMOOTH SCROLLING
// ==============================================

function initSmoothScrolling() {
    const links = document.querySelectorAll('a[href^="#"]');
    
    links.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('href').substring(1);
            const targetElement = document.getElementById(targetId);
            
            if (targetElement) {
                const navbar = document.querySelector('.desktop-nav');
                const navbarHeight = navbar ? navbar.offsetHeight : 0;
                
                // Enhanced mobile support - account for mobile navbar height
                const isMobile = window.innerWidth <= 1023;
                const mobileOffset = isMobile ? 20 : 20; // Consistent offset for both
                const targetPosition = targetElement.offsetTop - navbarHeight - mobileOffset;
                
                // Close mobile menu if open (for mobile nav links)
                const navMenu = document.querySelector('.nav-menu');
                if (navMenu && navMenu.classList.contains('open')) {
                    // Close mobile menu first
                    navMenu.classList.remove('open');
                    navMenu.style.maxHeight = '0px';
                    navMenu.style.opacity = '0';
                    navMenu.style.transform = 'translateY(-10px)';

                    const navToggle = document.querySelector('.nav-toggle');
                    if (navToggle) navToggle.setAttribute('aria-expanded', 'false');
                    document.querySelectorAll('.hamburger-line').forEach((line) => {
                        line.style.transition = 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)';
                        line.style.transform = '';
                        line.style.opacity = '';
                    });
                    
                    unlockBodyScroll();

                    // Wait for menu to close, then scroll
                    setTimeout(() => {
                        // Recalculate position after menu closes
                        const updatedNavbarHeight = navbar ? navbar.offsetHeight : 0;
                        const updatedTargetPosition = targetElement.offsetTop - updatedNavbarHeight - mobileOffset;
                        
                        window.scrollTo({
                            top: updatedTargetPosition,
                            behavior: 'smooth'
                        });
                    }, 300);
                } else {
                    // Direct scroll if menu is not open
                    window.scrollTo({
                        top: targetPosition,
                        behavior: 'smooth'
                    });
                }
            }
        });
    });
}

// ==============================================
// BACK TO TOP BUTTON
// ==============================================

function initBackToTop() {
    if (document.querySelector('.back-to-top')) return;

    const backToTopBtn = document.createElement('button');
    backToTopBtn.type = 'button';
    backToTopBtn.className = 'back-to-top';
    backToTopBtn.setAttribute('aria-label', 'Back to top');
    backToTopBtn.innerHTML = '<i class="fas fa-arrow-up" aria-hidden="true"></i>';

    backToTopBtn.addEventListener('click', () => {
        const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({
            top: 0,
            behavior: prefersReduced ? 'auto' : 'smooth'
        });
    });

    // Append to <html>, not <body>: body uses translateZ(0) for Safari scroll
    // which turns position:fixed into position:absolute relative to the document.
    document.documentElement.appendChild(backToTopBtn);
    window.addEventListener('scroll', toggleBackToTop, { passive: true });
    toggleBackToTop();
}

function toggleBackToTop() {
    const backToTopBtn = document.querySelector('.back-to-top');
    if (!backToTopBtn) return;

    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    // Appear once the user has left most of the hero — stay available the rest of the way
    const threshold = Math.min(420, Math.round(window.innerHeight * 0.55));
    backToTopBtn.classList.toggle('show', scrollTop > threshold);
}

// ==============================================
// INTERSECTION OBSERVER FOR SCROLL ANIMATIONS
// ==============================================

function initIntersectionObserver() {
    // Professional scroll reveals: animate feature cards, never blank out whole sections.
    // Hiding tall .section blocks caused long empty stretches on mobile while waiting
    // for IntersectionObserver — especially Education / Selected Work.
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobile = window.matchMedia('(max-width: 768px)').matches;

    const style = document.createElement('style');
    style.textContent = `
        .scroll-animate {
            opacity: 0;
            transform: translate3d(0, 18px, 0);
            transition:
                opacity 0.55s cubic-bezier(0.22, 1, 0.36, 1),
                transform 0.55s cubic-bezier(0.22, 1, 0.36, 1);
            will-change: opacity, transform;
        }
        .scroll-animate.animate-in {
            opacity: 1;
            transform: translate3d(0, 0, 0);
            will-change: auto;
        }
        @media (max-width: 768px) {
            .scroll-animate {
                transform: translate3d(0, 10px, 0);
                transition:
                    opacity 0.42s cubic-bezier(0.22, 1, 0.36, 1),
                    transform 0.42s cubic-bezier(0.22, 1, 0.36, 1);
            }
        }
        @media (prefers-reduced-motion: reduce) {
            .scroll-animate,
            .scroll-animate.animate-in {
                opacity: 1 !important;
                transform: none !important;
                transition: none !important;
                will-change: auto !important;
            }
            .quote-block,
            .quote-dot {
                transition: none !important;
            }
        }

        .rotating-quotes-container { min-height: 120px; }
        .quote-block { will-change: opacity; }
        .quote-dot {
            cursor: pointer;
            border: none;
            background: none;
            padding: 0;
            margin: 0;
        }
        .quote-dot:focus { outline: 2px solid #C4A35A; outline-offset: 2px; }
        .quote-dot:focus:not(:focus-visible) { outline: none; }

        @media (max-width: 768px) {
            .rotating-quotes-container {
                min-height: 110px;
                padding: 1rem !important;
            }
            .quote-block p {
                font-size: 1rem !important;
                line-height: 1.6 !important;
                word-wrap: break-word;
            }
            .quote-dot {
                width: 12px !important;
                height: 12px !important;
                margin: 0 4px !important;
            }
            .quote-block {
                word-break: break-word;
                overflow-wrap: break-word;
            }
        }
        @media (max-width: 480px) {
            .rotating-quotes-container {
                min-height: 96px;
                padding: 0.85rem !important;
            }
            .quote-block p {
                font-size: 0.92rem !important;
                line-height: 1.55 !important;
            }
            .quote-dot {
                width: 10px !important;
                height: 10px !important;
                margin: 0 3px !important;
            }
        }
    `;
    document.head.appendChild(style);

    if (reduceMotion) {
        return;
    }

    const selectors = [
        '#about .about-lead',
        '#about .about-body',
        '#about .about-strip-card',
        '#about .about-verse',
        '#education .masters-card',
        '#education .edu-degree-grid > *',
        '#education .edu-course',
        '#education .edu-github-strip',
        '#education .github-chart-card',
        '#certifications .cred-group',
        '#certifications .cred-explainer',
        '#certifications .cred-cta',
        '#projects .sw-card',
        '#projects .sw-more-card',
        '#projects .sw-cta',
        '#notes .notes-card',
        '#notes .notes-substack',
        '#notes .notes-quote'
    ];

    const animatedElements = document.querySelectorAll(selectors.join(', '));
    if (animatedElements.length === 0) {
        return;
    }

    const staggerMs = isMobile ? 45 : 70;
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const el = entry.target;
            const delay = Number(el.dataset.revealDelay || 0);
            if (delay > 0) {
                window.setTimeout(() => el.classList.add('animate-in'), delay);
            } else {
                el.classList.add('animate-in');
            }
            observer.unobserve(el);
        });
    }, {
        // Start the reveal slightly before the card is fully on screen so mobile
        // never scrolls through blank/invisible content.
        threshold: isMobile ? 0.06 : 0.12,
        rootMargin: isMobile ? '0px 0px 18% 0px' : '0px 0px 8% 0px'
    });

    // Stagger siblings within a shared parent for a polished cascade.
    const delayCounters = new WeakMap();
    animatedElements.forEach((element) => {
        const parent = element.parentElement;
        const index = parent ? (delayCounters.get(parent) || 0) : 0;
        if (parent) delayCounters.set(parent, index + 1);
        element.dataset.revealDelay = String(Math.min(index, 5) * staggerMs);
        element.classList.add('scroll-animate');
        observer.observe(element);
    });
}

// ==============================================
// ROTATING QUOTES FUNCTIONALITY
// ==============================================

function initRotatingQuotes() {
    const quotes = [
        {
            text: "Commit to the Lord whatever you do, and he will establish your plans.",
            author: "Proverbs 16:3"
        },
        {
            text: "Trust in the Lord with all your heart and lean not on your own understanding; in all your ways submit to him, and he will make your paths straight.",
            author: "Proverbs 3:5–6"
        },
        {
            text: "Every next level will demand a different version of you.",
            author: "Leonardo DiCaprio"
        },
        {
            text: "Do you see someone skilled in their work? They will serve before kings; they will not serve before officials of low rank.",
            author: "Proverbs 22:29"
        },
        {
            text: "Whoever can be trusted with very little can also be trusted with much, and whoever is dishonest with very little will also be dishonest with much.",
            author: "Luke 16:10 (NIV)"
        },
        {
            text: "A good name is more desirable than great riches; to be esteemed is better than silver or gold.",
            author: "Proverbs 22:1 (NIV)"
        },
        {
            text: "Be at war with your vices, at peace with your neighbors, and let every New Year find you a better man.",
            author: "Benjamin Franklin"
        },
        {
            text: "The key is to keep company only with people who uplift you, whose presence calls forth your best.",
            author: "Epictetus"
        }
    ];

    // Get DOM elements with error checking
    const quoteText = document.getElementById('quote-text');
    const quoteAuthor = document.getElementById('quote-author');
    const quoteBlock = document.getElementById('quote-block');
    const quoteDots = document.querySelectorAll('.quote-dot');
    const quotesContainer = document.querySelector('.rotating-quotes-container');
    const loadingIndicator = document.getElementById('quote-loading');
    
    // Early return if essential elements are missing
    if (!quoteText || !quoteAuthor || !quoteBlock || quoteDots.length === 0) {
        console.warn('Rotating quotes: Required elements not found');
        return;
    }

    let currentQuoteIndex = 0;
    let autoRotateInterval = null;
    let isTransitioning = false;
    let isHovered = false;
    let isPaused = false;

    // Smooth transition function with fade effect
    function updateQuote(index, skipTransition = false) {
        if (isTransitioning || index === currentQuoteIndex) return;
        
        const quote = quotes[index];
        if (!quote) {
            console.error('Rotating quotes: Invalid quote index', index);
            return;
        }

        isTransitioning = true;
        
        // Show loading indicator for longer quotes
        if (quote.text.length > 100 && loadingIndicator) {
            loadingIndicator.style.opacity = '1';
        }

        if (skipTransition) {
            // Immediate update without transition
            quoteText.textContent = `"${quote.text}"`;
            quoteAuthor.textContent = `— ${quote.author}`;
            updateDots(index);
            currentQuoteIndex = index;
            isTransitioning = false;
            if (loadingIndicator) loadingIndicator.style.opacity = '0';
            return;
        }

        // Smooth fade transition
        quoteBlock.style.opacity = '0';
        quoteBlock.style.transform = 'translateY(10px)';
        
        setTimeout(() => {
            // Update content
            quoteText.textContent = `"${quote.text}"`;
            quoteAuthor.textContent = `— ${quote.author}`;
            
            // Update dots
            updateDots(index);
            
            // Fade back in
            quoteBlock.style.opacity = '1';
            quoteBlock.style.transform = 'translateY(0)';
            
            currentQuoteIndex = index;
            isTransitioning = false;
            
            if (loadingIndicator) loadingIndicator.style.opacity = '0';
        }, 250); // Half of transition duration
    }

    function updateDots(index) {
        quoteDots.forEach((dot, i) => {
            const isActive = i === index;
            dot.classList.toggle('is-active', isActive);
            dot.classList.remove('bg-blue-500', 'bg-gray-600', 'hover:bg-gray-400');
            dot.setAttribute('aria-pressed', isActive ? 'true' : 'false');
            dot.setAttribute('aria-selected', isActive ? 'true' : 'false');
            dot.setAttribute('tabindex', isActive ? '0' : '-1');
        });
    }

    function nextQuote() {
        if (isTransitioning || isPaused) return;
        const nextIndex = (currentQuoteIndex + 1) % quotes.length;
        updateQuote(nextIndex);
    }

    function startAutoRotate() {
        if (autoRotateInterval || isPaused) return;
        
        // Enhanced mobile detection
        const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
        const isSmallScreen = window.innerWidth <= 768;
        const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
        
        // Determine if we're on a mobile device (more comprehensive check)
        const isMobileDevice = isMobile || (isSmallScreen && isTouchDevice);
        
        // Adjust timing based on device type and screen size
        let intervalTime;
        if (isMobileDevice) {
            if (window.innerWidth <= 480) {
                intervalTime = 9000; // Extra long for very small screens
            } else {
                intervalTime = 8000; // Long for mobile
            }
        } else {
            intervalTime = 7000; // Standard for desktop
        }
        
        autoRotateInterval = setInterval(() => {
            if (!isHovered && !isPaused) {
                nextQuote();
            }
        }, intervalTime);
    }

    function stopAutoRotate() {
        if (autoRotateInterval) {
            clearInterval(autoRotateInterval);
            autoRotateInterval = null;
        }
    }

    function resetAutoRotate() {
        stopAutoRotate();
        if (!isPaused) {
            startAutoRotate();
        }
    }

    // Enhanced dot click events with debouncing
    let clickTimeout = null;
    quoteDots.forEach((dot, index) => {
        dot.addEventListener('click', (e) => {
            e.preventDefault();
            
            // Debounce rapid clicks
            if (clickTimeout) {
                clearTimeout(clickTimeout);
            }
            
            clickTimeout = setTimeout(() => {
                if (!isTransitioning) {
                    updateQuote(index);
                    resetAutoRotate();
                }
            }, 100);
        });

        // Keyboard support with enhanced mobile accessibility
        dot.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                dot.click();
            } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
                e.preventDefault();
                const currentIndex = parseInt(dot.getAttribute('data-quote'));
                let newIndex;
                
                if (e.key === 'ArrowLeft') {
                    newIndex = currentIndex > 0 ? currentIndex - 1 : quotes.length - 1;
                } else {
                    newIndex = currentIndex < quotes.length - 1 ? currentIndex + 1 : 0;
                }
                
                updateQuote(newIndex);
                resetAutoRotate();
                
                // Update focus to the new active dot
                const newDot = document.querySelector(`[data-quote="${newIndex}"]`);
                if (newDot) {
                    newDot.focus();
                }
            }
        });
    });

    // Enhanced hover handling
    if (quotesContainer) {
        quotesContainer.addEventListener('mouseenter', () => {
            isHovered = true;
            stopAutoRotate();
        });
        
        quotesContainer.addEventListener('mouseleave', () => {
            isHovered = false;
            if (!isPaused) {
                startAutoRotate();
            }
        });

        // Enhanced touch support for mobile
        let touchStartTime = 0;
        let touchMoved = false;
        
        quotesContainer.addEventListener('touchstart', () => {
            touchStartTime = Date.now();
            touchMoved = false;
            isHovered = true;
            stopAutoRotate();
        });
        
        quotesContainer.addEventListener('touchmove', () => {
            touchMoved = true;
        });
        
        quotesContainer.addEventListener('touchend', () => {
            const touchDuration = Date.now() - touchStartTime;
            
            // If it was a quick tap (not a scroll), don't resume immediately
            if (!touchMoved && touchDuration < 500) {
                setTimeout(() => {
                    isHovered = false;
                    if (!isPaused) {
                        startAutoRotate();
                    }
                }, 3000); // Resume after 3 seconds for quick taps
            } else {
                // For longer touches or scrolls, resume sooner
                setTimeout(() => {
                    isHovered = false;
                    if (!isPaused) {
                        startAutoRotate();
                    }
                }, 1500);
            }
        });
        
        // Handle touch cancellation
        quotesContainer.addEventListener('touchcancel', () => {
            isHovered = false;
            if (!isPaused) {
                startAutoRotate();
            }
        });
    }

    // Pause when page is not visible (performance optimization)
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            isPaused = true;
            stopAutoRotate();
        } else {
            isPaused = false;
            if (!isHovered) {
                startAutoRotate();
            }
        }
    });

    // Handle window resize
    let resizeTimeout = null;
    window.addEventListener('resize', () => {
        if (resizeTimeout) {
            clearTimeout(resizeTimeout);
        }
        
        resizeTimeout = setTimeout(() => {
            // Reset transitions on resize to prevent layout issues
            if (quoteBlock) {
                quoteBlock.style.transition = 'none';
                quoteBlock.style.opacity = '1';
                quoteBlock.style.transform = 'translateY(0)';
                
                setTimeout(() => {
                    quoteBlock.style.transition = 'all 0.5s ease-in-out';
                }, 50);
            }
        }, 250);
    });

    // Initialize with random quote for variety on each visit
    try {
        // Generate random starting index for variety on each site visit
        const randomStartIndex = Math.floor(Math.random() * quotes.length);
        updateQuote(randomStartIndex, true); // Skip transition on initial load
        startAutoRotate();
    } catch (error) {
        console.error('Rotating quotes initialization error:', error);
    }

    // Cleanup function for potential future use
    window.cleanupRotatingQuotes = () => {
        stopAutoRotate();
        if (clickTimeout) clearTimeout(clickTimeout);
        if (resizeTimeout) clearTimeout(resizeTimeout);
    };
}

// ==============================================
// INITIALIZATION
// ==============================================

function initHeroDropdown() {
    // Button removed; no-op to avoid errors if called
}

function initMobileHeightFixes() {
    // Function to set CSS custom property for mobile height
    function setMobileHeight() {
        const vh = window.innerHeight * 0.01;
        document.documentElement.style.setProperty('--vh', `${vh}px`);
        
        // Also set dynamic viewport height if supported
        if (CSS.supports('height', '100dvh')) {
            document.documentElement.style.setProperty('--dvh', '100dvh');
        } else {
            document.documentElement.style.setProperty('--dvh', `${window.innerHeight}px`);
        }
    }
    
    // Set initial height
    setMobileHeight();
    
    // Update on resize and orientation change
    window.addEventListener('resize', setMobileHeight);
    window.addEventListener('orientationchange', () => {
        // Wait for orientation change to complete
        setTimeout(setMobileHeight, 100);
    });
    
    // Avoid scroll-bound updates here; frequent style writes can cause
    // stutter near page end on mobile browsers with dynamic toolbars.
}

// Skills Toggle Function
function toggleMoreSkills() {
    const content = document.getElementById('more-skills-content');
    const icon = document.getElementById('more-skills-icon');
    
    if (content && icon) {
        const isHidden = content.classList.contains('hidden');
        
        if (isHidden) {
            content.classList.remove('hidden');
            icon.style.transform = 'rotate(180deg)';
            trackEvent('skills_expanded', { section: 'technical_skills' });
        } else {
            content.classList.add('hidden');
            icon.style.transform = 'rotate(0deg)';
            trackEvent('skills_collapsed', { section: 'technical_skills' });
        }
    }
}

// ==============================================
// ACTIVE NAV-LINK HIGHLIGHTING
// ==============================================
//
// Toggles `.active` + aria-current="location" on the nav link whose
// href="#section-id" matches the section currently most visible in the
// viewport. Uses one IntersectionObserver shared across desktop + mobile
// menu items.

function initActiveSection() {
    const sectionIds = ['home', 'about', 'projects', 'notes', 'education', 'certifications'];
    const sections = sectionIds
        .map((id) => document.getElementById(id))
        .filter(Boolean);
    if (sections.length === 0) return;

    // Group nav links by the hash they point to (works for both desktop and mobile menus)
    const linksByTarget = new Map();
    document.querySelectorAll('.nav-link[href^="#"]').forEach((link) => {
        const id = link.getAttribute('href').slice(1);
        if (!linksByTarget.has(id)) linksByTarget.set(id, []);
        linksByTarget.get(id).push(link);
    });
    if (linksByTarget.size === 0) return;

    // Track each section's current intersection ratio so we can pick the most-visible one
    const ratios = new Map(sections.map((s) => [s.id, 0]));
    let currentActive = null;

    function setActive(id) {
        if (id === currentActive) return;
        currentActive = id;
        linksByTarget.forEach((links, targetId) => {
            const isActive = targetId === id;
            links.forEach((link) => {
                link.classList.toggle('active', isActive);
                if (isActive) {
                    link.setAttribute('aria-current', 'location');
                } else {
                    link.removeAttribute('aria-current');
                }
            });
        });
    }

    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                ratios.set(entry.target.id, entry.intersectionRatio);
            });
            // Pick the section with the highest visible ratio (ties broken by document order)
            let bestId = null;
            let bestRatio = 0;
            for (const id of sectionIds) {
                const r = ratios.get(id) || 0;
                if (r > bestRatio) {
                    bestRatio = r;
                    bestId = id;
                }
            }
            if (bestId && bestRatio > 0.05) setActive(bestId);
        },
        {
            // Multiple thresholds so we re-evaluate as sections scroll through
            threshold: [0, 0.15, 0.35, 0.55, 0.75, 1],
            // Discount the top 80px (where the navbar visually lives) so a section
            // counts as "active" when its body fills the viewport, not when its
            // top edge is hidden under future sticky-nav chrome.
            rootMargin: '-80px 0px -40% 0px',
        }
    );

    sections.forEach((s) => observer.observe(s));

    // Default to "home" on initial load if nothing else has fired yet
    setActive('home');
}

function initializeApp() {
    try {
        // Initialize enhanced components
        initNavbar();
        initActiveSection();
        initCarousel();
        initSmoothScrolling();
        initHeroDropdown();
        initMobileHeightFixes();
        initIntersectionObserver();
        initBackToTop();
        initRotatingQuotes();
        
        // Initialize analytics tracking
        initAnalytics();
        
        // Initialize skills toggle
        const toggle = document.querySelector('.more-skills-toggle');
        if (toggle) {
            toggle.addEventListener('click', toggleMoreSkills);
        }
    } catch (error) {
        console.error('Error during initialization:', error);
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeApp);
} else {
    initializeApp();
}

// Fallback initialization after a short delay
setTimeout(() => {
    if (!document.querySelector('.back-to-top')) {
        initializeApp();
    }
}, 1000);

