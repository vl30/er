/**
 * CAFE ACUMALAKA - MAIN JAVASCRIPT
 * Created by: Naufal Dzakwan
 */

(function() {
    'use strict';

    // ===================================
    // RESET SCROLL ON REFRESH
    // ===================================
    // Force scroll to top on page load/refresh
    if (history.scrollRestoration) {
        history.scrollRestoration = 'manual';
    }
    window.scrollTo(0, 0);

    // ===================================
    // COFFEE QUOTES
    // ===================================
    const coffeeQuotes = [
        "Coffee is a hug in a mug",
        "Life begins after coffee",
        "Espresso yourself",
        "But first, coffee",
        "Coffee: because adulting is hard",
        "Good ideas start with great coffee",
        "Coffee is my love language",
        "Rise and grind",
        "Sip happens, coffee helps",
        "Coffee: the most important meal of the day"
    ];

    function getRandomQuote() {
        return coffeeQuotes[Math.floor(Math.random() * coffeeQuotes.length)];
    }

    // Set random quote IMMEDIATELY (before page load)
    const loadingQuote = document.getElementById('loadingQuote');
    if (loadingQuote) {
        loadingQuote.textContent = getRandomQuote();
    }

    // ===================================
    // PRELOADER
    // ===================================
    window.addEventListener('load', function() {
        const preloader = document.getElementById('preloader');
        
        if (preloader) {
            setTimeout(() => {
                preloader.classList.add('hidden');
                setTimeout(() => {
                    preloader.style.display = 'none';
                }, 500);
            }, 800); // Reduced from 1500ms to 800ms
        }
    });

    // ===================================
    // NAVBAR SCROLL EFFECT
    // ===================================
    const navbar = document.getElementById('mainNav');
    
    function handleNavbarScroll() {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    }

    window.addEventListener('scroll', handleNavbarScroll);

    // ===================================
    // HERO SCROLL EFFECT
    // ===================================
    const heroInitial = document.getElementById('heroInitial');
    const heroContent = document.getElementById('heroContent');
    let contentShown = false;
    
    function showHeroContent() {
        if (!contentShown) {
            contentShown = true;
            
            // Fade out initial
            if (heroInitial) {
                heroInitial.style.transition = 'opacity 0.6s ease';
                heroInitial.style.opacity = '0';
                heroInitial.style.pointerEvents = 'none';
            }
            
            // Fade in content
            if (heroContent) {
                heroContent.style.transition = 'opacity 0.6s ease';
                heroContent.style.opacity = '1';
            }
        }
    }
    
    // Trigger on scroll
    let scrollTimeout;
    window.addEventListener('scroll', function() {
        if (!contentShown && window.scrollY > 50) {
            clearTimeout(scrollTimeout);
            scrollTimeout = setTimeout(showHeroContent, 100);
        }
    });
    
    // Trigger on scroll indicator click
    const scrollIndicator = document.querySelector('.scroll-indicator');
    if (scrollIndicator) {
        scrollIndicator.addEventListener('click', function() {
            showHeroContent();
        });
    }

    // ===================================
    // LIVE CLOCK
    // ===================================
    function updateClock() {
        const clockElement = document.getElementById('liveClock');
        if (clockElement) {
            const now = new Date();
            const hours = String(now.getHours()).padStart(2, '0');
            const minutes = String(now.getMinutes()).padStart(2, '0');
            const seconds = String(now.getSeconds()).padStart(2, '0');
            clockElement.textContent = `${hours}:${minutes}:${seconds}`;
        }
    }

    setInterval(updateClock, 1000);
    updateClock();

    // ===================================
    // LIVE CUSTOMER COUNT ANIMATION
    // ===================================
    function animateCustomerCount() {
        const customerElement = document.getElementById('liveCustomers');
        if (customerElement) {
            setInterval(() => {
                const currentCount = parseInt(customerElement.textContent);
                const change = Math.floor(Math.random() * 5) - 2; // -2 to +2
                const newCount = Math.max(50, Math.min(100, currentCount + change));
                customerElement.textContent = newCount;
            }, 5000);
        }
    }

    animateCustomerCount();

    // ===================================
    // PARTICLES.JS CONFIGURATION
    // ===================================
    if (typeof particlesJS !== 'undefined' && document.getElementById('particles-js')) {
        particlesJS('particles-js', {
            particles: {
                number: {
                    value: 50,
                    density: {
                        enable: true,
                        value_area: 800
                    }
                },
                color: {
                    value: '#F5F5DC'
                },
                shape: {
                    type: 'circle',
                    stroke: {
                        width: 0,
                        color: '#000000'
                    }
                },
                opacity: {
                    value: 0.3,
                    random: true,
                    anim: {
                        enable: true,
                        speed: 1,
                        opacity_min: 0.1,
                        sync: false
                    }
                },
                size: {
                    value: 3,
                    random: true,
                    anim: {
                        enable: true,
                        speed: 2,
                        size_min: 0.1,
                        sync: false
                    }
                },
                line_linked: {
                    enable: false
                },
                move: {
                    enable: true,
                    speed: 1,
                    direction: 'top',
                    random: true,
                    straight: false,
                    out_mode: 'out',
                    bounce: false
                }
            },
            interactivity: {
                detect_on: 'canvas',
                events: {
                    onhover: {
                        enable: true,
                        mode: 'bubble'
                    },
                    onclick: {
                        enable: true,
                        mode: 'repulse'
                    },
                    resize: true
                },
                modes: {
                    bubble: {
                        distance: 100,
                        size: 6,
                        duration: 2,
                        opacity: 0.8,
                        speed: 3
                    },
                    repulse: {
                        distance: 100,
                        duration: 0.4
                    }
                }
            },
            retina_detect: true
        });
    }

    // ===================================
    // AOS ANIMATION INITIALIZATION
    // ===================================
    if (typeof AOS !== 'undefined') {
        AOS.init({
            duration: 1000,
            easing: 'ease-in-out',
            once: true,
            mirror: false,
            offset: 100
        });
    }

    // ===================================
    // COUNTER ANIMATION
    // ===================================
    function animateCounter(element) {
        const target = parseInt(element.getAttribute('data-count'));
        const duration = 2000;
        const step = target / (duration / 16);
        let current = 0;

        const timer = setInterval(() => {
            current += step;
            if (current >= target) {
                element.textContent = target + '+';
                clearInterval(timer);
            } else {
                element.textContent = Math.floor(current);
            }
        }, 16);
    }

    // Intersection Observer for counter animation
    const counterObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !entry.target.classList.contains('counted')) {
                animateCounter(entry.target);
                entry.target.classList.add('counted');
            }
        });
    }, { threshold: 0.5 });

    document.querySelectorAll('.stat-number[data-count]').forEach(counter => {
        counterObserver.observe(counter);
    });

    // ===================================
    // SMOOTH SCROLL
    // ===================================
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (href !== '#' && href !== '') {
                e.preventDefault();
                const target = document.querySelector(href);
                if (target) {
                    const offsetTop = target.offsetTop - 80;
                    window.scrollTo({
                        top: offsetTop,
                        behavior: 'smooth'
                    });
                }
            }
        });
    });

    // ===================================
    // CART FUNCTIONALITY
    // ===================================
    let cart = JSON.parse(localStorage.getItem('acumalaka_cart')) || [];

    function updateCartUI() {
        const cartCount = document.getElementById('cartCount');
        const floatingCartCount = document.getElementById('floatingCartCount');
        
        if (cartCount) cartCount.textContent = cart.length;
        if (floatingCartCount) floatingCartCount.textContent = cart.length;
        
        localStorage.setItem('acumalaka_cart', JSON.stringify(cart));
    }

    // Add to cart buttons
    document.querySelectorAll('.btn-add-cart').forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            
            const productId = this.getAttribute('data-id');
            const productName = this.getAttribute('data-name');
            const productPrice = this.getAttribute('data-price');
            
            const item = {
                id: productId,
                name: productName,
                price: parseInt(productPrice),
                quantity: 1
            };
            
            // Check if item already in cart
            const existingItem = cart.find(i => i.id === productId);
            if (existingItem) {
                existingItem.quantity++;
            } else {
                cart.push(item);
            }
            
            updateCartUI();
            showNotification('Item added to cart!', 'success');
            
            // Button animation
            this.innerHTML = '<i class="fas fa-check"></i>';
            setTimeout(() => {
                this.innerHTML = '<i class="fas fa-plus"></i>';
            }, 1000);
        });
    });

    updateCartUI();

    // ===================================
    // NOTIFICATION SYSTEM
    // ===================================
    function showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check-circle' : 'info-circle'}"></i>
            <span>${message}</span>
        `;
        
        notification.style.cssText = `
            position: fixed;
            top: 100px;
            right: 20px;
            background: ${type === 'success' ? '#228B22' : '#8B4513'};
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 10px;
            box-shadow: 0 4px 6px rgba(0,0,0,0.1);
            z-index: 9999;
            display: flex;
            align-items: center;
            gap: 10px;
            animation: slideInRight 0.3s ease;
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => {
                notification.remove();
            }, 300);
        }, 3000);
    }

    // ===================================
    // GSAP ANIMATIONS (if available)
    // ===================================
    if (typeof gsap !== 'undefined') {
        // Hero title animation
        gsap.from('.hero-title', {
            duration: 1,
            y: 50,
            opacity: 0,
            ease: 'power3.out'
        });

        // Product cards stagger animation
        gsap.from('.product-card', {
            scrollTrigger: {
                trigger: '.product-card',
                start: 'top 80%'
            },
            duration: 0.6,
            y: 50,
            opacity: 0,
            stagger: 0.1,
            ease: 'power2.out'
        });
    }

    // ===================================
    // MOBILE MENU CLOSE ON CLICK
    // ===================================
    const navLinks = document.querySelectorAll('.nav-link');
    const navbarCollapse = document.querySelector('.navbar-collapse');
    
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (window.innerWidth < 992) {
                const bsCollapse = new bootstrap.Collapse(navbarCollapse, {
                    toggle: false
                });
                bsCollapse.hide();
            }
        });
    });

    // ===================================
    // LAZY LOADING IMAGES
    // ===================================
    if ('IntersectionObserver' in window) {
        const imageObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.dataset.src || img.src;
                    img.classList.add('loaded');
                    observer.unobserve(img);
                }
            });
        });

        document.querySelectorAll('img[data-src]').forEach(img => {
            imageObserver.observe(img);
        });
    }

    // ===================================
    // KEYBOARD SHORTCUTS
    // ===================================
    document.addEventListener('keydown', function(e) {
        // Ctrl + K: Focus search (if exists)
        if (e.ctrlKey && e.key === 'k') {
            e.preventDefault();
            const searchInput = document.getElementById('searchMenu');
            if (searchInput) searchInput.focus();
        }
        
        // Escape: Close modals/sidebars
        if (e.key === 'Escape') {
            const cartSidebar = document.getElementById('cartSidebar');
            if (cartSidebar && cartSidebar.classList.contains('active')) {
                cartSidebar.classList.remove('active');
            }
        }
    });

    // ===================================
    // PERFORMANCE OPTIMIZATION
    // ===================================
    // Debounce function
    function debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    // Throttle function
    function throttle(func, limit) {
        let inThrottle;
        return function() {
            const args = arguments;
            const context = this;
            if (!inThrottle) {
                func.apply(context, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    }

    // Apply throttle to scroll events
    window.addEventListener('scroll', throttle(handleNavbarScroll, 100));

    console.log('🎉 Cafe Acumalaka initialized successfully!');
    console.log('💻 Crafted by Naufal Dzakwan');

})();
