/**
 * CONTACT.JS — Form validation and submission
 */
function initContactPage() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  form.addEventListener('submit', handleFormSubmit);

  // Live validation
  form.querySelectorAll('.form-control').forEach(input => {
    input.addEventListener('blur', () => validateField(input));
    input.addEventListener('input', () => {
      const group = input.closest('.form-group');
      if (group && group.classList.contains('has-error')) validateField(input);
    });
  });
}

function validateField(input) {
  const group = input.closest('.form-group');
  if (!group) return true;
  const error = group.querySelector('.form-error');
  let valid = true, msg = '';

  if (input.required && !input.value.trim()) {
    valid = false; msg = 'This field is required.';
  } else if (input.type === 'email' && input.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value)) {
    valid = false; msg = 'Please enter a valid email address.';
  } else if (input.minLength > 0 && input.value.length < input.minLength) {
    valid = false; msg = `Please enter at least ${input.minLength} characters.`;
  }

  group.classList.toggle('has-error', !valid);
  input.classList.toggle('error', !valid);
  if (error) error.textContent = msg;
  return valid;
}

function handleFormSubmit(e) {
  e.preventDefault();
  const form = e.target;
  const inputs = form.querySelectorAll('.form-control[required]');
  let allValid = true;
  inputs.forEach(input => { if (!validateField(input)) allValid = false; });
  if (!allValid) return;

  const btn = form.querySelector('[type="submit"]');
  const original = btn.innerHTML;
  btn.disabled = true;
  btn.innerHTML = '<span class="spin" style="display:inline-block">⟳</span> Sending…';

  // ── Integration point ──────────────────────────────────────
  // Replace this block with your backend / EmailJS / Formspree call.
  // Example with Formspree:
  //   fetch('https://formspree.io/f/YOUR_ID', { method:'POST', body: new FormData(form), headers:{'Accept':'application/json'} })
  //     .then(r => r.ok ? success() : failure())
  //     .catch(failure);
  //
  // For now we simulate a 1.5 s delay and open mailto as fallback.
  setTimeout(() => {
    const data = Object.fromEntries(new FormData(form));
    const subject = encodeURIComponent(data.subject || 'Website inquiry');
    const body    = encodeURIComponent(
      `Name: ${data.name}\nEmail: ${data.email}\nProject: ${data.project||'N/A'}\n\n${data.message}`
    );
    const email = document.querySelector('[data-site-email]')?.dataset.email
                  || document.querySelector('#social-email')?.href?.replace('mailto:','')
                  || 'contact@panditdhananjay.com.np';
    window.location.href = `mailto:${email}?subject=${subject}&body=${body}`;

    btn.disabled = false;
    btn.innerHTML = original;
    form.reset();
    showToast('Opening your email client…', 'info');
  }, 1500);
  // ── End integration point ──────────────────────────────────
}
