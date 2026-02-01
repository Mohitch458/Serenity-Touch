// ===================================
// Configuration
// ===================================
const CONFIG = {
    // IMPORTANT: Replace with your actual WhatsApp number (include country code, no + or spaces)
    // Example: For +1 (555) 123-4567, use: 15551234567
    // Updated to your number (India): +91 9780069127 -> 919780069127
    whatsappNumber: '919780069127',
    
    // Business settings
    businessName: 'Serenity Touch',
    minBookingDays: 1, // Minimum days in advance for booking
};

// ===================================
// Navigation & Scroll Handling
// ===================================
document.addEventListener('DOMContentLoaded', function() {
    // Mobile menu toggle
    const menuToggle = document.getElementById('menuToggle');
    const navMenu = document.getElementById('navMenu');
    const navLinks = document.querySelectorAll('.nav-link');
    
    menuToggle.addEventListener('click', function() {
        this.classList.toggle('active');
        navMenu.classList.toggle('active');
    });
    
    // Close mobile menu when clicking a link
    navLinks.forEach(link => {
        link.addEventListener('click', function() {
            menuToggle.classList.remove('active');
            navMenu.classList.remove('active');
        });
    });
    
    // Smooth scrolling for navigation links
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            const targetSection = document.querySelector(targetId);
            
            if (targetSection) {
                const navHeight = document.querySelector('.navbar').offsetHeight;
                const targetPosition = targetSection.offsetTop - navHeight;
                
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });
    
    // Navbar scroll effect
    const navbar = document.getElementById('navbar');
    let lastScroll = 0;
    
    window.addEventListener('scroll', function() {
        const currentScroll = window.pageYOffset;
        
        if (currentScroll > 100) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
        
        // Highlight active section in navigation
        updateActiveNavLink();
        
        lastScroll = currentScroll;
    });
    
    // Update active navigation link based on scroll position
    function updateActiveNavLink() {
        const sections = document.querySelectorAll('section[id]');
        const navHeight = navbar.offsetHeight;
        
        sections.forEach(section => {
            const sectionTop = section.offsetTop - navHeight - 100;
            const sectionBottom = sectionTop + section.offsetHeight;
            const scrollPosition = window.scrollY;
            
            if (scrollPosition >= sectionTop && scrollPosition < sectionBottom) {
                navLinks.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === `#${section.id}`) {
                        link.classList.add('active');
                    }
                });
            }
        });
    }
    
    // Initialize
    initializeBookingForm();
    initializeContactForm();
    setMinBookingDate();
});

// ===================================
// Form Validation Utilities
// ===================================
const validators = {
    name: function(value) {
        if (!value.trim()) {
            return 'Name is required';
        }
        if (value.trim().length < 2) {
            return 'Name must be at least 2 characters';
        }
        if (!/^[a-zA-Z\s'-]+$/.test(value)) {
            return 'Name can only contain letters, spaces, hyphens, and apostrophes';
        }
        return '';
    },
    
    phone: function(value) {
        if (!value.trim()) {
            return 'Phone number is required';
        }
        // Remove all non-digit characters for validation
        const digitsOnly = value.replace(/\D/g, '');
        if (digitsOnly.length < 10) {
            return 'Please enter a valid phone number';
        }
        return '';
    },
    
    address: function(value) {
        if (!value.trim()) {
            return 'Address is required';
        }
        if (value.trim().length < 10) {
            return 'Please enter a complete address';
        }
        return '';
    },
    
    service: function(value) {
        if (!value) {
            return 'Please select a service';
        }
        return '';
    },
    
    date: function(value) {
        if (!value) {
            return 'Date is required';
        }
        
        const selectedDate = new Date(value);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        const minDate = new Date(today);
        minDate.setDate(minDate.getDate() + CONFIG.minBookingDays);
        
        if (selectedDate < minDate) {
            return `Bookings must be at least ${CONFIG.minBookingDays} day(s) in advance`;
        }
        
        // Check if it's Sunday (0 = Sunday)
        if (selectedDate.getDay() === 0) {
            return 'We are closed on Sundays. Please select another date';
        }
        
        return '';
    },
    
    time: function(value) {
        if (!value) {
            return 'Time is required';
        }
        
        const [hours, minutes] = value.split(':').map(Number);
        const timeInMinutes = hours * 60 + minutes;
        
        // Monday-Friday: 9 AM - 8 PM (540 - 1200 minutes)
        // Saturday: 10 AM - 6 PM (600 - 1080 minutes)
        const dayOfWeek = new Date(document.getElementById('preferredDate').value).getDay();
        
        if (dayOfWeek === 6) { // Saturday
            if (timeInMinutes < 600 || timeInMinutes > 1080) {
                return 'Saturday hours: 10:00 AM - 6:00 PM';
            }
        } else { // Monday-Friday
            if (timeInMinutes < 540 || timeInMinutes > 1200) {
                return 'Weekday hours: 9:00 AM - 8:00 PM';
            }
        }
        
        return '';
    },
    
    email: function(value) {
        if (!value.trim()) {
            return 'Email is required';
        }
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value)) {
            return 'Please enter a valid email address';
        }
        return '';
    }
};

// ===================================
// Set Minimum Booking Date
// ===================================
function setMinBookingDate() {
    const dateInput = document.getElementById('preferredDate');
    const today = new Date();
    const minDate = new Date(today);
    minDate.setDate(minDate.getDate() + CONFIG.minBookingDays);
    
    // Format date as YYYY-MM-DD
    const formattedDate = minDate.toISOString().split('T')[0];
    dateInput.setAttribute('min', formattedDate);
}

// Helper: map form fields to their error message elements
function getErrorElement(field) {
    if (!field || !field.id) return null;
    const map = {
        clientName: 'nameError',
        phoneNumber: 'phoneError',
        address: 'addressError',
        serviceType: 'serviceError',
        preferredDate: 'dateError',
        preferredTime: 'timeError'
    };
    const id = map[field.id];
    return id ? document.getElementById(id) : null;
}

// ===================================
// Booking Form Handling
// ===================================
function initializeBookingForm() {
    const form = document.getElementById('bookingForm');
    const inputs = form.querySelectorAll('input, select, textarea');
    
    // Add real-time validation
    inputs.forEach(input => {
        input.addEventListener('blur', function() {
            validateField(this);
        });
        
        input.addEventListener('input', function() {
            // Clear error on input
            const errorElement = getErrorElement(this);
            if (errorElement) {
                errorElement.textContent = '';
            }
            // clear inline border color while typing
            this.style.borderColor = '';
        });
    });
    
    // Phone number formatting
    const phoneInput = document.getElementById('phoneNumber');
    phoneInput.addEventListener('input', function(e) {
        let value = e.target.value.replace(/\D/g, '');
        if (value.length > 0) {
            if (value.length <= 3) {
                value = value;
            } else if (value.length <= 6) {
                value = `(${value.slice(0, 3)}) ${value.slice(3)}`;
            } else {
                value = `(${value.slice(0, 3)}) ${value.slice(3, 6)}-${value.slice(6, 10)}`;
            }
        }
        e.target.value = value;
    });
    
    // Form submission
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        handleBookingSubmit();
    });
}

function validateField(field) {
    const errorElement = getErrorElement(field);

    // Map IDs directly to validators
    const validatorMap = {
        clientName: 'name',
        phoneNumber: 'phone',
        address: 'address',
        serviceType: 'service',
        preferredDate: 'date',
        preferredTime: 'time'
    };

    const validatorKey = validatorMap[field.id];
    const validator = validators[validatorKey];

    if (!validator) return true;

    const error = validator(field.value);
    if (errorElement) errorElement.textContent = error;

    if (error) {
        field.style.borderColor = 'var(--error)';
        return false;
    } else {
        field.style.borderColor = 'var(--success)';
        return true;
    }
}

function handleBookingSubmit() {
    const form = document.getElementById('bookingForm');
    const submitBtn = form.querySelector('.btn-submit');
    const btnText = submitBtn.querySelector('.btn-text');
    const btnLoader = submitBtn.querySelector('.btn-loader');
    
    // Validate all fields
    const fields = [
        document.getElementById('clientName'),
        document.getElementById('phoneNumber'),
        document.getElementById('address'),
        document.getElementById('serviceType'),
        document.getElementById('preferredDate'),
        document.getElementById('preferredTime')
    ];
    
    let isValid = true;
    fields.forEach(field => {
        if (!validateField(field)) {
            isValid = false;
        }
    });
    
    if (!isValid) {
        // Scroll to first error
        const firstError = form.querySelector('.error-message:not(:empty)');
        if (firstError) {
            firstError.parentElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        return;
    }
    
    // Show loading state
    submitBtn.disabled = true;
    btnText.style.display = 'none';
    btnLoader.style.display = 'inline';
    
    // Collect form data
    const formData = {
        name: document.getElementById('clientName').value.trim(),
        phone: document.getElementById('phoneNumber').value.trim(),
        address: document.getElementById('address').value.trim(),
        service: document.getElementById('serviceType').value,
        date: document.getElementById('preferredDate').value,
        time: document.getElementById('preferredTime').value,
        notes: document.getElementById('additionalNotes').value.trim()
    };
    
    // Format the date nicely
    const dateObj = new Date(formData.date);
    const formattedDate = dateObj.toLocaleDateString('en-US', { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    });
    
    // Format time to 12-hour format
    const [hours, minutes] = formData.time.split(':');
    const formattedTime = formatTime(hours, minutes);
    
    // Create WhatsApp message
    const message = `
🌿 *New Booking Request - ${CONFIG.businessName}*

👤 *Client Information:*
Name: ${formData.name}
Phone: ${formData.phone}
Address: ${formData.address}

💆 *Service Details:*
Service: ${formData.service}
Date: ${formattedDate}
Time: ${formattedTime}

${formData.notes ? `📝 *Additional Notes:*\n${formData.notes}` : ''}

Please confirm this booking at your earliest convenience.
    `.trim();
    
    // Encode message for URL
    const encodedMessage = encodeURIComponent(message);
    
    // Create WhatsApp URL
    const whatsappURL = `https://wa.me/${CONFIG.whatsappNumber}?text=${encodedMessage}`;
    
    // Simulate processing delay
    setTimeout(() => {
        // Open WhatsApp
        window.open(whatsappURL, '_blank');
        
        // Reset button
        submitBtn.disabled = false;
        btnText.style.display = 'inline';
        btnLoader.style.display = 'none';
        
        // Show success modal
        showSuccessModal();
        
        // Reset form
        form.reset();
        
        // Reset field borders
        fields.forEach(field => {
            field.style.borderColor = 'var(--secondary-color)';
        });
        
        // Reset min date
        setMinBookingDate();
    }, 1000);
}

function formatTime(hours, minutes) {
    const hour = parseInt(hours);
    const period = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
    return `${displayHour}:${minutes} ${period}`;
}

// ===================================
// Contact Form Handling
// ===================================
function initializeContactForm() {
    const form = document.getElementById('contactForm');
    
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        handleContactSubmit();
    });
}

function handleContactSubmit() {
    const form = document.getElementById('contactForm');
    const name = document.getElementById('contactName').value.trim();
    const email = document.getElementById('contactEmail').value.trim();
    const message = document.getElementById('contactMessage').value.trim();
    
    // Basic validation
    if (!name || !email || !message) {
        alert('Please fill in all fields');
        return;
    }
    
    // Validate email
    const emailError = validators.email(email);
    if (emailError) {
        alert(emailError);
        return;
    }
    
    // Create WhatsApp message
    const whatsappMessage = `
🌿 *Contact Form Inquiry - ${CONFIG.businessName}*

👤 *From:*
Name: ${name}
Email: ${email}

💬 *Message:*
${message}
    `.trim();
    
    const encodedMessage = encodeURIComponent(whatsappMessage);
    const whatsappURL = `https://wa.me/${CONFIG.whatsappNumber}?text=${encodedMessage}`;
    
    // Open WhatsApp
    window.open(whatsappURL, '_blank');
    
    // Show success message
    alert('Thank you for your message! We\'ll get back to you soon.');
    
    // Reset form
    form.reset();
}

// ===================================
// Success Modal
// ===================================
function showSuccessModal() {
    const modal = document.getElementById('successModal');
    modal.classList.add('show');
    
    // Close modal when clicking close button
    document.getElementById('closeModal').addEventListener('click', function() {
        modal.classList.remove('show');
    });
    
    // Close modal when clicking outside
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            modal.classList.remove('show');
        }
    });
    
    // Auto-close after 5 seconds
    setTimeout(() => {
        modal.classList.remove('show');
    }, 5000);
}

// ===================================
// Scroll Animations
// ===================================
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver(function(entries) {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Observe elements for scroll animations
document.addEventListener('DOMContentLoaded', function() {
    const animatedElements = document.querySelectorAll('.service-card, .contact-item, .info-card, .credential-item');
    
    animatedElements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });
});

// ===================================
// Utility Functions
// ===================================

// Format phone number for display
function formatPhoneNumber(phoneNumber) {
    const cleaned = phoneNumber.replace(/\D/g, '');
    const match = cleaned.match(/^(\d{3})(\d{3})(\d{4})$/);
    if (match) {
        return `(${match[1]}) ${match[2]}-${match[3]}`;
    }
    return phoneNumber;
}

// Get form data as object
function getFormData(formId) {
    const form = document.getElementById(formId);
    const formData = new FormData(form);
    const data = {};
    
    for (let [key, value] of formData.entries()) {
        data[key] = value;
    }
    
    return data;
}

// Prevent form submission on Enter key (except in textarea)
document.addEventListener('DOMContentLoaded', function() {
    const forms = document.querySelectorAll('form');
    
    forms.forEach(form => {
        form.addEventListener('keypress', function(e) {
            if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA') {
                e.preventDefault();
            }
        });
    });
});

// ===================================
// Console Welcome Message
// ===================================
console.log(`
%c🌿 ${CONFIG.businessName} %c
Professional Home Massage Therapy Services
Website loaded successfully!

⚙️ Configuration:
- WhatsApp: ${CONFIG.whatsappNumber}
- Min booking days: ${CONFIG.minBookingDays}

Need help? Contact us via WhatsApp!
`, 'color: #6B9080; font-size: 20px; font-weight: bold;', 'color: #666; font-size: 12px;');
