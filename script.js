/* Top Gardener JS Functionality */

document.addEventListener('DOMContentLoaded', () => {
    
    // --- Sticky Header Scroll Effect ---
    const header = document.querySelector('.header');
    
    const handleScroll = () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    };
    
    window.addEventListener('scroll', handleScroll);
    handleScroll(); // Init on load


    // --- Mobile Menu Toggle ---
    const mobileToggle = document.querySelector('.mobile-toggle');
    const navMenu = document.querySelector('.nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');
    
    if (mobileToggle && navMenu) {
        mobileToggle.addEventListener('click', () => {
            navMenu.classList.toggle('mobile-active');
            
            // Toggle hamburger icon between ☰ and ✕
            const icon = mobileToggle.querySelector('i');
            if (icon) {
                if (navMenu.classList.contains('mobile-active')) {
                    icon.className = 'fas fa-times';
                } else {
                    icon.className = 'fas fa-bars';
                }
            }
        });
        
        // Close menu when a link is clicked
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                navMenu.classList.remove('mobile-active');
                const icon = mobileToggle.querySelector('i');
                if (icon) icon.className = 'fas fa-bars';
            });
        });
    }


    // --- Active Link Highlighting on Scroll ---
    const sections = document.querySelectorAll('section[id]');
    
    const highlightNav = () => {
        const scrollY = window.pageYOffset;
        
        sections.forEach(current => {
            const sectionHeight = current.offsetHeight;
            const sectionTop = current.offsetTop - 120; // offset header height
            const sectionId = current.getAttribute('id');
            const navLink = document.querySelector(`.nav-menu a[href*=${sectionId}]`);
            
            if (navLink) {
                if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
                    navLinks.forEach(l => l.classList.remove('active'));
                    navLink.classList.add('active');
                } else {
                    navLink.classList.remove('active');
                }
            }
        });
    };
    
    window.addEventListener('scroll', highlightNav);


    // --- Scroll Reveal Animations ---
    const revealElements = document.querySelectorAll('.reveal');
    
    if ('IntersectionObserver' in window) {
        const revealObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('active');
                    observer.unobserve(entry.target); // Animates only once
                }
            });
        }, {
            threshold: 0.15,
            rootMargin: '0px 0px -50px 0px'
        });
        
        revealElements.forEach(el => revealObserver.observe(el));
    } else {
        // Fallback for older browsers
        revealElements.forEach(el => el.classList.add('active'));
    }


    // --- Interactive Quote Calculator ---
    const pricingData = {
        services: {
            mowing: { name: 'Lawn Mowing', basePrice: 35 },
            trimming: { name: 'Hedge Trimming', basePrice: 50 },
            clearance: { name: 'Garden Clearance', basePrice: 100 },
            maintenance: { name: 'Full Maintenance', basePrice: 80 }
        },
        sizes: {
            small: { name: 'Small (Up to 50 sqm)', multiplier: 0.8 },
            medium: { name: 'Medium (50-150 sqm)', multiplier: 1.2 },
            large: { name: 'Large (150-300 sqm)', multiplier: 1.8 },
            estate: { name: 'Estate (300+ sqm)', multiplier: 2.6 }
        },
        frequencies: {
            oneoff: { name: 'One-off Service', discount: 0, label: 'Standard Price' },
            fortnightly: { name: 'Fortnightly', discount: 0.10, label: '10% Discount Applied' },
            monthly: { name: 'Monthly', discount: 0.05, label: '5% Discount Applied' }
        }
    };

    const quoteForm = document.getElementById('calculator-form');
    
    // Output Elements
    const outValue = document.getElementById('calc-price-value');
    const outService = document.getElementById('detail-service');
    const outSize = document.getElementById('detail-size');
    const outFreq = document.getElementById('detail-frequency');
    const outSavings = document.getElementById('detail-savings');
    
    const calculateEstimate = () => {
        if (!quoteForm) return;

        // Get selected inputs
        const selectedServiceVal = quoteForm.querySelector('input[name="calc-service"]:checked').value;
        const selectedSizeVal = quoteForm.querySelector('input[name="calc-size"]:checked').value;
        const selectedFreqVal = quoteForm.querySelector('input[name="calc-frequency"]:checked').value;

        // Lookup pricing properties
        const service = pricingData.services[selectedServiceVal];
        const size = pricingData.sizes[selectedSizeVal];
        const freq = pricingData.frequencies[selectedFreqVal];

        // Base math
        const priceBeforeDiscount = service.basePrice * size.multiplier;
        const discountAmount = priceBeforeDiscount * freq.discount;
        const finalPrice = priceBeforeDiscount - discountAmount;

        // Price range buffer (e.g. +/- 10% for an estimate window)
        const lowVal = Math.round(finalPrice * 0.9);
        const highVal = Math.round(finalPrice * 1.15);

        // Update display text
        if (outValue) {
            outValue.textContent = `£${lowVal} - £${highVal}`;
        }
        if (outService) {
            outService.textContent = service.name;
        }
        if (outSize) {
            outSize.textContent = size.name.split(' (')[0]; // cleaner text without sqm in lists
        }
        if (outFreq) {
            outFreq.textContent = freq.name;
        }
        if (outSavings) {
            outSavings.textContent = freq.discount > 0 ? `Saved £${Math.round(discountAmount)}` : 'None (One-off)';
            outSavings.style.color = freq.discount > 0 ? '#22C55E' : '#94A3B8';
        }
    };

    if (quoteForm) {
        // Trigger calculation on input change
        quoteForm.addEventListener('change', calculateEstimate);
        calculateEstimate(); // Initial run
    }


    // --- Connect Quote Tool to Contact Form ---
    const applyQuoteBtn = document.getElementById('apply-quote-btn');
    if (applyQuoteBtn) {
        applyQuoteBtn.addEventListener('click', () => {
            const selectedServiceVal = quoteForm.querySelector('input[name="calc-service"]:checked').value;
            const selectedSizeVal = quoteForm.querySelector('input[name="calc-size"]:checked').value;
            const selectedFreqVal = quoteForm.querySelector('input[name="calc-frequency"]:checked').value;

            const serviceName = pricingData.services[selectedServiceVal].name;
            const sizeName = pricingData.sizes[selectedSizeVal].name;
            const freqName = pricingData.frequencies[selectedFreqVal].name;

            // Find elements in contact form
            const formMessage = document.getElementById('contact-message');
            const formServiceSelect = document.getElementById('contact-service');
            const formSizeSelect = document.getElementById('contact-size');

            if (formServiceSelect) {
                // Try to set select option matching the value
                formServiceSelect.value = selectedServiceVal;
            }
            if (formSizeSelect) {
                formSizeSelect.value = selectedSizeVal;
            }
            if (formMessage) {
                formMessage.value = `Hi Top Gardener, I used your online quote estimator and would like to secure a formal quote for: \n- Service: ${serviceName}\n- Garden Size: ${sizeName}\n- Frequency: ${freqName}\n\nPlease get in touch to book a site visit!`;
            }

            // Scroll smoothly to contact section
            const contactSection = document.getElementById('contact');
            if (contactSection) {
                contactSection.scrollIntoView({ behavior: 'smooth' });
            }
        });
    }


    // --- Contact Form Submission Simulation ---
    const contactForm = document.getElementById('main-contact-form');
    const contactFields = document.getElementById('contact-form-fields');
    const successOverlay = document.getElementById('contact-success');
    
    if (contactForm && contactFields && successOverlay) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            // Simple visual validation
            const nameInput = document.getElementById('contact-name');
            const emailInput = document.getElementById('contact-email');
            
            if (nameInput.value.trim() === '' || emailInput.value.trim() === '') {
                alert('Please enter your name and email address.');
                return;
            }

            // Animate transition
            contactFields.style.opacity = '0';
            contactFields.style.transition = 'opacity 0.4s ease';
            
            setTimeout(() => {
                contactFields.style.display = 'none';
                successOverlay.style.display = 'block';
                successOverlay.style.opacity = '0';
                
                setTimeout(() => {
                    successOverlay.style.opacity = '1';
                    successOverlay.style.transition = 'opacity 0.5s ease';
                }, 50);
            }, 400);
        });
    }
});
