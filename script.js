document.addEventListener('DOMContentLoaded', () => {
    
    /* ==========================================================================
       1. FIXED HEADER NAVIGATION STATE ON SCROLL
       ========================================================================== */
    const header = document.querySelector('.main-header');
    
    const handleScroll = () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    };
    
    window.addEventListener('scroll', handleScroll);
    handleScroll(); // Run once at load
    
    /* ==========================================================================
       2. MOBILE HAMBURGER MENU ACTIONS & ACCESSIBILITY
       ========================================================================== */
    const menuToggle = document.querySelector('.menu-toggle');
    const mainNav = document.getElementById('main-nav');
    const navLinks = document.querySelectorAll('.nav-link');
    
    const toggleMenu = () => {
        const isOpened = menuToggle.getAttribute('aria-expanded') === 'true';
        menuToggle.setAttribute('aria-expanded', !isOpened);
        mainNav.classList.toggle('open');
        document.body.classList.toggle('no-scroll');
    };
    
    const closeMenu = () => {
        menuToggle.setAttribute('aria-expanded', 'false');
        mainNav.classList.remove('open');
        document.body.classList.remove('no-scroll');
    };
    
    menuToggle.addEventListener('click', toggleMenu);
    
    // Auto-close menu when clicking a link
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            closeMenu();
            
            // Set active state on click manually
            navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');
        });
    });
    
    // Close mobile menu on resize to desktop view
    window.addEventListener('resize', () => {
        if (window.innerWidth > 768) {
            closeMenu();
        }
    });

    /* ==========================================================================
       3. INTERSECTION OBSERVER FOR ENTRY SCROLL REVEALS
       ========================================================================== */
    const revealElements = document.querySelectorAll(
        '.reveal-fade, .reveal-fade-up, .reveal-fade-left, .reveal-fade-right'
    );
    
    const revealObserverOptions = {
        threshold: 0.15,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const element = entry.target;
                const delay = element.getAttribute('data-delay') || 0;
                
                setTimeout(() => {
                    element.classList.add('active');
                }, delay);
                
                observer.unobserve(element); // Stop observing once revealed
            }
        });
    }, revealObserverOptions);
    
    revealElements.forEach(element => {
        revealObserver.observe(element);
    });

    /* ==========================================================================
       4. DYNAMIC FOLLOWERS/POST STATS COUNTING ANIMATION
       ========================================================================== */
    const statsNumbers = document.querySelectorAll('.stats-num');
    let hasAnimatedStats = false;
    
    const formatNumber = (num) => {
        // Formats number into Brazilian standard: 25000 -> "+25k", 1386 -> "+1.300"
        if (num >= 10000) {
            return `+${Math.floor(num / 1000)}k`;
        }
        return `+${num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".")}`;
    };

    const animateStats = () => {
        statsNumbers.forEach(stat => {
            const target = parseInt(stat.getAttribute('data-target'), 10);
            const duration = 2000; // Animation duration in ms
            const stepTime = 30; // Step update interval in ms
            const steps = duration / stepTime;
            const increment = target / steps;
            let current = 0;
            
            const timer = setInterval(() => {
                current += increment;
                if (current >= target) {
                    stat.textContent = formatNumber(target);
                    clearInterval(timer);
                } else {
                    stat.textContent = formatNumber(Math.floor(current));
                }
            }, stepTime);
        });
    };
    
    const statsSection = document.querySelector('.instagram-banner');
    if (statsSection) {
        const statsObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && !hasAnimatedStats) {
                    hasAnimatedStats = true;
                    animateStats();
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.5 });
        
        statsObserver.observe(statsSection);
    }

    /* ==========================================================================
       5. LAZY LOADING IMAGES FOR PERFORMANCE
       ========================================================================== */
    const lazyImages = document.querySelectorAll('img.lazy-load');
    
    const lazyObserverOptions = {
        root: null,
        threshold: 0.05,
        rootMargin: '0px 0px 200px 0px' // Load ahead of viewport view
    };
    
    const lazyObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                const src = img.getAttribute('data-src');
                
                if (src) {
                    img.src = src;
                    img.addEventListener('load', () => {
                        img.classList.add('loaded');
                    });
                }
                observer.unobserve(img);
            }
        });
    }, lazyObserverOptions);
    
    lazyImages.forEach(img => {
        lazyObserver.observe(img);
    });

    /* ==========================================================================
       6. INTERACTIVE LIGHTBOX GALLERY SYSTEM
       ========================================================================== */
    const galleryItems = document.querySelectorAll('.gallery-item');
    const lightbox = document.getElementById('gallery-lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxTitle = document.getElementById('lightbox-title');
    const lightboxDesc = document.getElementById('lightbox-desc');
    const closeBtn = document.querySelector('.lightbox-close');
    const prevBtn = document.querySelector('.lightbox-prev');
    const nextBtn = document.querySelector('.lightbox-next');
    
    let currentIndex = 0;
    
    // Extract metadata structured from DOM
    const galleryData = Array.from(galleryItems).map(item => {
        const img = item.querySelector('img');
        const h3 = item.querySelector('.gallery-overlay h3');
        const p = item.querySelector('.gallery-overlay p');
        return {
            src: img.getAttribute('data-src') || img.src,
            alt: img.alt,
            title: h3 ? h3.textContent : '',
            desc: p ? p.textContent : ''
        };
    });
    
    const openLightbox = (index) => {
        currentIndex = index;
        updateLightboxContent();
        lightbox.classList.add('active');
        lightbox.setAttribute('aria-hidden', 'false');
        document.body.classList.add('no-scroll');
    };
    
    const closeLightbox = () => {
        lightbox.classList.remove('active');
        lightbox.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('no-scroll');
    };
    
    const updateLightboxContent = () => {
        const item = galleryData[currentIndex];
        lightboxImg.src = item.src;
        lightboxImg.alt = item.alt;
        lightboxTitle.textContent = item.title;
        lightboxDesc.textContent = item.desc;
    };
    
    const showPrevImage = (e) => {
        e.stopPropagation();
        currentIndex = (currentIndex - 1 + galleryData.length) % galleryData.length;
        updateLightboxContent();
    };
    
    const showNextImage = (e) => {
        e.stopPropagation();
        currentIndex = (currentIndex + 1) % galleryData.length;
        updateLightboxContent();
    };
    
    // Event listeners for open
    galleryItems.forEach(item => {
        item.addEventListener('click', () => {
            const index = parseInt(item.getAttribute('data-index'), 10);
            openLightbox(index);
        });
    });
    
    // Event listeners for controls
    closeBtn.addEventListener('click', closeLightbox);
    prevBtn.addEventListener('click', showPrevImage);
    nextBtn.addEventListener('click', showNextImage);
    
    // Click outside image to close
    lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) {
            closeLightbox();
        }
    });
    
    // Keyboard navigation (Esc to close, arrows for nav)
    document.addEventListener('keydown', (e) => {
        if (!lightbox.classList.contains('active')) return;
        
        if (e.key === 'Escape') {
            closeLightbox();
        } else if (e.key === 'ArrowLeft') {
            currentIndex = (currentIndex - 1 + galleryData.length) % galleryData.length;
            updateLightboxContent();
        } else if (e.key === 'ArrowRight') {
            currentIndex = (currentIndex + 1) % galleryData.length;
            updateLightboxContent();
        }
    });

    /* ==========================================================================
       7. ACTIVE NAV LINK HIGHLIGHT ON SCROLL
       ========================================================================== */
    const sections = document.querySelectorAll('section[id]');
    
    const navHighlighter = () => {
        const scrollY = window.pageYOffset;
        
        sections.forEach(current => {
            const sectionHeight = current.offsetHeight;
            const sectionTop = current.offsetTop - (parseInt(getComputedStyle(document.documentElement).getPropertyValue('--header-height'), 10) + 20);
            const sectionId = current.getAttribute('id');
            
            if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
                document.querySelector(`.nav-links a[href*=${sectionId}]`)?.classList.add('active');
            } else {
                document.querySelector(`.nav-links a[href*=${sectionId}]`)?.classList.remove('active');
            }
        });
    };
    
    window.addEventListener('scroll', navHighlighter);
});
