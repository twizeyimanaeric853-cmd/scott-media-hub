/* ==========================================================================
   SCOTT MEDIA HUB — Shared account UI
   Loaded on every page: shows "Sign In" in the nav when logged out, or the
   user's name with a Sign out option when logged in.
   ========================================================================== */

import { watchAuth, logoutUser, friendlyAuthError } from '/js/firebase.js';

(function setupAccountNav() {
  const navLinks = document.getElementById('navLinks');
  if (!navLinks) return;

  let li = document.getElementById('accountNavItem');
  if (!li) {
    li = document.createElement('li');
    li.id = 'accountNavItem';
    navLinks.appendChild(li);
  }

  function renderSignedOut() {
    li.innerHTML = '<a href="login.html">Sign In</a>';
  }

  function renderSignedIn(user) {
    const name = (user.displayName || user.email || 'Account').split('@')[0];
    li.innerHTML = `
      <a href="#" id="accountLink" style="display:flex; align-items:center; gap:8px;">
        <span style="width:24px;height:24px;border-radius:50%;background:var(--gold,#d4af37);
              color:#111;font-size:0.72rem;font-weight:700;display:inline-flex;
              align-items:center;justify-content:center;">${name.charAt(0).toUpperCase()}</span>
        <span id="accountName">${name}</span>
      </a>`;
    document.getElementById('accountLink').addEventListener('click', async (e) => {
      e.preventDefault();
      if (confirm('Sign out of Scott Media Hub?')) {
        try {
          await logoutUser();
          window.location.href = 'index.html';
        } catch (err) {
          alert(friendlyAuthError(err));
        }
      }
    });
  }

  renderSignedOut();
  watchAuth((user) => {
    if (user) {
      renderSignedIn(user);
    } else {
      renderSignedOut();
    }
  });
})();
