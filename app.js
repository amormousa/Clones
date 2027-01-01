// Clone Society — Interactive App Logic

const SHOWS = [
  {
    id: 'club-edition-jan',
    upcoming: true,
    date: '2027-01-14',
    dayNum: '14',
    monthShort: 'JAN',
    monthYear: 'JAN 2027',
    timeLabel: 'Thu',
    city: 'CAIRO',
    country: 'EGYPT',
    title: 'CLUB EDITION · DETAILS SOON',
    venue: 'Venue announced soon',
    entryLabel: 'Fees on door',
    poster: 'assets/poster-1.jpg',
    notes: 'Upcoming Cairo indoor club edition. Request your Clone Pass invitation for secret location drop.'
  },
  {
    id: 'clone-egypt-10',
    date: '2026-12-10',
    dayNum: '10',
    monthShort: 'DEC',
    monthYear: 'DEC 2026',
    timeLabel: 'Thu · 10:00 PM',
    city: 'CAIRO',
    country: 'EGYPT',
    title: 'CLONE UNIT 01 · GALAL · BERKAY SINMEZ',
    venue: 'Le Lac Du Caire',
    poster: 'assets/poster-1.jpg',
    notes: '6-hour extended rooftop transmission overlooking Cairo. Identical signals, zero filler.'
  },
  {
    id: 'electric-replica',
    date: '2026-11-17',
    dayNum: '17',
    monthShort: 'NOV',
    monthYear: 'NOV 2026',
    timeLabel: 'Tue · 9:00 PM',
    city: 'CAIRO',
    country: 'EGYPT',
    title: 'ELECTRIC REPLICA · GALAL B2B NIBA · ASHMA',
    venue: 'Tequila Grandshow',
    poster: 'assets/poster-2.jpg',
    notes: 'Back-to-back twin booth setup with custom red-laser grid and sub-heavy grooves.'
  },
  {
    id: 'double-helix-05',
    date: '2026-11-05',
    dayNum: '5',
    monthShort: 'NOV',
    monthYear: 'NOV 2026',
    timeLabel: 'Thu · 10:00 PM',
    city: 'CAIRO',
    country: 'EGYPT',
    title: 'Double Helix · Ertug Karakas B2B Galal',
    venue: 'CCC — 17th Floor',
    poster: 'assets/poster-3.jpg',
    notes: 'High-altitude warehouse session on the 17th floor. One room, one sound.'
  },
  {
    id: 'red-protocol-oct',
    date: '2026-10-30',
    dayNum: '30',
    monthShort: 'OCT',
    monthYear: 'OCT 2026',
    timeLabel: 'Fri · 11:00 PM',
    city: 'ANTALYA',
    country: 'TURKEY',
    title: 'Red Protocol · Clone Halloween',
    venue: 'Archiv Room',
    poster: 'assets/live-set.jpg',
    notes: 'Late-night masked clone edition recorded live at Archiv Room.'
  },
  {
    id: 'mirror-lab-ankara',
    date: '2026-09-19',
    dayNum: '19',
    monthShort: 'SEP',
    monthYear: 'SEP 2026',
    timeLabel: 'Sat · 10:30 PM',
    city: 'ANKARA',
    country: 'TURKEY',
    title: 'Mirror Lab 01 · Clone Collective',
    venue: 'Pixel Underground',
    poster: 'assets/poster-3.jpg',
    notes: 'First Clone Society transmission in Ankara. 5 hours uninterrupted.'
  },
  {
    id: 'synthesis-antalya',
    date: '2026-08-14',
    dayNum: '14',
    monthShort: 'AUG',
    monthYear: 'AUG 2026',
    timeLabel: 'Fri · 10:00 PM',
    city: 'ANTALYA',
    country: 'TURKEY',
    title: 'Synthesis Night · Twin Frequencies',
    venue: 'Archiv Room',
    poster: 'assets/poster-2.jpg',
    notes: 'Summer clone residency night in Antalya.'
  }
];

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

// State
let archiveOffset = 0;
let calYear = 2026;
let calMonth = 11; // 0-indexed (11 = December)
let calSelectedDate = '2026-12-28';
let calMode = 'monthly';
let activeCityFilter = 'all';
let activeWhenFilter = 'all';
let activeSearchQuery = '';

// DOM helpers
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

function pad2(n) {
  return String(n).padStart(2, '0');
}

function formatDateKey(y, m, d) {
  return `${y}-${pad2(m + 1)}-${pad2(d)}`;
}

// Mobile Navigation Drawer
const mobileMenuBtn = $('#mobileMenuBtn');
const mobileDrawer = $('#mobileDrawer');

function closeMobileMenu() {
  if (!mobileDrawer || !mobileMenuBtn) return;
  mobileDrawer.hidden = true;
  mobileMenuBtn.classList.remove('is-open');
  mobileMenuBtn.setAttribute('aria-expanded', 'false');
}

mobileMenuBtn?.addEventListener('click', (e) => {
  e.stopPropagation();
  const willOpen = mobileDrawer.hidden;
  mobileDrawer.hidden = !willOpen;
  mobileMenuBtn.classList.toggle('is-open', willOpen);
  mobileMenuBtn.setAttribute('aria-expanded', String(willOpen));
});

document.addEventListener('click', (e) => {
  if (mobileDrawer && !mobileDrawer.hidden && !e.target.closest('.navbar')) {
    closeMobileMenu();
  }
});

// Navigation between views
function switchView(viewName) {
  closeMobileMenu();
  $$('.view').forEach((v) => v.classList.remove('active'));
  const target = $(`#view-${viewName}`);
  if (target) target.classList.add('active');

  $$('.nav-link').forEach((link) => {
    link.classList.toggle('active', link.dataset.nav === viewName);
  });

  if (viewName === 'events') {
    renderFullEvents();
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

$$('[data-nav]').forEach((el) => {
  el.addEventListener('click', (e) => {
    e.preventDefault();
    switchView(el.dataset.nav);
  });
});

// Build a single show card HTML
function createShowCardHTML(show, staggerIdx = -1) {
  const footerLeft = show.upcoming
    ? `<div class="show-past-meta"><span>Entry</span><strong>${show.entryLabel || 'Fees on door'}</strong></div>`
    : `<div class="show-past-meta"><span>Past show</span><strong>${show.monthYear}</strong></div>`;

  const footerBtn = show.upcoming
    ? `<button class="invite-btn" data-invite-id="${show.id}">Get invitation</button>`
    : `<button class="view-btn" data-event-id="${show.id}">View</button>`;

  const upcomingTag = show.upcoming
    ? `<span class="upcoming-pill-badge"><span class="red-dot"></span>UPCOMING</span>`
    : '';

  const staggerClass = staggerIdx >= 0 ? ' stagger-in' : '';
  const staggerStyle = staggerIdx >= 0 ? ` style="--card-delay:${staggerIdx * 70}ms"` : '';

  return `
    <article class="show-card${staggerClass}"${staggerStyle}>
      <div class="show-thumb">
        <img src="${show.poster}" alt="${show.title}" loading="lazy" />
        ${upcomingTag}
        <span class="show-time">${show.timeLabel}</span>
        <div class="show-date-badge">
          <strong>${show.dayNum}</strong>
          <span>${show.monthShort}</span>
        </div>
      </div>
      <div class="show-body">
        <div class="show-loc">
          <span class="show-city">${show.city}</span>
          <span class="show-country">${show.country}</span>
        </div>
        <h3 class="show-title">${show.title}</h3>
        <div class="show-venue">${show.venue}</div>
        <div class="show-footer">
          ${footerLeft}
          ${footerBtn}
        </div>
      </div>
    </article>
  `;
}

function renderArchiveCarousel() {
  const grid = $('#archiveGrid');
  if (!grid) return;
  const pastShows = SHOWS.filter((s) => !s.upcoming);
  const visible = [];
  for (let i = 0; i < 4; i++) {
    visible.push(pastShows[(archiveOffset + i) % pastShows.length]);
  }
  grid.innerHTML = visible.map(createShowCardHTML).join('');
  bindEventViewButtons(grid);
}

$('#archivePrev')?.addEventListener('click', () => {
  const len = SHOWS.filter((s) => !s.upcoming).length;
  archiveOffset = (archiveOffset - 1 + len) % len;
  renderArchiveCarousel();
});

$('#archiveNext')?.addEventListener('click', () => {
  const len = SHOWS.filter((s) => !s.upcoming).length;
  archiveOffset = (archiveOffset + 1) % len;
  renderArchiveCarousel();
});

// Full Events View (Upcoming + Past Shows)
function renderFullEvents() {
  const upcomingGrid = $('#eventsUpcomingGrid');
  const pastGrid = $('#eventsFullGrid');
  const upcomingSec = $('#upcomingSection');
  const pastSec = $('#pastSection');
  const countLabel = $('#eventsCountLabel');
  if (!pastGrid || !upcomingGrid) return;

  const q = activeSearchQuery.trim().toLowerCase();
  const filtered = SHOWS.filter((s) => {
    const cityOk = activeCityFilter === 'all' || s.city.toLowerCase() === activeCityFilter.toLowerCase();
    const whenOk =
      activeWhenFilter === 'all' ||
      (activeWhenFilter === 'upcoming' && s.upcoming) ||
      (activeWhenFilter === 'past' && !s.upcoming);
    const queryOk =
      !q ||
      s.city.toLowerCase().includes(q) ||
      s.country.toLowerCase().includes(q) ||
      s.title.toLowerCase().includes(q) ||
      s.venue.toLowerCase().includes(q);
    return cityOk && whenOk && queryOk;
  });

  const upcomingList = filtered.filter((s) => s.upcoming);
  const pastList = filtered.filter((s) => !s.upcoming);

  if (countLabel) {
    countLabel.textContent = `${filtered.length} ${filtered.length === 1 ? 'night' : 'nights'}`;
  }

  upcomingSec.style.display = upcomingList.length > 0 ? 'block' : 'none';
  pastSec.style.display = pastList.length > 0 || upcomingList.length === 0 ? 'block' : 'none';

  upcomingGrid.innerHTML = upcomingList.map((s, idx) => createShowCardHTML(s, idx)).join('');
  bindEventViewButtons(upcomingGrid);

  if (filtered.length === 0) {
    pastGrid.innerHTML = `
      <div class="events-empty-card">
        <p>No clone transmissions matched your current filters.</p>
        <button type="button" class="pill-btn-white" id="resetEventsFiltersBtn">Reset filters</button>
      </div>
    `;
    $('#resetEventsFiltersBtn')?.addEventListener('click', () => {
      activeSearchQuery = '';
      activeWhenFilter = 'all';
      activeCityFilter = 'all';
      if ($('#eventsFilterInput')) $('#eventsFilterInput').value = '';
      if ($('#eventsWhenSelect')) $('#eventsWhenSelect').value = 'all';
      if ($('#eventsCitySelect')) $('#eventsCitySelect').value = 'all';
      renderFullEvents();
    });
    return;
  }

  pastGrid.innerHTML = pastList.map((s, idx) => createShowCardHTML(s, idx)).join('');
  bindEventViewButtons(pastGrid);
}

// Search & Filters
$('#heroSearchForm')?.addEventListener('submit', (e) => {
  e.preventDefault();
  activeSearchQuery = $('#heroSearchInput').value;
  $('#eventsFilterInput').value = activeSearchQuery;
  switchView('events');
});

$('#eventsFilterInput')?.addEventListener('input', (e) => {
  activeSearchQuery = e.target.value;
  renderFullEvents();
});

$('#eventsWhenSelect')?.addEventListener('change', (e) => {
  activeWhenFilter = e.target.value;
  renderFullEvents();
});

$('#eventsCitySelect')?.addEventListener('change', (e) => {
  activeCityFilter = e.target.value;
  renderFullEvents();
});

$$('[data-city-filter], .map-label-item').forEach((btn) => {
  btn.addEventListener('click', () => {
    const city = btn.dataset.cityFilter || btn.dataset.city;
    activeCityFilter = city;
    if ($('#eventsCitySelect')) $('#eventsCitySelect').value = city;
    switchView('events');
  });
});

// Modal System
function openModal(html) {
  $('#modalBody').innerHTML = html;
  $('#modalBackdrop').hidden = false;
}

function closeModal() {
  $('#modalBackdrop').hidden = true;
}

$('#modalClose')?.addEventListener('click', closeModal);
$('#modalBackdrop')?.addEventListener('click', (e) => {
  if (e.target === $('#modalBackdrop')) closeModal();
});

function showEventModal(eventId) {
  const show = SHOWS.find((s) => s.id === eventId);
  if (!show) return;
  openModal(`
    <div style="display:flex;gap:18px;align-items:flex-start;flex-wrap:wrap;">
      <img src="${show.poster}" alt="${show.title}" style="width:130px;height:175px;object-fit:cover;border-radius:12px;border:1px solid rgba(255,255,255,0.12);" />
      <div style="flex:1;min-width:210px;">
        <div class="kicker" style="margin-bottom:6px;"><span class="red-dot"></span><span>${show.city} &middot; ${show.country}</span></div>
        <h3 style="font-size:1.25rem;margin-bottom:8px;">${show.title}</h3>
        <p style="font-size:0.86rem;color:var(--text-muted);margin-bottom:10px;">${show.venue} &bull; ${show.timeLabel} &bull; ${show.monthYear}</p>
        <p style="font-size:0.9rem;line-height:1.55;color:#d8d0d0;margin-bottom:18px;">${show.notes}</p>
        <button class="pill-btn-white" onclick="document.getElementById('modalClose').click()">Close</button>
      </div>
    </div>
  `);
}

function bindEventViewButtons(root = document) {
  root.querySelectorAll('[data-event-id]').forEach((btn) => {
    btn.addEventListener('click', () => showEventModal(btn.dataset.eventId));
  });
  root.querySelectorAll('[data-invite-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const show = SHOWS.find((s) => s.id === btn.dataset.inviteId);
      if (show) {
        const cityMap = { CAIRO: 'Cairo', ANTALYA: 'Antalya', ANKARA: 'Ankara' };
        if ($('#regCity') && cityMap[show.city]) $('#regCity').value = cityMap[show.city];
        if ($('#regNotes')) {
          $('#regNotes').value = `Invitation request for ${show.title} (${show.dayNum} ${show.monthShort})`;
        }
      }
      switchView('register');
    });
  });
}

// Follow / Account / Live Set Modals
function openFollowModal() {
  openModal(`
    <div class="kicker"><span class="red-dot"></span><span>TRANSMISSION ALERTS</span></div>
    <h3 style="font-family:var(--font-display);font-size:2.1rem;margin-bottom:10px;">FOLLOW CLONE SOCIETY</h3>
    <p style="font-size:0.9rem;color:var(--text-muted);line-height:1.55;margin-bottom:18px;">
      Every Clone Society night is announced on Instagram first. Drop your handle or email for secret room coordinates.
    </p>
    <form id="followSubForm" style="display:flex;gap:10px;">
      <input type="email" required placeholder="clone@domain.com" style="flex:1;background:#080404;border:1px solid rgba(255,255,255,0.14);border-radius:999px;padding:10px 16px;color:#fff;outline:none;" />
      <button type="submit" class="pill-btn-white">Notify me</button>
    </form>
  `);
  $('#followSubForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    $('#modalBody').innerHTML = `
      <div class="kicker"><span class="red-dot"></span><span>SIGNAL LOCKED</span></div>
      <h3 style="font-size:1.25rem;margin-bottom:8px;">You are on the Clone List.</h3>
      <p style="font-size:0.9rem;color:var(--text-muted);">We will ping you before the next room opens.</p>
    `;
  });
}

$('#followUsBtn')?.addEventListener('click', openFollowModal);
$('#nextShowFollowBtn')?.addEventListener('click', openFollowModal);
$('#instaIconBtn')?.addEventListener('click', openFollowModal);
$('#footerInstaLink')?.addEventListener('click', (e) => {
  e.preventDefault();
  openFollowModal();
});

const ACTIVE_MEMBER_KEY = 'clone_society_active_member';

function findMember(query) {
  const q = query.trim().toLowerCase();
  if (!q) return null;
  if (q === 'clone-028') {
    return {
      cloneId: 'CLONE-028',
      name: 'Unit 028 (Founding Member)',
      email: 'unit028@clonesociety.club',
      city: 'Cairo',
      rsvps: ['CLONE UNIT 01 · Le Lac Du Caire (10 Dec)', 'Double Helix · CCC 17th Floor (5 Nov)']
    };
  }
  const match = getLocalRegistrations().find(
    (r) => r.cloneId.toLowerCase() === q || r.email.toLowerCase() === q
  );
  if (!match) return null;
  return {
    ...match,
    rsvps: [`Priority List · ${match.city} Next Transmission`]
  };
}

function renderAccountModalContent() {
  let saved = null;
  try {
    saved = JSON.parse(localStorage.getItem(ACTIVE_MEMBER_KEY) || 'null');
  } catch {
    saved = null;
  }

  if (saved) {
    return `
      <div class="kicker"><span class="red-dot"></span><span>CLONE PASS</span></div>
      <h3 style="font-family:var(--font-display);font-size:2rem;margin-bottom:8px;">MEMBER ACCESS</h3>
      <div style="padding:16px;border-radius:14px;border:1px solid var(--border-red);background:rgba(239,35,35,0.08);margin-bottom:16px;">
        <div style="font-family:var(--font-mono);font-size:0.78rem;color:#ff8585;margin-bottom:6px;">
          UNIT ID: ${saved.cloneId} // STATUS: ACTIVE
        </div>
        <div style="font-weight:700;font-size:1.05rem;margin-bottom:2px;">${saved.name}</div>
        <div style="font-size:0.82rem;color:var(--text-muted);">${saved.email} &middot; ${saved.city}</div>
      </div>
      <div style="margin-bottom:18px;">
        <div style="font-family:var(--font-mono);font-size:0.7rem;letter-spacing:0.14em;color:var(--text-muted);margin-bottom:8px;">
          PAST RSVPS &amp; ACCESS
        </div>
        <ul style="list-style:none;display:flex;flex-direction:column;gap:6px;font-size:0.86rem;color:#e5dede;">
          ${(saved.rsvps || []).map((item) => `<li>&bull; ${item}</li>`).join('')}
        </ul>
      </div>
      <div style="display:flex;gap:10px;justify-content:space-between;align-items:center;">
        <button class="filter-pill" id="memberSignOutBtn">Sign out</button>
        <button class="pill-btn-white" onclick="document.getElementById('modalClose').click()">Done</button>
      </div>
    `;
  }

  return `
    <div class="kicker"><span class="red-dot"></span><span>CLONE PASS</span></div>
    <h3 style="font-family:var(--font-display);font-size:2rem;margin-bottom:8px;">MEMBER ACCESS</h3>
    <p style="font-size:0.88rem;color:var(--text-muted);margin-bottom:16px;">
      Sign in with your Clone ID (e.g. <code>CLONE-028</code>) or registered email to view past RSVPs and priority door access.
    </p>
    <form id="memberLoginForm" style="display:flex;gap:10px;margin-bottom:12px;">
      <input type="text" id="memberLoginInput" required placeholder="CLONE-028 or email@domain.com"
        style="flex:1;background:#080404;border:1px solid rgba(255,255,255,0.14);border-radius:999px;padding:10px 16px;color:#fff;outline:none;" />
      <button type="submit" class="pill-btn-white">Sign in</button>
    </form>
    <div id="memberLoginErr" style="font-size:0.8rem;color:#ff8585;margin-bottom:12px;" hidden></div>
    <div style="font-size:0.8rem;color:var(--text-muted);">
      No Clone ID yet? <button type="button" id="goRegisterFromModal" style="color:#ff8585;text-decoration:underline;">Register for a Clone Pass</button>
    </div>
  `;
}

function bindAccountModalEvents() {
  $('#memberLoginForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = $('#memberLoginInput').value;
    const member = findMember(val);
    if (!member) {
      const err = $('#memberLoginErr');
      err.hidden = false;
      err.textContent = 'Clone ID or email not found. Try CLONE-028 or register first.';
      return;
    }
    localStorage.setItem(ACTIVE_MEMBER_KEY, JSON.stringify(member));
    openAccountModal();
  });

  $('#memberSignOutBtn')?.addEventListener('click', () => {
    localStorage.removeItem(ACTIVE_MEMBER_KEY);
    openAccountModal();
  });

  $('#goRegisterFromModal')?.addEventListener('click', () => {
    closeModal();
    switchView('register');
  });
}

function openAccountModal() {
  openModal(renderAccountModalContent());
  bindAccountModalEvents();
}

$('#accountBtn')?.addEventListener('click', openAccountModal);
$('#footerAccountLink')?.addEventListener('click', (e) => {
  e.preventDefault();
  openAccountModal();
});

$('#playLiveSetBtn')?.addEventListener('click', () => {
  openModal(`
    <div class="kicker"><span class="red-dot"></span><span>LIVE RECORDING</span></div>
    <h3 style="font-size:1.15rem;margin-bottom:8px;">Clone Society 01 · Archiv Room, Antalya</h3>
    <p style="font-size:0.86rem;color:var(--text-muted);margin-bottom:16px;">
      4-hour uninterrupted B2B recording. Recorded on dual CDJ-3000s in the red room.
    </p>
    <img src="assets/live-set.jpg" alt="Live set" style="width:100%;border-radius:12px;margin-bottom:14px;" />
    <div style="display:flex;justify-content:space-between;align-items:center;">
      <span style="font-family:var(--font-mono);font-size:0.78rem;color:var(--red-bright);">01:42:18 / 04:00:00</span>
      <button class="pill-btn-white" onclick="document.getElementById('modalClose').click()">Done</button>
    </div>
  `);
});

const FORMSPREE_ENDPOINT = 'https://formspree.io/f/xeaknkdb';
const LOCAL_REGS_KEY = 'clone_society_registrations';

// Feedback Tags, Char Counter & Follow Button
$$('#fbTagsRow .fb-tag').forEach((tag) => {
  tag.addEventListener('click', () => {
    tag.classList.toggle('active');
  });
});

$('#fbMessage')?.addEventListener('input', (e) => {
  const countEl = $('#fbCharCount');
  if (countEl) countEl.textContent = `${e.target.value.length} / 500`;
});

$('#fbFollowBtn')?.addEventListener('click', openFollowModal);

// Feedback Form (AJAX to Formspree)
$('#feedbackForm')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = $('#fbSubmitBtn');
  const toast = $('#fbToast');
  const city = $('#fbCity').value;
  const email = $('#fbEmail').value.trim();
  const message = $('#fbMessage').value.trim();
  const tags = Array.from($$('#fbTagsRow .fb-tag.active')).map((t) => t.dataset.tag);

  if (email && !checkEmail(email).valid) {
    toast.hidden = false;
    toast.style.color = '#ff8585';
    toast.textContent = checkEmail(email).message;
    return;
  }

  btn.disabled = true;
  btn.textContent = 'Sending...';
  try {
    const res = await fetch(FORMSPREE_ENDPOINT, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        formType: 'Feedback',
        city,
        highlights: tags.join(', ') || 'None',
        email: email || 'anonymous@clonesociety.club',
        message
      })
    });
    if (!res.ok) throw new Error('Formspree error');
    toast.hidden = false;
    toast.style.color = '#7ee787';
    toast.textContent = 'Transmission received via Formspree. See you in the red room.';
    showToast('Feedback sent to Clone Society.');
    $('#fbMessage').value = '';
    $('#fbEmail').value = '';
    if ($('#fbCharCount')) $('#fbCharCount').textContent = '0 / 500';
    $$('#fbTagsRow .fb-tag.active').forEach((t) => t.classList.remove('active'));
  } catch {
    toast.hidden = false;
    toast.style.color = '#ff8585';
    toast.textContent = 'Could not send right now. Please try again.';
  } finally {
    btn.disabled = false;
    btn.textContent = 'Send transmission';
  }
});

// Email Checker & Registration Form
const DISPOSABLE_DOMAINS = new Set([
  'mailinator.com',
  'tempmail.com',
  '10minutemail.com',
  'guerrillamail.com',
  'yopmail.com',
  'trashmail.com'
]);

const DOMAIN_TYPOS = {
  'gmial.com': 'gmail.com',
  'gmal.com': 'gmail.com',
  'gmai.com': 'gmail.com',
  'gmail.co': 'gmail.com',
  'yaho.com': 'yahoo.com',
  'yahooo.com': 'yahoo.com',
  'hotmal.com': 'hotmail.com',
  'hotmial.com': 'hotmail.com',
  'outlok.com': 'outlook.com',
  'icoud.com': 'icloud.com'
};

function checkEmail(rawEmail) {
  const email = rawEmail.trim().toLowerCase();
  if (!email) {
    return { valid: false, message: '' };
  }

  const basicRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!basicRegex.test(email)) {
    return { valid: false, message: 'Enter a valid email format (e.g. name@domain.com).' };
  }

  const [local, domain] = email.split('@');
  if (!local || !domain || domain.startsWith('.') || domain.endsWith('.') || domain.includes('..')) {
    return { valid: false, message: 'Email domain looks invalid.' };
  }

  if (DISPOSABLE_DOMAINS.has(domain)) {
    return { valid: false, message: 'Disposable emails are not allowed. Use a real email.' };
  }

  if (DOMAIN_TYPOS[domain]) {
    const fixed = `${local}@${DOMAIN_TYPOS[domain]}`;
    return {
      valid: false,
      suggestion: fixed,
      message: `Did you mean ${fixed}?`
    };
  }

  return { valid: true, message: 'Valid email address.' };
}

function checkPhone(rawPhone) {
  const cleaned = rawPhone.replace(/[\s\-()]/g, '');
  if (!cleaned) {
    return { valid: false, message: 'Mobile number is required.' };
  }
  if (!/^\+?\d{10,15}$/.test(cleaned)) {
    return { valid: false, message: 'Enter a valid mobile number (10–15 digits, e.g. +201012345678).' };
  }
  if (/^(\+?(\d)\2{9,})$/.test(cleaned)) {
    return { valid: false, message: 'Mobile number looks invalid.' };
  }
  return { valid: true, normalized: cleaned, message: 'Valid mobile number.' };
}

function updatePhoneUI() {
  const input = $('#regPhone');
  const msgEl = $('#phoneCheckMsg');
  if (!input || !msgEl) return { valid: false };

  const res = checkPhone(input.value);
  input.classList.remove('input-valid', 'input-invalid');
  msgEl.classList.remove('ok', 'err');

  if (!input.value.trim()) {
    input.classList.add('input-invalid');
    msgEl.classList.add('err');
    msgEl.textContent = res.message;
    return res;
  }

  if (res.valid) {
    input.classList.add('input-valid');
    msgEl.classList.add('ok');
    msgEl.textContent = `✓ ${res.message}`;
  } else {
    input.classList.add('input-invalid');
    msgEl.classList.add('err');
    msgEl.textContent = res.message;
  }
  return res;
}

function updateEmailUI() {
  const input = $('#regEmail');
  const msgEl = $('#emailCheckMsg');
  if (!input || !msgEl) return { valid: false };

  const res = checkEmail(input.value);
  input.classList.remove('input-valid', 'input-invalid');
  msgEl.classList.remove('ok', 'err');

  if (!input.value.trim()) {
    msgEl.textContent = '';
    return res;
  }

  if (res.valid) {
    input.classList.add('input-valid');
    msgEl.classList.add('ok');
    msgEl.textContent = `✓ ${res.message}`;
  } else {
    input.classList.add('input-invalid');
    msgEl.classList.add('err');
    if (res.suggestion) {
      msgEl.innerHTML = `${res.message} <button type="button" class="email-suggest-btn" data-fix="${res.suggestion}">Use this</button>`;
      msgEl.querySelector('.email-suggest-btn')?.addEventListener('click', () => {
        input.value = res.suggestion;
        updateEmailUI();
      });
    } else {
      msgEl.textContent = res.message;
    }
  }
  return res;
}

function updatePasswordUI() {
  const passInput = $('#regPassword');
  const confirmInput = $('#regConfirmPassword');
  const passMsg = $('#passCheckMsg');
  const confirmMsg = $('#confirmPassCheckMsg');
  if (!passInput || !confirmInput) return { valid: false };

  const pass = passInput.value;
  const confirm = confirmInput.value;

  passInput.classList.remove('input-valid', 'input-invalid');
  confirmInput.classList.remove('input-valid', 'input-invalid');
  passMsg.className = 'email-check-msg';
  confirmMsg.className = 'email-check-msg';

  let passOk = pass.length >= 6;
  if (!pass) {
    passMsg.textContent = '';
  } else if (passOk) {
    passInput.classList.add('input-valid');
    passMsg.classList.add('ok');
    passMsg.textContent = '✓ Strong enough';
  } else {
    passInput.classList.add('input-invalid');
    passMsg.classList.add('err');
    passMsg.textContent = 'Password must be at least 6 characters.';
  }

  const fillEl = $('#passStrengthFill');
  if (fillEl) {
    if (!pass) {
      fillEl.style.width = '0%';
    } else if (pass.length < 6) {
      fillEl.style.width = '30%';
      fillEl.style.background = '#ff2e2e';
    } else if (pass.length < 10) {
      fillEl.style.width = '65%';
      fillEl.style.background = '#f0a500';
    } else {
      fillEl.style.width = '100%';
      fillEl.style.background = '#3fb950';
    }
  }

  let matchOk = passOk && confirm === pass;
  if (!confirm) {
    confirmMsg.textContent = '';
  } else if (matchOk) {
    confirmInput.classList.add('input-valid');
    confirmMsg.classList.add('ok');
    confirmMsg.textContent = '✓ Passwords match';
  } else {
    confirmInput.classList.add('input-invalid');
    confirmMsg.classList.add('err');
    confirmMsg.textContent = 'Passwords do not match.';
  }

  return {
    valid: passOk && matchOk,
    message: !passOk
      ? 'Password must be at least 6 characters'
      : !matchOk
      ? 'Passwords do not match'
      : ''
  };
}

$$('[data-toggle-pass]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const target = $(`#${btn.dataset.togglePass}`);
    if (!target) return;
    const isPass = target.type === 'password';
    target.type = isPass ? 'text' : 'password';
    btn.textContent = isPass ? 'Hide' : 'Show';
  });
});

function setRegStep(stepNum) {
  $$('#regStepsBar .reg-step').forEach((step) => {
    const n = Number(step.dataset.step);
    step.classList.toggle('active', n === stepNum);
    step.classList.toggle('done', n < stepNum);
  });
}

function updateClonePassPreview() {
  const alias = $('#regName')?.value.trim();
  const city = $('#regCity')?.value || 'Cairo';
  const rawHandle = $('#regHandle')?.value.trim();
  const formattedHandle = rawHandle
    ? (rawHandle.startsWith('@') ? rawHandle : `@${rawHandle}`)
    : '@guest';
  if ($('#previewAlias')) $('#previewAlias').textContent = alias ? alias.toUpperCase() : 'UNIT // GUEST';
  if ($('#previewCity')) $('#previewCity').textContent = city;
  if ($('#previewHandle')) $('#previewHandle').textContent = formattedHandle;
}

$('#regName')?.addEventListener('input', updateClonePassPreview);
$('#regCity')?.addEventListener('change', updateClonePassPreview);
$('#regHandle')?.addEventListener('input', updateClonePassPreview);
$('#regEmail')?.addEventListener('input', updateEmailUI);
$('#regPhone')?.addEventListener('input', updatePhoneUI);
$('#regPassword')?.addEventListener('input', updatePasswordUI);
$('#regConfirmPassword')?.addEventListener('input', updatePasswordUI);

function getLocalRegistrations() {
  try {
    return JSON.parse(localStorage.getItem(LOCAL_REGS_KEY) || '[]');
  } catch {
    return [];
  }
}

let pendingRegistration = null;

function generateOtp() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

function showOtpStep(regData) {
  const otp = generateOtp();
  pendingRegistration = { ...regData, otp };
  const otpBox = $('#otpVerifyBox');
  const otpHint = $('#otpHintText');
  const otpInput = $('#regOtpInput');
  const otpMsg = $('#otpCheckMsg');

  otpBox.hidden = false;
  otpInput.value = '';
  otpMsg.textContent = '';
  otpMsg.className = 'email-check-msg';
  otpHint.innerHTML = `Data sent! Enter the 6-digit OTP to verify <strong>${regData.phone}</strong> &amp; <strong>${regData.email}</strong>. (Demo code: <code style="color:#ff8585;">${otp}</code>)`;
}

$('#resendOtpBtn')?.addEventListener('click', () => {
  if (!pendingRegistration) return;
  showOtpStep(pendingRegistration);
});

$('#verifyOtpBtn')?.addEventListener('click', () => {
  if (!pendingRegistration) return;
  const code = $('#regOtpInput').value.trim();
  const otpMsg = $('#otpCheckMsg');
  const statusBox = $('#regStatusBox');

  if (!/^\d{6}$/.test(code)) {
    otpMsg.className = 'email-check-msg err';
    otpMsg.textContent = 'OTP must be 6 digits.';
    return;
  }

  if (code !== pendingRegistration.otp) {
    otpMsg.className = 'email-check-msg err';
    otpMsg.textContent = 'Incorrect OTP code. Please check and try again.';
    return;
  }

  const existing = getLocalRegistrations();
  const { cloneId, name, email, phone, city, handle } = pendingRegistration;
  existing.push({ cloneId, name, email, phone, city, handle, verified: true, createdAt: new Date().toISOString() });
  localStorage.setItem(LOCAL_REGS_KEY, JSON.stringify(existing));

  otpMsg.className = 'email-check-msg ok';
  otpMsg.textContent = '✓ OTP verified!';
  statusBox.hidden = false;
  statusBox.className = 'form-status-box ok';
  statusBox.textContent = `Verified & Active! Your Clone ID is ${cloneId}.`;
  setRegStep(3);
  if ($('#previewStatusBadge')) {
    $('#previewStatusBadge').textContent = 'ACTIVE';
    $('#previewStatusBadge').style.borderColor = '#3fb950';
    $('#previewStatusBadge').style.color = '#7ee787';
  }
  if ($('#previewId')) $('#previewId').textContent = cloneId;
  showToast(`Clone Pass ${cloneId} activated!`);

  pendingRegistration = null;
  $('#otpVerifyBox').hidden = true;
  $('#registerForm').reset();
  if ($('#passStrengthFill')) $('#passStrengthFill').style.width = '0%';
  $('#regEmail').classList.remove('input-valid', 'input-invalid');
  $('#regPhone').classList.remove('input-valid', 'input-invalid');
  $('#emailCheckMsg').textContent = '';
  $('#phoneCheckMsg').textContent = '';
  $('#passCheckMsg').textContent = '';
  $('#confirmPassCheckMsg').textContent = '';
  $('#regPassword').classList.remove('input-valid', 'input-invalid');
  $('#regConfirmPassword').classList.remove('input-valid', 'input-invalid');
});

$('#registerForm')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const statusBox = $('#regStatusBox');
  const submitBtn = $('#regSubmitBtn');

  const name = $('#regName').value.trim();
  const email = $('#regEmail').value.trim().toLowerCase();
  const phone = $('#regPhone').value.trim();
  const city = $('#regCity').value;
  const handle = $('#regHandle').value.trim();
  const message = $('#regNotes').value.trim();

  const showStatus = (ok, text) => {
    statusBox.hidden = false;
    statusBox.className = `form-status-box ${ok ? 'ok' : 'err'}`;
    statusBox.textContent = text;
  };

  const existing = getLocalRegistrations();
  const cloneId = `CLONE-${String(existing.length + 1).padStart(3, '0')}`;

  // 1. Send data FIRST to Formspree
  submitBtn.disabled = true;
  submitBtn.textContent = 'Sending data...';
  $('#otpVerifyBox').hidden = true;

  let sentOk = false;
  try {
    const res = await fetch(FORMSPREE_ENDPOINT, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        formType: 'Clone Pass Registration',
        cloneId,
        name: name || '(empty)',
        email: email || 'no-email@clonesociety.club',
        phone: phone || '(empty)',
        city,
        handle,
        message: message || `Clone Pass registration from ${city}`
      })
    });
    sentOk = res.ok;
  } catch {
    sentOk = false;
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Register Clone Pass';
  }

  if (!sentOk) {
    showStatus(false, 'Could not send data to Formspree. Check your connection and try again.');
    return;
  }

  // 2. Run validation AFTER sending data
  setRegStep(2);
  if ($('#previewId')) $('#previewId').textContent = cloneId;
  const emailCheck = updateEmailUI();
  const phoneCheck = updatePhoneUI();
  const passCheck = updatePasswordUI();
  const errors = [];

  if (name.length < 2) errors.push('Name must be at least 2 characters');
  if (!emailCheck.valid) errors.push(emailCheck.message || 'Invalid email');
  if (!phoneCheck.valid) errors.push(phoneCheck.message || 'Invalid mobile number');
  if (!passCheck.valid) errors.push(passCheck.message || 'Invalid password');
  if (existing.some((r) => r.email === email)) errors.push('Email is already registered');

  if (errors.length > 0) {
    showStatus(false, `Data sent to Formspree, but validation failed: ${errors.join(' · ')}`);
    return;
  }

  // 3. Passed email, phone & password validation -> proceed to OTP verification
  setRegStep(3);
  showStatus(true, 'Data sent and fields validated. Complete OTP verification below.');
  showOtpStep({ cloneId, name, email, phone: phoneCheck.normalized, city, handle });
});

// Cookie Banner
$('#cookieAccept')?.addEventListener('click', () => {
  $('#cookieBanner').style.display = 'none';
});
$('#cookieDecline')?.addEventListener('click', () => {
  $('#cookieBanner').style.display = 'none';
});

// Interactive Calendar
function renderCalendar() {
  const [selY, selM, selD] = calSelectedDate.split('-').map(Number);
  const selDateObj = new Date(selY, selM - 1, selD);

  $('#calSelectedWeekday').textContent = WEEKDAYS[selDateObj.getDay()];
  $('#calSelectedDay').textContent = selD;
  $('#calSelectedMonth').textContent = MONTHS[selM - 1];
  $('#calSelectedYear').textContent = selY;

  $('#calYearLabel').textContent = calYear;
  $('#calMonthLabel').textContent = MONTHS[calMonth];

  const monthShows = SHOWS.filter((s) => {
    const [sy, sm] = s.date.split('-').map(Number);
    return sy === calYear && sm === calMonth + 1;
  });
  $('#calMonthCount').textContent = `${monthShows.length} ${monthShows.length === 1 ? 'night' : 'nights'} this month`;

  const selectedShow = SHOWS.find((s) => s.date === calSelectedDate);
  const statusEl = $('#calDayStatus');
  const bannerEl = $('#calEventBanner');

  if (selectedShow) {
    statusEl.classList.add('has-event');
    statusEl.innerHTML = `<span class="status-dot"></span> 1 night`;
    bannerEl.classList.add('has-event');
    bannerEl.innerHTML = `
      <div>
        <strong>${selectedShow.city} &mdash; ${selectedShow.title}</strong>
        <div style="font-size:0.78rem;color:var(--text-muted);margin-top:2px;">${selectedShow.venue} &middot; ${selectedShow.timeLabel}</div>
      </div>
      <button class="view-btn" data-event-id="${selectedShow.id}">View</button>
    `;
    bindEventViewButtons(bannerEl);
  } else {
    statusEl.classList.remove('has-event');
    statusEl.innerHTML = `<span class="status-dot"></span> No events`;
    bannerEl.classList.remove('has-event');
    bannerEl.textContent = 'Nothing on this day — pick a date marked in red.';
  }

  const grid = $('#calDaysGrid');
  grid.innerHTML = '';

  const firstDayOfWeek = new Date(calYear, calMonth, 1).getDay();
  const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();

  let startDay = 1;
  let endDay = daysInMonth;
  let leadingBlanks = firstDayOfWeek;

  if (calMode === 'weekly') {
    const focusDay = selY === calYear && selM === calMonth + 1 ? selD : 1;
    const focusDow = new Date(calYear, calMonth, focusDay).getDay();
    startDay = Math.max(1, focusDay - focusDow);
    endDay = Math.min(daysInMonth, startDay + 6);
    leadingBlanks = startDay === 1 ? firstDayOfWeek : 0;
  }

  for (let i = 0; i < leadingBlanks; i++) {
    const blank = document.createElement('div');
    blank.className = 'cal-day-cell empty';
    grid.appendChild(blank);
  }

  for (let day = startDay; day <= endDay; day++) {
    const key = formatDateKey(calYear, calMonth, day);
    const hasShow = SHOWS.some((s) => s.date === key);
    const isSelected = key === calSelectedDate;

    const btn = document.createElement('button');
    btn.className = 'cal-day-cell';
    if (hasShow) btn.classList.add('has-event');
    if (isSelected) btn.classList.add('selected');
    btn.textContent = day;
    btn.addEventListener('click', () => {
      calSelectedDate = key;
      renderCalendar();
    });
    grid.appendChild(btn);
  }
}

$('#calPrevYear')?.addEventListener('click', () => {
  calYear--;
  renderCalendar();
});
$('#calNextYear')?.addEventListener('click', () => {
  calYear++;
  renderCalendar();
});
$('#calPrevMonth')?.addEventListener('click', () => {
  calMonth--;
  if (calMonth < 0) {
    calMonth = 11;
    calYear--;
  }
  renderCalendar();
});
$('#calNextMonth')?.addEventListener('click', () => {
  calMonth++;
  if (calMonth > 11) {
    calMonth = 0;
    calYear++;
  }
  renderCalendar();
});
$('#calArrowPrev')?.addEventListener('click', () => $('#calPrevMonth').click());
$('#calArrowNext')?.addEventListener('click', () => $('#calNextMonth').click());

$('#calTodayBtn')?.addEventListener('click', () => {
  calYear = 2026;
  calMonth = 11;
  calSelectedDate = '2026-12-28';
  renderCalendar();
});

$$('.cal-mode-tab').forEach((tab) => {
  tab.addEventListener('click', () => {
    $$('.cal-mode-tab').forEach((t) => t.classList.remove('active'));
    tab.classList.add('active');
    calMode = tab.dataset.calMode;
    renderCalendar();
  });
});

// Dotted World Map Canvas Renderer
function drawWorldMap() {
  const canvas = $('#worldMapCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;

  ctx.clearRect(0, 0, W, H);

  // Simplified continent polygons in [lon, lat]
  const continents = [
    // North America
    [[-168, 65], [-140, 70], [-100, 72], [-75, 62], [-55, 50], [-75, 35], [-82, 25], [-96, 20], [-105, 20], [-115, 30], [-125, 48], [-150, 60]],
    // South America
    [[-80, 10], [-65, 11], [-50, 2], [-35, -6], [-40, -22], [-55, -35], [-68, -54], [-75, -45], [-72, -18], [-81, -4]],
    // Europe
    [[-10, 36], [3, 43], [-5, 50], [5, 55], [12, 58], [26, 70], [42, 68], [50, 52], [40, 42], [28, 41], [16, 38], [6, 43]],
    // Africa
    [[-17, 15], [-6, 35], [12, 37], [32, 31], [43, 12], [51, 11], [40, -10], [34, -26], [20, -35], [14, -22], [9, 4], [-8, 5]],
    // Asia
    [[34, 38], [45, 42], [55, 55], [75, 72], [115, 74], [155, 66], [140, 45], [128, 35], [120, 22], [105, 10], [95, 16], [80, 8], [68, 23], [55, 24], [42, 28]],
    // Australia
    [[114, -22], [130, -12], [142, -11], [153, -25], [148, -38], [135, -35], [115, -34]]
  ];

  function pointInPoly(x, y, poly) {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const xi = poly[i][0], yi = poly[i][1];
      const xj = poly[j][0], yj = poly[j][1];
      const intersect = yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi + 1e-9) + xi;
      if (intersect) inside = !inside;
    }
    return inside;
  }

  function project(lon, lat) {
    const x = ((lon + 180) / 360) * W;
    const y = ((82 - lat) / 145) * H;
    return [x, y];
  }

  // Draw dot matrix
  const step = 9;
  for (let px = 40; px < W - 40; px += step) {
    for (let py = 24; py < H - 24; py += step) {
      const lon = (px / W) * 360 - 180;
      const lat = 82 - (py / H) * 145;
      const isLand = continents.some((poly) => pointInPoly(lon, lat, poly));
      if (!isLand) continue;

      // Subtle brighter red gradient near active region (Middle East / East Med)
      const distActive = Math.hypot(lon - 32, lat - 34);
      const glow = Math.max(0, 1 - distActive / 45);
      const alpha = 0.22 + glow * 0.45;
      ctx.fillStyle = `rgba(235, 36, 36, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(px, py, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Hotspots: Ankara, Antalya, Cairo
  const hotspots = [
    { name: 'Ankara', lon: 32.85, lat: 39.93, labelY: H * 0.35 },
    { name: 'Antalya', lon: 30.71, lat: 36.89, labelY: H * 0.48 },
    { name: 'Cairo', lon: 31.23, lat: 30.04, labelY: H * 0.61 }
  ];

  hotspots.forEach((spot) => {
    const [sx, sy] = project(spot.lon, spot.lat);

    // Outer red glow
    const grad = ctx.createRadialGradient(sx, sy, 2, sx, sy, 28);
    grad.addColorStop(0, 'rgba(255, 45, 45, 0.75)');
    grad.addColorStop(1, 'rgba(255, 45, 45, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(sx, sy, 28, 0, Math.PI * 2);
    ctx.fill();

    // Leader line to label column
    ctx.strokeStyle = 'rgba(239, 35, 35, 0.65)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + 38, spot.labelY);
    ctx.lineTo(W * 0.63, spot.labelY);
    ctx.stroke();

    // Bright white-red core dot
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(sx, sy, 3.2, 0, Math.PI * 2);
    ctx.fill();
  });
}

// Background Floating Crimson Particles
function initBackgroundParticles() {
  const canvas = $('#bgParticles');
  if (!canvas) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const ctx = canvas.getContext('2d');
  let w = (canvas.width = window.innerWidth);
  let h = (canvas.height = window.innerHeight);

  const particles = Array.from({ length: 28 }, () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    r: 1 + Math.random() * 2.2,
    vx: (Math.random() - 0.5) * 0.28,
    vy: -0.18 - Math.random() * 0.35,
    alpha: 0.2 + Math.random() * 0.45
  }));

  window.addEventListener('resize', () => {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  });

  function tick() {
    ctx.clearRect(0, 0, w, h);
    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      if (p.y < -10) {
        p.y = h + 10;
        p.x = Math.random() * w;
      }
      if (p.x < -10) p.x = w + 10;
      if (p.x > w + 10) p.x = -10;

      ctx.fillStyle = `rgba(255, 42, 42, ${p.alpha})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    requestAnimationFrame(tick);
  }
  tick();
}

// Scroll-Driven Sequential Neon Letter Lighting + Parallax
function initScrollWatermark() {
  const watermark = $('.bg-watermark');
  const parts = Array.from($$('.neon-part'));
  if (!watermark || parts.length === 0) return;

  const thresholds = [0.10, 0.34, 0.58, 0.80];
  let targetProgress = 0;
  let currentProgress = 0;

  function updateTarget() {
    const maxScroll = Math.max(500, document.documentElement.scrollHeight - window.innerHeight);
    targetProgress = Math.min(1, Math.max(0, window.scrollY / Math.min(maxScroll, 1200)));

    parts.forEach((part, idx) => {
      const threshold = thresholds[idx] ?? 0.85;
      const shouldLight = targetProgress >= threshold;
      part.style.transitionDelay = shouldLight ? `${idx * 220}ms` : '0ms';
      part.classList.toggle('is-lit', shouldLight);
    });
  }

  function animate() {
    currentProgress += (targetProgress - currentProgress) * 0.08;
    const scale = 0.94 + currentProgress * 0.24;
    const translateY = (0.5 - currentProgress) * 32;
    watermark.style.transform = `translate3d(0, ${translateY.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
    requestAnimationFrame(animate);
  }

  window.addEventListener('scroll', updateTarget, { passive: true });
  updateTarget();
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    animate();
  }
}

// UX Helpers: Toast, Escape to close modal, Back-to-top, Counters, Section Reveal
let toastTimer = null;
function showToast(message) {
  const toast = $('#uxToast');
  if (!toast) return;
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.hidden = true;
  }, 2600);
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if ($('#modalBackdrop') && !$('#modalBackdrop').hidden) {
      closeModal();
    }
    closeMobileMenu();
  }
});

$('#heroUpcomingChip')?.addEventListener('click', () => {
  activeWhenFilter = 'upcoming';
  activeCityFilter = 'all';
  if ($('#eventsWhenSelect')) $('#eventsWhenSelect').value = 'upcoming';
  if ($('#eventsCitySelect')) $('#eventsCitySelect').value = 'all';
  switchView('events');
});

$('.video-link-icon')?.addEventListener('click', () => {
  navigator.clipboard?.writeText(window.location.href).catch(() => {});
  showToast('Live set link copied to clipboard.');
});

function initUXEnhancements() {
  // Back to top button
  const topBtn = $('#backToTopBtn');
  if (topBtn) {
    window.addEventListener(
      'scroll',
      () => {
        topBtn.hidden = window.scrollY < 480;
      },
      { passive: true }
    );
    topBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // Animated stat counters
  $$('[data-count-to]').forEach((el) => {
    const target = Number(el.dataset.countTo || 0);
    let current = 0;
    const stepTime = Math.max(40, Math.floor(500 / Math.max(1, target)));
    const timer = setInterval(() => {
      current++;
      el.textContent = current;
      if (current >= target) clearInterval(timer);
    }, stepTime);
  });

  // Scroll reveal for home sections (excluding hero)
  const sections = $$('#view-home > section.section');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    sections.forEach((sec, idx) => {
      if (idx === 0) return; // keep hero immediate
      sec.classList.add('reveal-section');
      observer.observe(sec);
    });
  }
}

// Init
initBackgroundParticles();
initScrollWatermark();
initUXEnhancements();
renderArchiveCarousel();
bindEventViewButtons(document);
renderCalendar();
drawWorldMap();
