/* ==========================================================================
   THE MUKBANG CAFE - INTERACTIVE JAVASCRIPT
   Interactions: Preloader, Responsive Nav, Scroll Reveals, Tabs, Lightbox, Form
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

    /* ==========================================
       1. PRELOADER & VIDEO FALLBACK
       ========================================== */
    const preloader = document.getElementById('preloader');
    const body = document.body;
    
    // Add scroll lock class initially
    body.classList.add('preloader-active');

    let isLoaded = false;
    const minPreloadTime = 1800; // 1.8 seconds minimum load display
    const startTime = Date.now();

    // Function to close preloader with transitions
    const hidePreloader = () => {
        if (preloader && !preloader.classList.contains('fade-out')) {
            preloader.classList.add('fade-out');
            body.classList.remove('preloader-active');
            
            // Remove preloader from DOM after transition completes
            setTimeout(() => {
                preloader.style.display = 'none';
            }, 1000); // matches CSS transition duration
        }
    };

    // Event listener for window load
    window.addEventListener('load', () => {
        isLoaded = true;
        const elapsedTime = Date.now() - startTime;
        const remainingTime = Math.max(0, minPreloadTime - elapsedTime);

        // Hide preloader after remaining time to guarantee the min display duration
        setTimeout(hidePreloader, remainingTime);
    });

    // Fallback: hide preloader after 4 seconds max regardless of load state (e.g. slow video)
    setTimeout(() => {
        if (!isLoaded) {
            console.log('Preloader fallback triggered: page took too long to load.');
            hidePreloader();
        }
    }, 4000);


    /* ==========================================
       2. STICKY NAVBAR & MOBILE MENU TOGGLE
       ========================================== */
    const navbar = document.getElementById('navbar');
    const menuToggle = document.getElementById('menu-toggle');
    const navMenu = document.getElementById('nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');

    // Sticky Navbar on scroll
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // Mobile Hamburger Menu Toggle
    if (menuToggle && navMenu) {
        menuToggle.addEventListener('click', () => {
            navMenu.classList.toggle('active');
            // Change icon from bars to X mark
            const icon = menuToggle.querySelector('i');
            if (navMenu.classList.contains('active')) {
                icon.className = 'fa-solid fa-xmark';
            } else {
                icon.className = 'fa-solid fa-bars';
            }
        });
    }

    // Close Mobile Menu when clicking on a link
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (navMenu.classList.contains('active')) {
                navMenu.classList.remove('active');
                const icon = menuToggle.querySelector('i');
                icon.className = 'fa-solid fa-bars';
            }
        });
    });


    /* ==========================================
       3. INTERSECTION OBSERVER FOR ACTIVE NAV LINKS
       ========================================== */
    const sections = document.querySelectorAll('section');
    
    const activeSectionOptions = {
        root: null,
        rootMargin: '-20% 0px -60% 0px', // Trigger when section occupies the mid-upper viewport
        threshold: 0
    };

    const activeSectionObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const activeId = entry.target.getAttribute('id');
                
                navLinks.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === `#${activeId}`) {
                        link.classList.add('active');
                    }
                });
            }
        });
    }, activeSectionOptions);

    sections.forEach(section => {
        activeSectionObserver.observe(section);
    });


    /* ==========================================
       4. INTERSECTION OBSERVER FOR SCROLL REVEALS
       ========================================== */
    const revealElements = document.querySelectorAll('.scroll-reveal, .scroll-reveal-left, .scroll-reveal-right');

    const revealOptions = {
        root: null,
        rootMargin: '0px 0px -10% 0px', // Trigger when element is slightly inside the bottom viewport
        threshold: 0.1
    };

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
                // Once revealed, we don't need to observe it anymore
                revealObserver.unobserve(entry.target);
            }
        });
    }, revealOptions);

    revealElements.forEach(element => {
        revealObserver.observe(element);
    });


    /* ==========================================
       5. MENU TAB SWITCHER
       ========================================== */
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            const targetTab = button.getAttribute('data-tab');

            // Deactivate all buttons & contents
            tabButtons.forEach(btn => btn.classList.remove('active'));
            tabContents.forEach(content => {
                content.classList.remove('active');
            });

            // Activate current button
            button.classList.add('active');

            // Find target content, show it, then trigger smooth fade in
            const activeContent = document.getElementById(`content-${targetTab}`);
            if (activeContent) {
                activeContent.classList.add('active');
            }
        });
    });


    /* ==========================================
       6. MASONRY LIGHTBOX GALLERY
       ========================================== */
    const galleryItems = document.querySelectorAll('.gallery-item');
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxCaption = document.getElementById('lightbox-caption');
    const lightboxClose = document.getElementById('lightbox-close');
    const lightboxPrev = document.getElementById('lightbox-prev');
    const lightboxNext = document.getElementById('lightbox-next');
    
    let currentGalleryIndex = 0;
    const galleryData = Array.from(galleryItems).map((item, index) => {
        const img = item.querySelector('.gallery-img');
        return {
            index: index + 1,
            src: img.src,
            alt: img.alt
        };
    });

    const openLightbox = (index) => {
        currentGalleryIndex = index;
        const currentData = galleryData[currentGalleryIndex];
        
        if (lightbox && lightboxImg && lightboxCaption) {
            lightboxImg.src = currentData.src;
            lightboxCaption.textContent = currentData.alt;
            lightbox.classList.add('active');
            lightbox.setAttribute('aria-hidden', 'false');
            body.classList.add('preloader-active'); // lock body scroll
        }
    };

    const closeLightbox = () => {
        if (lightbox) {
            lightbox.classList.remove('active');
            lightbox.setAttribute('aria-hidden', 'true');
            body.classList.remove('preloader-active'); // unlock body scroll
        }
    };

    const showPrevImage = () => {
        let prevIndex = currentGalleryIndex - 1;
        if (prevIndex < 0) {
            prevIndex = galleryData.length - 1;
        }
        openLightbox(prevIndex);
    };

    const showNextImage = () => {
        let nextIndex = currentGalleryIndex + 1;
        if (nextIndex >= galleryData.length) {
            nextIndex = 0;
        }
        openLightbox(nextIndex);
    };

    // Attach click events to gallery items
    galleryItems.forEach((item, idx) => {
        item.addEventListener('click', () => {
            openLightbox(idx);
        });
    });

    // Close lightbox events
    if (lightboxClose) {
        lightboxClose.addEventListener('click', closeLightbox);
    }
    
    // Close lightbox on click outside the image container
    if (lightbox) {
        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox || e.target.classList.contains('lightbox-content')) {
                closeLightbox();
            }
        });
    }

    // Navigation events
    if (lightboxPrev) {
        lightboxPrev.addEventListener('click', (e) => {
            e.stopPropagation();
            showPrevImage();
        });
    }

    if (lightboxNext) {
        lightboxNext.addEventListener('click', (e) => {
            e.stopPropagation();
            showNextImage();
        });
    }

    // Keyboard navigation inside lightbox
    document.addEventListener('keydown', (e) => {
        if (lightbox && lightbox.classList.contains('active')) {
            if (e.key === 'Escape') {
                closeLightbox();
            } else if (e.key === 'ArrowLeft') {
                showPrevImage();
            } else if (e.key === 'ArrowRight') {
                showNextImage();
            }
        }
    });


    /* ==========================================
       7. CONTACT FORM SUBMISSION
       ========================================== */
    const contactForm = document.getElementById('cafe-contact-form');
    const formFeedback = document.getElementById('form-feedback');

    if (contactForm && formFeedback) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();

            // Select submit button
            const submitBtn = contactForm.querySelector('.btn-submit');
            const submitText = submitBtn.querySelector('span');
            const submitIcon = submitBtn.querySelector('i');

            // Set loading state
            submitBtn.disabled = true;
            submitText.textContent = 'Sending Message...';
            submitIcon.className = 'fa-solid fa-circle-notch fa-spin';

            // Gather values
            const name = document.getElementById('form-name').value;

            // Simulate API Request (1.5 seconds delay)
            setTimeout(() => {
                // Success output
                formFeedback.className = 'form-feedback success';
                formFeedback.textContent = `Thank you, ${name}! Your message has been sent successfully. We will get back to you shortly.`;
                
                // Reset form values
                contactForm.reset();

                // Restore button state
                submitBtn.disabled = false;
                submitText.textContent = 'Send Message';
                submitIcon.className = 'fa-solid fa-paper-plane';

                // Fade out feedback message after 5 seconds
                setTimeout(() => {
                    formFeedback.style.display = 'none';
                }, 5000);
            }, 1500);
        });
    }
});
