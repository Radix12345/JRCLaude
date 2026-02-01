// THE ROHN WISDOM VAULT - Main JavaScript

// Utility Functions
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
  console.log('🎯 The Rohn Wisdom Vault initialized');
  
  initNavigation();
  initQuoteActions();
  initProgressTracking();
  initAnimations();
});

// Navigation
function initNavigation() {
  const currentPath = window.location.pathname;
  const navLinks = $$('.main-nav a');
  
  navLinks.forEach(link => {
    if (link.getAttribute('href') === currentPath) {
      link.classList.add('active');
    }
  });
}

// Quote Actions
function initQuoteActions() {
  // Save quote
  $$('.save-quote-btn').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      const quoteId = btn.dataset.quoteId;
      
      try {
        const response = await fetch('/vault/save-quote', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ quoteId })
        });
        
        const data = await response.json();
        
        if (data.success) {
          btn.innerHTML = '💾 Saved!';
          btn.disabled = true;
          showToast('Quote saved successfully!');
        }
      } catch (error) {
        console.error('Error saving quote:', error);
        showToast('Error saving quote', 'error');
      }
    });
  });
  
  // Share quote
  $$('.share-quote-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const quoteText = btn.dataset.quote;
      
      if (navigator.share) {
        navigator.share({
          title: 'Jim Rohn Quote',
          text: quoteText
        });
      } else {
        copyToClipboard(quoteText);
        showToast('Quote copied to clipboard!');
      }
    });
  });
}

// Progress Tracking
function initProgressTracking() {
  // Update progress bars
  $$('.progress-bar').forEach(bar => {
    const fill = bar.querySelector('.progress-fill');
    const percent = bar.dataset.percent || 0;
    
    setTimeout(() => {
      fill.style.width = percent + '%';
    }, 300);
  });
  
  // Complete daily wisdom
  const completeDailyBtn = $('.complete-daily-btn');
  if (completeDailyBtn) {
    completeDailyBtn.addEventListener('click', async () => {
      try {
        const response = await fetch('/daily/complete', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' }
        });
        
        const data = await response.json();
        
        if (data.success) {
          completeDailyBtn.innerHTML = '✅ Completed!';
          completeDailyBtn.disabled = true;
          showToast(`+10 XP! Total: ${data.xp}`, 'success');
          
          // Update streak display if exists
          const streakBadge = $('.streak-badge');
          if (streakBadge) {
            const currentStreak = parseInt(streakBadge.textContent);
            streakBadge.textContent = `🔥 ${currentStreak}`;
          }
        }
      } catch (error) {
        console.error('Error completing daily:', error);
      }
    });
  }
}

// Animations
function initAnimations() {
  // Fade in on scroll
  const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  };
  
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('fade-in');
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);
  
  $$('.card, .category-card, .stat-card').forEach(el => {
    observer.observe(el);
  });
}

// Helper Functions
function showToast(message, type = 'success') {
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  toast.style.cssText = `
    position: fixed;
    bottom: 2rem;
    right: 2rem;
    padding: 1rem 2rem;
    background: ${type === 'success' ? '#8B9D83' : '#722F37'};
    color: white;
    border-radius: 8px;
    box-shadow: 0 4px 8px rgba(0,0,0,0.2);
    z-index: 10000;
    animation: slideIn 0.3s ease-out;
  `;
  
  document.body.appendChild(toast);
  
  setTimeout(() => {
    toast.style.animation = 'fadeOut 0.3s ease-out';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

function copyToClipboard(text) {
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand('copy');
  document.body.removeChild(textarea);
}

// Export for use in other files
window.VaultApp = {
  showToast,
  copyToClipboard
};