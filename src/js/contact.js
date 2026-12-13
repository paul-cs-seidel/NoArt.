/**
 * Kontaktformular Validierung & Submit.
 */

const ENDPOINT = 'https://noart-contact.cedricseidel.workers.dev';

export function initializeContactForm() {
  const contactForm = document.getElementById('contact-form');
  if (!contactForm) return;

  let statusContainer = document.getElementById('contact-status');
  if (!statusContainer) {
    statusContainer = document.createElement('div');
    statusContainer.id = 'contact-status';
    statusContainer.setAttribute('tabindex', '-1');
    statusContainer.setAttribute('role', 'status');
    statusContainer.setAttribute('aria-live', 'polite');
    statusContainer.setAttribute('aria-atomic', 'true');
    statusContainer.className = 'contact-status';
    contactForm.prepend(statusContainer);
  }

  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const formData = new FormData(contactForm);
    const data = {
      name: formData.get('name')?.trim() || '',
      email: formData.get('email')?.trim() || '',
      subject: formData.get('subject')?.trim() || '',
      message: formData.get('message')?.trim() || '',
    };

    if (!data.name || !data.email || !data.message) {
      showStatus('Bitte füll noch alle Felder aus.', true);
      contactForm.querySelector('[name="name"]')?.focus();
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(data.email)) {
      showStatus('Die E-Mail-Adresse stimmt so noch nicht.', true);
      contactForm.querySelector('[name="email"]')?.focus();
      return;
    }

    const submitBtn = contactForm.querySelector('button[type="submit"]');
    const btnTextEl = submitBtn?.querySelector('span') || submitBtn?.firstChild;
    const originalText = btnTextEl?.textContent;

    if (submitBtn) {
      if (btnTextEl) btnTextEl.textContent = 'Wird gesendet...';
      submitBtn.setAttribute('aria-busy', 'true');
      submitBtn.disabled = true;
    }

    statusContainer.textContent = '';
    statusContainer.classList.remove('status-error');

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 15000);

      const response = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
        signal: controller.signal,
      });

      clearTimeout(timeout);
      const result = await response.json();

      if (result.ok) {
        showStatus('Danke, deine Nachricht ist raus. Ich melde mich bei dir.', false);
        contactForm.reset();
      } else {
        showStatus(result.error || 'Das hat nicht geklappt. Schreib mir sonst an info@paul-seidel.com.', true);
      }
    } catch (error) {
      console.warn('Contact form submission failed:', error);
      showStatus('Keine Verbindung. Versuch es noch mal oder schreib an info@paul-seidel.com.', true);
    } finally {
      if (submitBtn) {
        if (btnTextEl && originalText) btnTextEl.textContent = originalText;
        submitBtn.removeAttribute('aria-busy');
        submitBtn.disabled = false;
      }
    }
  });

  function showStatus(message, isError) {
    statusContainer.textContent = message;
    statusContainer.classList.toggle('status-error', isError);
    statusContainer.focus();
  }
}
