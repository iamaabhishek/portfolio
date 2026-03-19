/* ======================
   Google Sheets URL
   ====================== */
const SHEET_URL = 'https://script.google.com/macros/s/AKfycbyO0V9jlUVBMSVDXsELvmcLfjy4GKB50IVOmbWEHC7x8dVKZM6l7iAc3VeaZLU2i0geUA/exec';

/* ======================
   Navbar — scroll effect
   ====================== */
const navbar = document.getElementById('navbar');

window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 40);
  highlightActiveNav();
});

/* ======================
   Navbar — active link
   ====================== */
function highlightActiveNav() {
  const sections = document.querySelectorAll('section[id]');
  const links    = document.querySelectorAll('.nav-links a');
  let current    = '';

  sections.forEach(sec => {
    if (window.scrollY >= sec.offsetTop - 130) {
      current = sec.id;
    }
  });

  links.forEach(link => {
    link.classList.remove('active');
    if (link.getAttribute('href') === '#' + current) {
      link.classList.add('active');
    }
  });
}

/* ======================
   Navbar — mobile menu
   ====================== */
const hamburger = document.getElementById('hamburger');
const navLinks  = document.getElementById('navLinks');

hamburger.addEventListener('click', () => {
  hamburger.classList.toggle('open');
  navLinks.classList.toggle('open');
});

navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    hamburger.classList.remove('open');
    navLinks.classList.remove('open');
  });
});

/* ======================
   Scroll Reveal
   ====================== */
const revealEls = document.querySelectorAll('.reveal');

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      setTimeout(() => entry.target.classList.add('visible'), i * 75);
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.1 });

revealEls.forEach(el => revealObserver.observe(el));

/* ======================
   Contact Form → Google Sheets
   KEY FIX: Use FormData instead of JSON.
   Google Apps Script blocks JSON with no-cors due to
   preflight CORS checks. FormData bypasses this entirely.
   ====================== */
const contactForm = document.getElementById('contactForm');
const submitBtn   = document.getElementById('submitBtn');
const formMsg     = document.getElementById('formMsg');

contactForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  // Clear previous errors
  contactForm.querySelectorAll('input, textarea').forEach(f => {
    f.classList.remove('error');
  });

  // Validate required fields
  const required = contactForm.querySelectorAll('[required]');
  let valid = true;
  required.forEach(field => {
    if (!field.value.trim()) {
      field.classList.add('error');
      valid = false;
    }
  });

  if (!valid) {
    showMsg('Please fill in all required fields.', 'error');
    return;
  }

  // Build FormData — works with no-cors, no preflight needed
  const formData = new FormData();
  formData.append('firstName',   document.getElementById('fname').value.trim());
  formData.append('lastName',    document.getElementById('lname').value.trim());
  formData.append('email',       document.getElementById('email').value.trim());
  formData.append('subject',     document.getElementById('subject').value.trim());
  formData.append('message',     document.getElementById('message').value.trim());
  formData.append('submittedAt', new Date().toLocaleString());

  // UI: loading state
  submitBtn.textContent = 'Sending...';
  submitBtn.disabled    = true;

  try {
    await fetch(SHEET_URL, {
      method : 'POST',
      mode   : 'no-cors',   // no-cors works fine with FormData
      body   : formData     // NO Content-Type header — browser sets it automatically
    });

    // no-cors means response is opaque — we can't read it
    // but if fetch didn't throw, the request reached Google
    contactForm.reset();
    submitBtn.textContent       = '✓ Sent!';
    submitBtn.style.background  = '#16a34a';
    submitBtn.style.borderColor = '#16a34a';
    showMsg('Message sent! I\'ll get back to you soon.', 'success');

  } catch (err) {
    console.error('Submission error:', err);
    showMsg('Something went wrong. Please email me directly.', 'error');
  } finally {
    setTimeout(() => {
      submitBtn.textContent       = 'Send Message →';
      submitBtn.style.background  = '';
      submitBtn.style.borderColor = '';
      submitBtn.disabled          = false;
    }, 4000);
  }
});

// Remove error highlight on typing
contactForm.querySelectorAll('input, textarea').forEach(field => {
  field.addEventListener('input', () => field.classList.remove('error'));
});

/* ======================
   Helper: show form message
   ====================== */
function showMsg(text, type) {
  formMsg.textContent   = text;
  formMsg.className     = 'form-msg ' + type;
  formMsg.style.display = 'block';
  setTimeout(() => { formMsg.style.display = 'none'; }, 6000);
}
