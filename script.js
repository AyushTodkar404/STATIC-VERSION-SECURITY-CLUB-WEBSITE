import { mountSecurityLogo } from './SecurityLogoTrace.js';

(function () {
  const app = document.querySelector('#app');
  const navigation = document.querySelector('.site-nav');
  const menuButton = document.querySelector('.menu-toggle');
  const matrixCanvas = document.querySelector('#matrix-background');
  const metaDesc = document.querySelector('meta[name="description"]');

  const pages = {
    home: { label: 'Home', title: 'Explore cybersecurity hands-on at DBIT.', eyebrow: 'Student Community', description: 'Security Club DBIT — student cybersecurity community at Don Bosco Institute of Technology exploring workshops, labs, and campus CTFs.' },
    about: { label: 'About', title: 'Learn how the digital world works, and how to protect it.', eyebrow: 'About Security Club', description: 'Mission, vision, objectives, and course outcomes of Security Club DBIT at Don Bosco Institute of Technology.' },
    awareness: { label: 'Awareness', title: 'Campus guides, comics, and safety notes.', eyebrow: 'Security Awareness', description: 'Cybersecurity awareness comics, posters, and campus safety guides from Security Club DBIT.' },
    events: { label: 'Events', title: 'Workshops, talks, and past sessions.', eyebrow: 'Events', description: 'Workshops, guest talks, bootcamps, and past sessions hosted by Security Club DBIT.' },
    flagships: { label: 'Flagships', title: 'Annual club programs.', eyebrow: 'Flagships', description: 'Annual flagship cybersecurity competitions and buildathons organized by Security Club DBIT.' },
    team: { label: 'Team', title: 'Faculty mentors, alumni, and student team.', eyebrow: 'People', description: 'Meet the faculty mentors, alumni advisors, and student council running Security Club DBIT.' },
    gallery: { label: 'Gallery', title: 'Photos from sessions and workshops.', eyebrow: 'Gallery', description: 'Photos from Security Club DBIT workshops, bootcamps, and campus cybersecurity events.' },
    membership: { label: 'Membership', title: 'Open to every student at DBIT.', eyebrow: 'Join Us', description: 'How to join Security Club DBIT — open to students from every branch and year.' },
    submission: { label: 'Join', title: 'Join Security Club DBIT', eyebrow: 'Membership Form', description: 'Submit your interest to join Security Club DBIT via Gmail or WhatsApp.' },
    contact: { label: 'Contact', title: 'Reach out to the coordinators.', eyebrow: 'Contact', description: 'Contact Security Club DBIT coordinators for workshops, events, or collaborations.' },
    ctf: { label: 'CTF', title: 'Practice Challenges', eyebrow: 'Capture the Flag', description: 'Beginner-friendly Capture the Flag practice challenges for DBIT students.' },
    privacy: { label: 'Privacy & Ethics', title: 'Student privacy and responsible practice.', eyebrow: 'Conduct & Privacy', description: 'Static-site student privacy approach and responsible cybersecurity lab ethics at DBIT.' },
    notFound: { label: '404 - Not Found', title: 'Page not found.', eyebrow: 'Error 404', description: 'Requested page could not be found on Security Club DBIT.' }
  };

  const linkOrder = ['home', 'about', 'awareness', 'events', 'flagships', 'team', 'gallery', 'membership', 'submission', 'contact', 'ctf'];
  navigation.innerHTML = linkOrder.map(function (key) {
    return '<a href="#/' + key + '" data-page="' + key + '">' + pages[key].label + '</a>';
  }).join('');
  const navLinks = navigation.querySelectorAll('a');

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, function (character) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' })[character];
    });
  }

  function gmailComposeUrl(subject, body) {
    const params = new URLSearchParams({ view: 'cm', fs: '1', to: 'securityclubdbit@gmail.com', su: subject, body: body || '' });
    return 'https://mail.google.com/mail/?' + params.toString();
  }

  function image(path, fallback, alt, className, priority) {
    const priorityAttr = priority ? ' fetchpriority="high"' : ' loading="lazy"';
    return '<img' + priorityAttr + ' decoding="async" class="' + (className || 'card-image') + '" src="' + escapeHtml(path) + '" alt="' + escapeHtml(alt) + '" data-image-fallback="' + escapeHtml(fallback) + '">';
  }

  app.addEventListener('load', function (event) {
    if (event.target instanceof HTMLImageElement) event.target.classList.add('is-loaded');
  }, true);

  app.addEventListener('error', function (event) {
    const failedImage = event.target;
    if (!(failedImage instanceof HTMLImageElement) || !failedImage.hasAttribute('data-image-fallback')) return;
    const fallback = document.createElement('div');
    fallback.className = (failedImage.className || 'card-image') + ' image-fallback-box';
    fallback.setAttribute('role', 'img');
    fallback.setAttribute('aria-label', failedImage.alt || 'Image unavailable');
    fallback.innerHTML = '<span class="image-fallback-symbol" aria-hidden="true">' + escapeHtml(failedImage.dataset.imageFallback || '◈') + '</span>';
    failedImage.replaceWith(fallback);
  }, true);

  function shell(key, content) {
    const page = (Object.prototype.hasOwnProperty.call(pages, key) && pages[key]) || pages.notFound;
    if (content.heroHtml) {
      return '<div class="page section-shell">' + content.heroHtml + content.body + '</div>';
    }
    return '<div class="page section-shell"><section class="page-hero"><div><p class="eyebrow">' + escapeHtml(page.eyebrow) + '</p><h1>' + escapeHtml(page.title) + '</h1><p class="hero-lede">' + escapeHtml(content.lede) + '</p></div></section>' + content.body + '</div>';
  }

  function teamCards(items) {
    return '<div class="card-grid team-grid">' + items.map(function (item) {
      const isLeader = item.highlight || /president/i.test(item.role || '');

      const photo = item.image
        ? '<a class="team-image-link" href="' + escapeHtml(item.image) + '" target="_blank" rel="noopener noreferrer" aria-label="View full-size photo of ' + escapeHtml(item.name || 'team member') + '">'
          + '<div class="team-photo-wrapper">'
          + image(item.image, '+', item.name || item.role, 'team-photo', false)
          + '</div></a>'
        : '<div class="team-photo-wrapper team-photo-placeholder" aria-hidden="true"><div class="team-avatar-fallback">' + escapeHtml((item.name || 'SC').slice(0, 2).toUpperCase()) + '</div></div>';

      const departmentAttr = item.department ? ' data-team-department="' + escapeHtml(item.department) + '"' : '';
      const yearAttr = item.tenure ? ' data-team-year-target="' + escapeHtml(item.tenure) + '"' : '';
      const highlightClass = isLeader ? ' is-leadership' : '';
      const roleLine = escapeHtml(item.role || 'Member') + (item.tenure ? ', ' + escapeHtml(item.tenure) : '');

      const linkedinLink = item.linkedin
        ? '<a class="team-linkedin-link" href="' + escapeHtml(item.linkedin) + '" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn profile for ' + escapeHtml(item.name) + '" title="View LinkedIn Profile">'
          + '<svg viewBox="0 0 24 24" aria-hidden="true" width="14" height="14"><path fill="currentColor" d="M5.2 3.5a2.2 2.2 0 1 1-.1 4.4 2.2 2.2 0 0 1 .1-4.4ZM3.3 9.5h3.8v11.2H3.3zM9.2 9.5h3.6V11h.1a4 4 0 0 1 3.6-2c3.9 0 4.6 2.5 4.6 5.7v6h-3.8v-5.3c0-1.3 0-3-1.9-3s-2.2 1.4-2.2 2.9v5.4H9.2z"/></svg>'
          + '<span>LinkedIn</span></a>'
        : '';

      const bioHtml = (item.bio || item.description)
        ? '<p class="team-member-bio">' + escapeHtml(item.bio || item.description) + '</p>'
        : '';

      return '<article class="card team-card' + highlightClass + '"' + departmentAttr + yearAttr + '>'
        + photo
        + '<div class="card-body team-card-body">'
        + '<p class="team-role-tag">' + roleLine + '</p>'
        + '<h3 class="team-member-name">' + escapeHtml(item.name) + '</h3>'
        + bioHtml
        + linkedinLink
        + '</div>'
        + '</article>';
    }).join('') + '</div>';
  }

  function eventCards(items, allItems) {
    return '<div class="card-grid event-grid">' + items.map(function (item, index) {
      const photo = item.image
        ? image(item.image, '+', item.title || item.alt, '', index < 2)
        : '<div class="card-image card-placeholder" aria-hidden="true"></div>';
      const sourceIndex = allItems.indexOf(item);
      return '<article class="card event-card" data-event-index="' + sourceIndex + '" data-event-id="' + escapeHtml(item.title) + '">'
        + photo + '<div class="card-body">'
        + (item.meta ? '<p class="card-meta">' + escapeHtml(item.meta) + '</p>' : '')
        + '<h2>' + escapeHtml(item.title) + '</h2>'
        + '<p>' + escapeHtml(item.description || '') + '</p>'
        + '<p class="card-action-hint">View event details</p>'
        + '</div></article>';
    }).join('') + '</div>';
  }

  function extractYears(items, keyExtractor) {
    const years = items.map(keyExtractor).filter(function (y, i, all) {
      return y && all.indexOf(y) === i;
    }).sort().reverse();
    return years.length ? years : ['2026-27'];
  }

  function departmentOf(role) {
    const r = String(role || '').toLowerCase();
    if (/president/i.test(r)) return 'leadership';
    if (/technical/i.test(r)) return 'technical';
    if (/research/i.test(r)) return 'research';
    if (/event|publicity/i.test(r)) return 'events';
    if (/editorial|design/i.test(r)) return 'design';
    return 'other';
  }

  function firstNameOf(member) {
    return String(member.name || '').trim().split(/\s+/)[0] || '';
  }

  function byFirstName(left, right) {
    return firstNameOf(left).localeCompare(firstNameOf(right), undefined, { sensitivity: 'base' })
      || String(left.name || '').localeCompare(String(right.name || ''), undefined, { sensitivity: 'base' });
  }

  function byLeadership(left, right) {
    const rankDiff = (left.rank || 50) - (right.rank || 50);
    return rankDiff !== 0 ? rankDiff : byFirstName(left, right);
  }

  function teamSections(items) {
    const mentors = items.filter(function (member) {
      return (/faculty|mentor|teacher/i.test(member.role || '') || member.department === 'faculty')
        && !/alumni/i.test(member.role || '')
        && member.department !== 'alumni';
    }).slice().sort(byFirstName);

    const alumni = items.filter(function (member) {
      return /alumni/i.test(member.role || '') || member.department === 'alumni';
    }).slice().sort(byFirstName);

    const coreTeam = items.filter(function (member) {
      return !/faculty|mentor|teacher|alumni/i.test(member.role || '');
    }).slice().sort(byLeadership).map(function (c) {
      return Object.assign({}, c, {
        department: departmentOf(c.role),
        highlight: /president/i.test(c.role || ''),
        tenure: c.tenure || '2026-27'
      });
    });

    const tenures = extractYears(coreTeam, function (member) {
      return String(member.tenure || '2026-27').trim();
    });
    const initialTenure = tenures[0];

    const tenureBar = tenures.length > 1
      ? '<div class="team-years" role="group" aria-label="Select Core Team tenure year">'
        + tenures.map(function (tenure) {
          const active = tenure === initialTenure;
          return '<button class="gallery-year-button team-year-button' + (active ? ' is-active' : '') + '" type="button" data-team-year="' + escapeHtml(tenure) + '" aria-pressed="' + active + '">' + escapeHtml(tenure) + '</button>';
        }).join('')
        + '</div>'
      : '';

    const filterBar = '<div class="team-controls-bar">'
      + tenureBar
      + '<div class="team-filters" role="group" aria-label="Filter core team by department">'
      + '<button class="team-filter-button is-active" type="button" data-team-filter="all" aria-pressed="true">All</button>'
      + '<button class="team-filter-button" type="button" data-team-filter="leadership" aria-pressed="false">Leadership</button>'
      + '<button class="team-filter-button" type="button" data-team-filter="technical" aria-pressed="false">Technical</button>'
      + '<button class="team-filter-button" type="button" data-team-filter="research" aria-pressed="false">Research</button>'
      + '<button class="team-filter-button" type="button" data-team-filter="events" aria-pressed="false">Events & PR</button>'
      + '<button class="team-filter-button" type="button" data-team-filter="design" aria-pressed="false">Design & Editorial</button>'
      + '</div></div>';

    return '<section class="team-section" aria-labelledby="team-mentors-heading"><div class="team-section-heading"><p class="eyebrow">Faculty Guidance</p><h2 id="team-mentors-heading">Faculty Mentors</h2><p>Teachers and faculty coordinators guiding our club activities.</p></div>'
      + (mentors.length ? teamCards(mentors) : '<p class="team-empty">Mentors will be listed here.</p>')
      + '</section><section class="team-section" aria-labelledby="team-alumni-heading"><div class="team-section-heading"><p class="eyebrow">Past Members</p><h2 id="team-alumni-heading">Alumni Network</h2><p>Former club members who stay involved to mentor current students.</p></div>'
      + (alumni.length ? teamCards(alumni) : '<p class="team-empty">Alumni will be listed here.</p>')
      + '</section><section class="team-section" aria-labelledby="team-core-heading"><div class="team-section-heading"><p class="eyebrow">Student Council</p><h2 id="team-core-heading">Core Team</h2><p>Students organizing club sessions, workshops, and practice labs.</p></div>'
      + filterBar
      + (coreTeam.length ? teamCards(coreTeam) : '<p class="team-empty">Core team members will be listed here.</p>')
      + '</section>';
  }

  function aboutMarkup() {
    return '<div class="split-content"><article class="info-panel"><p class="eyebrow">Our purpose</p><h2>Security is a team sport.</h2><p>We believe cybersecurity grows through curiosity, responsible practice and people willing to share what they learn.</p></article><article class="info-panel"><p class="eyebrow">Our principles</p><h2>Learn openly. Build responsibly.</h2><p>We create beginner-friendly spaces for secure coding, digital safety, ethical hacking, research and defence.</p></article></div>'
      + '<div class="about-vision-mission"><section class="info-panel course-panel" aria-labelledby="about-vision-heading"><p class="eyebrow">Our Vision</p><h2 id="about-vision-heading">A secure and socially responsible digital ecosystem</h2><p>To establish a center in the field of security that develops ethically grounded, industry-ready professionals who innovate, research, and contribute to building a secure and socially responsible digital ecosystem.</p></section><section class="info-panel course-panel" aria-labelledby="about-mission-heading"><p class="eyebrow">Our Mission</p><h2 id="about-mission-heading">Learn, act ethically, and keep innovating</h2><ul class="mission-list"><li>To develop industry-ready security professionals through hands-on training, practical exposure, and modern tools.</li><li>To foster ethical practices, digital responsibility, and integrity in the use of technology.</li><li>To promote innovation, research, and continuous learning while preparing students for certifications, careers, and real-world challenges.</li></ul></section></div>'
      + '<div class="about-coursework"><section class="info-panel course-panel" aria-labelledby="course-objectives-heading"><p class="eyebrow">Course Objectives</p><h2 id="course-objectives-heading">Key objectives of the Security Club</h2><p>The key objectives of the Security Club are:</p><ol class="course-objectives"><li>To provide training in industry-relevant cybersecurity tools, frameworks, and methodologies.</li><li>To enhance students’ preparedness for internships, certifications, and placements in cybersecurity roles.</li><li>To encourage research, innovation, and project-based learning within security domains.</li><li>To promote ethical hacking practices through structured awareness programs and practical sessions.</li><li>To foster responsible digital conduct through interactive workshops and seminars.</li></ol></section>'
      + '<section class="info-panel course-panel" aria-labelledby="course-outcomes-heading"><p class="eyebrow">Course Outcomes (COs)</p><h2 id="course-outcomes-heading">Students will be able to:</h2><div class="course-outcomes"><article class="course-outcome"><h3>CO1</h3><p>Define fundamental digital security concepts, threats, vulnerabilities and ethical principles, and explain industry practices, commonly used cybersecurity tools and methodologies.</p></article><article class="course-outcome"><h3>CO2</h3><p>Apply digital security concepts, tools, and methodologies to implement security practices and address cybersecurity challenges through practical hands-on activities and competitions.</p></article><article class="course-outcome"><h3>CO3</h3><p>Analyze digital security threats, vulnerabilities, security solutions, and ethical implications to determine appropriate mitigation strategies and evaluate their effectiveness in practical scenarios.</p></article><article class="course-outcome"><h3>CO4</h3><p>Create innovative digital security solutions, awareness initiatives, and technical portfolios to address identified security challenges while demonstrating teamwork, effective communication, and responsible digital conduct.</p></article></div></section></div>';
  }
  function eventDetailsMarkup(event) {
    const files = (event.attachments || []).map(function (file) {
      return '<li><a class="button button-ghost attachment-link" href="' + escapeHtml(file.path) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(file.label || file.path) + '</a><span>' + escapeHtml(file.type || 'File') + '</span></li>';
    }).join('');

    const objectivesHtml = (event.objectives && event.objectives.length) ? '<h3>Objectives</h3><ol class="event-objectives">' + event.objectives.map(function (item) {
      return '<li>' + escapeHtml(item) + '</li>';
    }).join('') + '</ol>' : '';

    const outcomesHtml = (event.outcomes && event.outcomes.length) ? '<h3>Outcomes</h3><div class="event-outcomes">' + event.outcomes.map(function (item, index) {
      const code = typeof item === 'object' && item.code ? item.code : ('CO' + (index + 1));
      const text = typeof item === 'object' && item.text ? item.text : String(item).replace(/^CO\d+[:\s-]*/i, '');
      return '<div class="event-outcome-item"><span class="event-outcome-code">' + escapeHtml(code) + '</span><p>' + escapeHtml(text) + '</p></div>';
    }).join('') + '</div>' : '';

    const metaParts = [];
    if (event.dateLabel || event.date) metaParts.push(escapeHtml(event.dateLabel || event.date));
    if (event.venue) metaParts.push(escapeHtml(event.venue));
    if (event.speaker) metaParts.push('Speaker: ' + escapeHtml(event.speaker));

    return '<div class="event-detail-overlay" role="dialog" aria-modal="true" aria-labelledby="event-detail-title"><div class="event-detail"><button class="event-detail-close" type="button" aria-label="Close event details">×</button><p class="eyebrow">' + escapeHtml(event.type || 'Event') + '</p><h2 id="event-detail-title">' + escapeHtml(event.title) + '</h2><p class="event-detail-meta">' + metaParts.join(' — ') + '</p><p>' + escapeHtml(event.description || '') + '</p>' + objectivesHtml + outcomesHtml + '<h3>Attached files</h3>' + (files ? '<ul class="attachment-list">' + files + '</ul>' : '<p class="muted">No files are attached to this event yet.</p>') + '</div></div>';
  }

  function eventYear(date) {
    const value = String(date || '').trim();
    const iso = value.match(/^(\d{4})[-/]/);
    const dayFirst = value.match(/^\d{1,2}[-/]\d{1,2}[-/](\d{4})$/);
    return (iso && iso[1]) || (dayFirst && dayFirst[1]) || 'Undated';
  }

  function eventsMarkup(items) {
    const years = items.map(function (item) { return eventYear(item.date); })
      .filter(function (year, index, all) { return all.indexOf(year) === index; })
      .sort(function (left, right) {
        if (left === 'Undated') return 1;
        if (right === 'Undated') return -1;
        return right.localeCompare(left);
      });
    if (!years.length) return '<p class="team-empty">Events will be listed here.</p>';
    const initialYear = years[0];
    const buttons = years.length > 1
      ? '<div class="event-years" role="group" aria-label="Filter events by year">'
        + years.map(function (year) {
          return '<button class="gallery-year-button event-year-button' + (year === initialYear ? ' is-active' : '') + '" type="button" data-event-year="' + escapeHtml(year) + '" aria-pressed="' + (year === initialYear) + '">' + escapeHtml(year) + '</button>';
        }).join('')
        + '</div>'
      : '';
    const groups = years.map(function (year) {
      const yearItems = items.filter(function (item) { return eventYear(item.date) === year; });
      return '<section class="event-year-group" data-event-year-group="' + escapeHtml(year) + '" aria-label="Events in ' + escapeHtml(year) + '"' + (year === initialYear ? '' : ' hidden') + '>' + eventCards(yearItems, items) + '</section>';
    }).join('');
    return '<div class="event-browser">' + buttons + groups + '</div>';
  }

  function trapFocus(container) {
    if (!container || container.dataset.focusTrapBound) return;
    container.dataset.focusTrapBound = 'true';
    container.addEventListener('keydown', function (e) {
      if (e.key !== 'Tab') return;
      const focusables = Array.from(container.querySelectorAll('button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])'))
        .filter(function (el) { return !el.closest('[hidden]'); });
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && (document.activeElement === first || !container.contains(document.activeElement))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (document.activeElement === last || !container.contains(document.activeElement))) {
        e.preventDefault();
        first.focus();
      }
    });
  }

  function bindPillGroup(buttons, onSelect) {
    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        buttons.forEach(function (b) {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', String(active));
        });
        onSelect(btn);
      });
    });
  }

  let lastModalTrigger = null;
  function closeActiveLightbox() {
    document.querySelectorAll('.gallery-lightbox, .awareness-lightbox').forEach(function (lb) {
      lb.hidden = true;
      const img = lb.querySelector('img');
      if (img) img.removeAttribute('src');
    });
    document.body.classList.remove('gallery-is-open');
    if (lastModalTrigger && typeof lastModalTrigger.focus === 'function') {
      lastModalTrigger.focus();
      lastModalTrigger = null;
    }
  }

  function setupEvents(items) {
    const browser = document.querySelector('.event-browser');
    if (!browser) return;
    const yearButtons = browser.querySelectorAll('[data-event-year]');
    bindPillGroup(yearButtons, function (btn) {
      browser.querySelectorAll('[data-event-year-group]').forEach(function (group) {
        group.hidden = group.dataset.eventYearGroup !== btn.dataset.eventYear;
      });
    });
    const eventCards = document.querySelectorAll('[data-event-id]');
    eventCards.forEach(function (card) {
      card.setAttribute('tabindex', '0');
      const open = function () {
        const idx = parseInt(card.dataset.eventIndex, 10);
        const event = Number.isInteger(idx) && items[idx] ? items[idx] : items.find(function (item) { return item.title === card.dataset.eventId; });
        if (!event) return;
        const existingModal = document.querySelector('.event-detail-overlay');
        if (existingModal) existingModal.remove();
        const lastActive = card;
        document.body.insertAdjacentHTML('beforeend', eventDetailsMarkup(event));
        const modal = document.querySelector('.event-detail-overlay');
        const closeBtn = modal.querySelector('.event-detail-close');
        const close = function () {
          modal.remove();
          document.body.classList.remove('event-is-open');
          if (lastActive && typeof lastActive.focus === 'function') lastActive.focus();
        };
        closeBtn.addEventListener('click', close);
        modal.addEventListener('click', function (eventTarget) { if (eventTarget.target === modal) close(); });
        trapFocus(modal);
        closeBtn.focus();
        document.body.classList.add('event-is-open');
      };
      card.addEventListener('click', open);
      card.addEventListener('keydown', function (event) {
        if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); open(); }
      });
    });
  }

  function setupTeam() {
    const yearButtons = document.querySelectorAll('[data-team-year]');
    const filterButtons = document.querySelectorAll('[data-team-filter]');
    const cards = document.querySelectorAll('[data-team-year-target]');
    if (!cards.length) return;

    let selectedYear = (yearButtons[0] && yearButtons[0].dataset.teamYear) || '2026-27';
    let selectedDept = 'all';

    function applyFilter() {
      cards.forEach(function (card) {
        const matchesYear = !card.dataset.teamYearTarget || card.dataset.teamYearTarget === selectedYear;
        const matchesDept = selectedDept === 'all' || card.dataset.teamDepartment === selectedDept;
        card.hidden = !(matchesYear && matchesDept);
      });
    }

    bindPillGroup(yearButtons, function (btn) { selectedYear = btn.dataset.teamYear; applyFilter(); });
    bindPillGroup(filterButtons, function (btn) { selectedDept = btn.dataset.teamFilter; applyFilter(); });
    applyFilter();
  }

  function awarenessMarkup(items) {
    items = items || [];
    if (!items.length) {
      return '<p class="team-empty">Security awareness guides will be published here soon.</p>';
    }

    const years = extractYears(items, function (item) {
      return String(item.year || item.tenure || '2026-27').trim();
    });
    const initialYear = years[0];

    const categories = items.map(function (item) {
      return (item.category || item.tag || '').trim();
    }).filter(function (cat, i, all) {
      return cat && all.indexOf(cat) === i;
    });

    const showYearBar = years.length > 1;
    const showCatBar = categories.length > 1;

    const yearButtons = showYearBar
      ? '<div class="team-years awareness-years" role="group" aria-label="Select awareness campaign year">'
        + years.map(function (year) {
          const active = year === initialYear;
          return '<button class="gallery-year-button awareness-year-button' + (active ? ' is-active' : '') + '" type="button" data-awareness-year="' + escapeHtml(year) + '" aria-pressed="' + active + '">' + escapeHtml(year) + '</button>';
        }).join('')
        + '</div>'
      : '';

    const categoryFilters = showCatBar
      ? '<div class="team-filters awareness-filters" role="group" aria-label="Filter awareness campaigns">'
        + '<button class="team-filter-button is-active" type="button" data-awareness-filter="all" aria-pressed="true">All</button>'
        + categories.map(function (cat) {
          return '<button class="team-filter-button" type="button" data-awareness-filter="' + escapeHtml(cat.toLowerCase()) + '" aria-pressed="false">' + escapeHtml(cat) + '</button>';
        }).join('')
        + '</div>'
      : '';

    const controlsBar = (showYearBar || showCatBar)
      ? '<div class="team-controls-bar awareness-controls-bar">' + yearButtons + categoryFilters + '</div>'
      : '';

    const cardsHtml = items.map(function (item, index) {
      const year = String(item.year || item.tenure || '2026-27').trim();
      const rawCat = (item.category || item.tag || 'Cyber Advisory').trim();
      const category = rawCat.replace(/\b\w+/g, function (w) {
        return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
      });
      const catFilter = rawCat.toLowerCase();
      const isTop = index < 2;
      const metaParts = [category];
      if (item.date) metaParts.push(item.date);

      const tipsList = Array.isArray(item.tips) && item.tips.length
        ? '<div class="awareness-tips"><p class="awareness-tips-title">Key Safety Notes</p><ul class="awareness-tips-list">'
          + item.tips.map(function (tip) {
            return '<li>' + escapeHtml(tip) + '</li>';
          }).join('')
          + '</ul></div>'
        : '';

      const photoHtml = item.image
        ? '<div class="awareness-image-wrapper">'
          + '<button class="awareness-image-btn" type="button" data-awareness-image="' + escapeHtml(item.image) + '" data-awareness-title="' + escapeHtml(item.title) + '" data-awareness-desc="' + escapeHtml(item.description || '') + '" aria-label="Enlarge ' + escapeHtml(item.title) + '">'
          + image(item.image, '+', item.title || item.alt, 'awareness-poster-img', isTop)
          + '<span class="awareness-image-overlay" aria-hidden="true"><span class="awareness-overlay-text">View Poster</span></span>'
          + '</button>'
          + '</div>'
        : '<div class="awareness-image-wrapper awareness-image-placeholder" aria-hidden="true"><svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg></div>';

      return '<article class="card awareness-card" data-awareness-year-target="' + escapeHtml(year) + '" data-awareness-cat="' + escapeHtml(catFilter) + '">'
        + photoHtml
        + '<div class="card-body awareness-card-body">'
        + '<p class="awareness-date">' + escapeHtml(metaParts.join(' — ')) + '</p>'
        + '<h2 class="awareness-card-title">' + escapeHtml(item.title) + '</h2>'
        + '<p class="awareness-card-desc">' + escapeHtml(item.description || '') + '</p>'
        + tipsList
        + '<div class="awareness-card-actions">'
        + (item.image
          ? '<button class="button button-ghost button-sm awareness-preview-btn" type="button" data-awareness-image="' + escapeHtml(item.image) + '" data-awareness-title="' + escapeHtml(item.title) + '" data-awareness-desc="' + escapeHtml(item.description || '') + '">Enlarge poster</button>'
            + '<a class="button button-primary button-sm" href="' + escapeHtml(item.image) + '" target="_blank" rel="noopener noreferrer">Open image</a>'
          : '')
        + '</div>'
        + '</div>'
        + '</article>';
    }).join('');

    const emptyNotice = '<div class="awareness-empty" hidden><p class="team-empty">No awareness campaigns found for this selection.</p></div>';

    const lightbox = '<div class="awareness-lightbox" hidden role="dialog" aria-modal="true" aria-labelledby="awareness-lightbox-title">'
      + '<button class="awareness-lightbox-close" type="button" aria-label="Close image">×</button>'
      + '<div class="awareness-lightbox-dialog">'
      + '<img alt="" class="awareness-lightbox-img">'
      + '<div class="awareness-lightbox-info">'
      + '<h3 id="awareness-lightbox-title" class="awareness-lightbox-title"></h3>'
      + '<p class="awareness-lightbox-caption"></p>'
      + '<a class="button button-primary button-sm awareness-lightbox-link" href="#" target="_blank" rel="noopener noreferrer">Open original</a>'
      + '</div>'
      + '</div>'
      + '</div>';

    return '<div class="awareness-browser">'
      + controlsBar
      + '<div class="card-grid awareness-grid' + (items.length === 1 ? ' is-single' : '') + '">' + cardsHtml + '</div>'
      + emptyNotice
      + lightbox
      + '</div>';
  }

  function setupAwareness() {
    const browser = document.querySelector('.awareness-browser');
    if (!browser) return;

    const yearButtons = browser.querySelectorAll('[data-awareness-year]');
    const filterButtons = browser.querySelectorAll('[data-awareness-filter]');
    const cards = browser.querySelectorAll('[data-awareness-year-target]');
    const emptyNotice = browser.querySelector('.awareness-empty');
    const lightbox = browser.querySelector('.awareness-lightbox');
    const lightboxImg = lightbox ? lightbox.querySelector('.awareness-lightbox-img') : null;
    const lightboxTitle = lightbox ? lightbox.querySelector('.awareness-lightbox-title') : null;
    const lightboxCaption = lightbox ? lightbox.querySelector('.awareness-lightbox-caption') : null;
    const lightboxLink = lightbox ? lightbox.querySelector('.awareness-lightbox-link') : null;

    let selectedYear = (yearButtons[0] && yearButtons[0].dataset.awarenessYear) || '2026-27';
    let selectedCat = 'all';

    function applyFilter() {
      let visibleCount = 0;
      cards.forEach(function (card) {
        const matchesYear = !card.dataset.awarenessYearTarget || card.dataset.awarenessYearTarget === selectedYear;
        const cardCat = card.dataset.awarenessCat || '';
        const matchesCat = selectedCat === 'all' || cardCat.indexOf(selectedCat) !== -1;
        const isVisible = matchesYear && matchesCat;
        card.hidden = !isVisible;
        if (isVisible) visibleCount++;
      });
      if (emptyNotice) emptyNotice.hidden = visibleCount > 0;
    }

    bindPillGroup(yearButtons, function (btn) { selectedYear = btn.dataset.awarenessYear; applyFilter(); });
    bindPillGroup(filterButtons, function (btn) { selectedCat = btn.dataset.awarenessFilter; applyFilter(); });
    applyFilter();

    const closeBtn = lightbox && lightbox.querySelector('.awareness-lightbox-close');
    browser.querySelectorAll('[data-awareness-image]').forEach(function (trigger) {
      trigger.addEventListener('click', function () {
        if (!lightbox || !lightboxImg) return;
        lastModalTrigger = trigger;
        lightboxImg.src = trigger.dataset.awarenessImage;
        lightboxImg.alt = trigger.dataset.awarenessTitle || '';
        if (lightboxTitle) lightboxTitle.textContent = trigger.dataset.awarenessTitle || '';
        if (lightboxCaption) lightboxCaption.textContent = trigger.dataset.awarenessDesc || '';
        if (lightboxLink) lightboxLink.href = trigger.dataset.awarenessImage;
        lightbox.hidden = false;
        document.body.classList.add('gallery-is-open');
        if (closeBtn) closeBtn.focus();
      });
    });

    if (closeBtn) closeBtn.addEventListener('click', closeActiveLightbox);
    if (lightbox) {
      trapFocus(lightbox);
      lightbox.addEventListener('click', function (e) {
        if (e.target === lightbox) closeActiveLightbox();
      });
    }
  }

  function flagshipsMarkup(items) {
    items = items || [];
    if (!items.length) {
      return '<p class="team-empty">Flagship programs will be announced soon.</p>';
    }

    const cardsHtml = items.map(function (item) {
      const pillars = (item.pillars || []).map(function (p) {
        return '<span class="flagship-pillar-tag">' + escapeHtml(p) + '</span>';
      }).join('');

      return '<article class="card flagship-card">'
        + '<div class="flagship-card-header">'
        + '<span class="flagship-cycle">' + escapeHtml(item.cycle || '2026-27 Edition') + '</span>'
        + (item.status ? '<span class="flagship-status-tag">' + escapeHtml(item.status) + '</span>' : '')
        + '</div>'
        + '<div class="card-body flagship-card-body">'
        + (item.format ? '<p class="flagship-format-tag">' + escapeHtml(item.format) + '</p>' : '')
        + '<h2 class="flagship-title">' + escapeHtml(item.title) + '</h2>'
        + '<p class="flagship-desc">' + escapeHtml(item.description) + '</p>'
        + (pillars ? '<div class="flagship-pillars">' + pillars + '</div>' : '')
        + '<div class="flagship-card-actions">'
        + '<a class="button button-primary button-sm" href="#/submission">Register interest</a>'
        + '<a class="button button-ghost button-sm" href="#/contact">Ask details</a>'
        + '</div>'
        + '</div>'
        + '</article>';
    }).join('');

    return '<div class="flagship-browser">'
      + '<div class="card-grid flagship-grid">' + cardsHtml + '</div>'
      + '</div>';
  }

  function ctfMarkup(challenges) {
    challenges = challenges || [];
    const totalPts = challenges.reduce(function (sum, c) { return sum + (c.points || 0); }, 0);

    const cardsHtml = challenges.map(function (c) {
      const catName = c.category === 'web' ? 'Web Security' :
                      c.category === 'crypto' ? 'Cryptography' :
                      c.category === 'network' ? 'Network Security' :
                      (c.category ? c.category.charAt(0).toUpperCase() + c.category.slice(1) : 'Security');
      const diffName = c.difficulty === 'beginner' ? 'Beginner' :
                       c.difficulty === 'intermediate' ? 'Intermediate' :
                       (c.difficulty ? c.difficulty.charAt(0).toUpperCase() + c.difficulty.slice(1) : 'Standard');

      const safeDesc = escapeHtml(c.description).replace(/&#039;([^&#]+)&#039;/g, '<code>$1</code>');

      const hintHtml = c.hint
        ? '<details class="ctf-hint-details">'
          + '<summary class="ctf-hint-summary">Need a hint?</summary>'
          + '<div class="ctf-hint-content"><p class="ctf-hint-text">' + escapeHtml(c.hint) + '</p></div>'
          + '</details>'
        : '';

      return '<article class="card ctf-card" data-ctf-id="' + escapeHtml(c.id) + '" data-ctf-pts="' + escapeHtml(c.points) + '">'
        + '<div class="ctf-card-header">'
        + '<div class="ctf-card-meta">'
        + '<span class="ctf-meta-cat">' + escapeHtml(catName) + '</span>'
        + '<span class="ctf-meta-diff">' + escapeHtml(diffName) + '</span>'
        + '</div>'
        + '<span class="ctf-points-tag">' + escapeHtml(c.points) + ' pts</span>'
        + '</div>'
        + '<div class="card-body ctf-card-body">'
        + '<h2 class="ctf-card-title">' + escapeHtml(c.title) + '</h2>'
        + '<p class="ctf-card-desc">' + safeDesc + '</p>'
        + hintHtml
        + '<form class="ctf-flag-form" data-ctf-form-id="' + escapeHtml(c.id) + '">'
        + '<div class="ctf-input-group">'
        + '<input type="text" class="ctf-flag-input" placeholder="SC{flag_token}" required aria-required="true" aria-label="Enter flag for ' + escapeHtml(c.title) + '">'
        + '<button type="submit" class="button button-primary button-sm ctf-submit-btn">Submit Flag</button>'
        + '</div>'
        + '<div class="ctf-feedback" aria-live="polite"></div>'
        + '</form>'
        + '</div>'
        + '</article>';
    }).join('');

    return '<div class="ctf-browser">'
      + '<div class="ctf-overview-panel">'
      + '<p class="ctf-overview-desc">Try these starter labs by inspecting page source, packets, or simple ciphers, then paste your flag below to check it.</p>'
      + '<div class="ctf-progress-inline">'
      + '<span class="ctf-stat-val" id="ctf-solved-val">0 / ' + challenges.length + ' solved</span>'
      + '<span class="ctf-stat-divider" aria-hidden="true"></span>'
      + '<span class="ctf-stat-val ctf-score-val" id="ctf-score-val">0 / ' + totalPts + ' pts</span>'
      + '</div>'
      + '</div>'
      + '<div class="card-grid ctf-grid' + (challenges.length === 1 ? ' is-single' : '') + '">' + cardsHtml + '</div>'
      + '</div>';
  }

  function setupCtf() {
    const browser = document.querySelector('.ctf-browser');
    if (!browser) return;

    const challenges = window.challengesData || [];
    const totalPts = challenges.reduce(function (sum, c) { return sum + (c.points || 0); }, 0);
    const cards = browser.querySelectorAll('[data-ctf-id]');
    const scoreVal = browser.querySelector('#ctf-score-val');
    const solvedVal = browser.querySelector('#ctf-solved-val');

    const storageKey = 'security-club-ctf-solved-v1';
    let solvedIds = [];
    try {
      const stored = sessionStorage.getItem(storageKey);
      if (stored) solvedIds = JSON.parse(stored);
    } catch (_) {}

    function updateHud() {
      let score = 0;
      challenges.forEach(function (c) {
        if (solvedIds.indexOf(c.id) !== -1) score += (c.points || 0);
      });
      if (scoreVal) scoreVal.textContent = score + ' / ' + totalPts + ' pts';
      if (solvedVal) solvedVal.textContent = solvedIds.length + ' / ' + challenges.length + ' solved';
    }

    function syncSolvedCard(card, challenge) {
      card.classList.add('is-solved');
      const input = card.querySelector('.ctf-flag-input');
      const btn = card.querySelector('.ctf-submit-btn');
      const feedback = card.querySelector('.ctf-feedback');
      if (input) {
        if (!input.value.trim()) input.value = 'Flag verified';
        input.disabled = true;
      }
      if (btn) {
        btn.disabled = true;
        btn.textContent = 'Solved';
      }
      if (feedback) {
        feedback.className = 'ctf-feedback is-success';
        feedback.innerHTML = '<strong>Verified:</strong> Flag correct. +' + challenge.points + ' pts';
      }
    }

    cards.forEach(function (card) {
      const cId = parseInt(card.dataset.ctfId, 10);
      const ch = challenges.find(function (c) { return c.id === cId; });
      if (ch && solvedIds.indexOf(cId) !== -1) syncSolvedCard(card, ch);
    });
    updateHud();

    async function checkEnteredFlag(val, challenge) {
      const clean = val.trim().toLowerCase();
      if (challenge.flagHash && window.crypto && window.crypto.subtle) {
        try {
          const enc = new TextEncoder().encode(clean);
          const buf = await window.crypto.subtle.digest('SHA-256', enc);
          const hash = Array.from(new Uint8Array(buf)).map(function (b) { return b.toString(16).padStart(2, '0'); }).join('');
          return hash === challenge.flagHash.toLowerCase();
        } catch (_) {}
      }
      return false;
    }

    browser.querySelectorAll('.ctf-flag-form').forEach(function (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        const formId = parseInt(form.dataset.ctfFormId, 10);
        const ch = challenges.find(function (c) { return c.id === formId; });
        if (!ch) return;

        const input = form.querySelector('.ctf-flag-input');
        const feedback = form.querySelector('.ctf-feedback');
        const entered = (input && input.value || '').trim();
        const card = browser.querySelector('[data-ctf-id="' + formId + '"]');

        checkEnteredFlag(entered, ch).then(function (isCorrect) {
          if (isCorrect) {
            if (solvedIds.indexOf(formId) === -1) {
              solvedIds.push(formId);
              try { sessionStorage.setItem(storageKey, JSON.stringify(solvedIds)); } catch (_) {}
            }
            if (card) syncSolvedCard(card, ch);
            updateHud();
          } else {
            if (feedback) {
              feedback.className = 'ctf-feedback is-error';
              feedback.innerHTML = '<strong>Incorrect flag:</strong> Please verify your solution and format (SC{...}).';
            }
          }
        });
      });
    });
  }

  function submissionFormMarkup() {
    return '<form class="contact-panel contact-form submission-form-panel" id="student-submission-form">'
      + '<div class="form-section-header">'
      + '<div class="form-step-meta">'
      + '<h2>Personal Details</h2>'
      + '<p>Your name and contact details.</p>'
      + '</div></div>'
      + '<div class="form-row-2">'
      + '<div class="form-field">'
      + '<label for="submission-name">Full Name <span class="req" aria-hidden="true">*</span></label>'
      + '<input id="submission-name" name="name" autocomplete="name" placeholder="e.g. Aarav Sharma" required aria-required="true">'
      + '</div>'
      + '<div class="form-field">'
      + '<label for="submission-email">Gmail Address <span class="req" aria-hidden="true">*</span></label>'
      + '<input id="submission-email" name="email" type="email" autocomplete="email" placeholder="aarav.sharma@gmail.com" required aria-required="true">'
      + '</div></div>'
      + '<div class="form-field">'
      + '<label for="submission-phone">WhatsApp / Phone Number <span class="req" aria-hidden="true">*</span></label>'
      + '<input id="submission-phone" name="phone" type="tel" autocomplete="tel" placeholder="+91 98201 23456" required aria-required="true">'
      + '</div>'
      + '<div class="form-section-header">'
      + '<div class="form-step-meta">'
      + '<h2>Academic Details</h2>'
      + '<p>Your current year and division at DBIT.</p>'
      + '</div></div>'
      + '<div class="submission-details">'
      + '<div class="form-field">'
      + '<label for="submission-year">Year of Study <span class="req" aria-hidden="true">*</span></label>'
      + '<div class="select-wrapper"><select id="submission-year" name="year" required aria-required="true">'
      + '<option value="">Choose your year</option>'
      + '<option value="FE">FE (First Year)</option>'
      + '<option value="SE">SE (Second Year)</option>'
      + '<option value="TE">TE (Third Year)</option>'
      + '<option value="BE">BE (Fourth Year)</option>'
      + '</select></div></div>'
      + '<div class="form-field">'
      + '<label for="submission-division">Division <span class="req" aria-hidden="true">*</span></label>'
      + '<div class="select-wrapper"><select id="submission-division" name="division" required aria-required="true">'
      + '<option value="">Choose your division</option>'
      + '<option value="A">Division A</option>'
      + '<option value="B">Division B</option>'
      + '<option value="C">Division C</option>'
      + '<option value="Other">Other / not listed</option>'
      + '</select></div></div></div>'
      + '<div class="form-section-header">'
      + '<div class="form-step-meta">'
      + '<h2>Your Interests</h2>'
      + '<p>Topics or workshops you want to explore.</p>'
      + '</div></div>'
      + '<div class="form-field">'
      + '<label for="submission-reason">Reason to Join the Club <span class="req" aria-hidden="true">*</span></label>'
      + '<textarea id="submission-reason" name="reason" rows="4" placeholder="I want to learn web security, try beginner CTFs, and build practical skills." required aria-required="true"></textarea>'
      + '</div>'
      + '<div class="form-field">'
      + '<label for="submission-query">Question (optional)</label>'
      + '<textarea id="submission-query" name="query" rows="2" placeholder="e.g. Session timings or prerequisites."></textarea>'
      + '</div>'
      + '<p class="form-help">Nothing is stored on this page. Choosing a button below opens a pre-filled draft in Gmail or WhatsApp so you can check and send it yourself.</p>'
      + '<div class="submission-actions">'
      + '<button class="button button-primary" type="submit" name="destination" value="gmail">Open in Gmail</button>'
      + '<button class="button button-ghost" type="submit" name="destination" value="whatsapp">Open in WhatsApp</button>'
      + '</div></form>';
  }

  function contactMarkup() {
    return '<div class="contact-layout"><div class="contact-panel"><p class="eyebrow">Contact Details</p>'
      + '<span class="contact-email">securityclubdbit@gmail.com</span>'
      + '<p>WhatsApp / Phone: <a class="inline-contact-link" href="https://wa.me/918369448072" target="_blank" rel="noopener noreferrer">+91 83694 48072</a></p>'
      + '<p>Location: Don Bosco Institute of Technology, Kurla, Mumbai</p>'
      + '<p>Write to us with questions about workshops, sessions, or campus collaborations.</p>'
      + '<div class="home-actions">'
      + '<a class="button button-primary" href="https://mail.google.com/mail/?view=cm&amp;fs=1&amp;to=securityclubdbit%40gmail.com" target="_blank" rel="noopener noreferrer">Write on Gmail</a>'
      + '<a class="button button-ghost" href="https://wa.me/918369448072" target="_blank" rel="noopener noreferrer">Message on WhatsApp</a>'
      + '</div></div>'
      + '<form class="contact-panel contact-form" id="contact-form">'
      + '<div class="form-section-header">'
      + '<div class="form-step-meta">'
      + '<h2>Send a Message</h2>'
      + '<p>Questions, session ideas, or collaboration enquiries.</p>'
      + '</div></div>'
      + '<div class="form-field">'
      + '<label for="contact-name">Your Name <span class="req" aria-hidden="true">*</span></label>'
      + '<input id="contact-name" name="name" placeholder="e.g. Rohan Desai" required aria-required="true">'
      + '</div>'
      + '<div class="form-field">'
      + '<label for="contact-email">Email Address <span class="req" aria-hidden="true">*</span></label>'
      + '<input id="contact-email" name="email" type="email" placeholder="rohan.desai@gmail.com" required aria-required="true">'
      + '</div>'
      + '<div class="form-field">'
      + '<label for="contact-message">Message <span class="req" aria-hidden="true">*</span></label>'
      + '<textarea id="contact-message" name="message" rows="5" placeholder="Write your message or question here..." required aria-required="true"></textarea>'
      + '</div>'
      + '<p class="form-help">Submitting opens a Gmail draft in a new tab so you can review and send your message directly.</p>'
      + '<button class="button button-primary" type="submit">Open Gmail draft</button>'
      + '</form></div>';
  }

  function galleryMarkup(items) {
    const years = extractYears(items, function (item) { return item.folder.split('/')[0]; });
    const yearButtons = years.map(function (year) {
      return '<button class="gallery-year-button" type="button" data-gallery-year="' + escapeHtml(year) + '" aria-pressed="false">' + escapeHtml(year) + '</button>';
    }).join('');
    const folderGroups = years.map(function (year) {
      const folders = items.map(function (item) { return item.folder; }).filter(function (folder, index, all) {
        return folder.split('/')[0] === year && all.indexOf(folder) === index;
      }).sort();
      return '<div class="gallery-folder-group" data-gallery-year-group="' + escapeHtml(year) + '" hidden>' + folders.map(function (folder) {
        const item = items.find(function (entry) { return entry.folder === folder && entry.folderLabel; });
        const label = (item && item.folderLabel) || folder.split('/').slice(1).join(' / ');
        return '<button class="gallery-folder-button" type="button" data-gallery-folder="' + escapeHtml(folder) + '" aria-pressed="false">' + escapeHtml(label) + '</button>';
      }).join('') + '</div>';
    }).join('');
    const photos = items.map(function (item) {
      return '<figure class="gallery-item" data-gallery-item data-gallery-folder="' + escapeHtml(item.folder) + '"><button class="gallery-image-button" type="button" data-gallery-image="' + escapeHtml(item.image) + '" data-gallery-alt="' + escapeHtml(item.alt) + '" aria-label="Enlarge photo: ' + escapeHtml(item.alt) + '">' + image(item.image, '+', item.alt, '') + '</button></figure>';
    }).join('');
    return '<div class="gallery-browser"><div class="gallery-level"><button class="gallery-all-button is-active" type="button" data-gallery-all aria-pressed="true">All photos</button><div class="gallery-years" role="group" aria-label="Gallery years">' + yearButtons + '</div></div><div class="gallery-folders" hidden role="group" aria-label="Gallery folders">' + folderGroups + '</div><div class="gallery-grid">' + photos + '</div><div class="gallery-lightbox" hidden role="dialog" aria-modal="true" aria-label="Expanded gallery image"><button class="gallery-lightbox-close" type="button" aria-label="Close image">×</button><img alt=""></div></div>';
  }

  function setupGallery() {
    const browser = document.querySelector('.gallery-browser');
    if (!browser) return;
    const folderButtons = browser.querySelectorAll('[data-gallery-folder]');
    const yearButtons = browser.querySelectorAll('[data-gallery-year]');
    const allButton = browser.querySelector('[data-gallery-all]');
    const foldersWrap = browser.querySelector('.gallery-folders');
    const folderGroups = browser.querySelectorAll('[data-gallery-year-group]');
    function filterPhotos(folder, year) {
      browser.querySelectorAll('[data-gallery-item]').forEach(function (item) {
        item.hidden = folder ? item.dataset.galleryFolder !== folder : (year ? item.dataset.galleryFolder.split('/')[0] !== year : false);
      });
    }
    function setActive(buttons, active) {
      buttons.forEach(function (item) {
        const isActive = item === active;
        item.classList.toggle('is-active', isActive);
        item.setAttribute('aria-pressed', String(isActive));
      });
    }
    allButton.addEventListener('click', function () {
      setActive(yearButtons, null);
      setActive(folderButtons, null);
      allButton.classList.add('is-active');
      allButton.setAttribute('aria-pressed', 'true');
      if (foldersWrap) foldersWrap.hidden = true;
      folderGroups.forEach(function (group) { group.hidden = true; });
      filterPhotos('', '');
    });
    yearButtons.forEach(function (button) {
      button.addEventListener('click', function () {
        const year = button.dataset.galleryYear;
        setActive(yearButtons, button);
        setActive(folderButtons, null);
        allButton.classList.remove('is-active');
        allButton.setAttribute('aria-pressed', 'false');
        if (foldersWrap) foldersWrap.hidden = false;
        folderGroups.forEach(function (group) { group.hidden = group.dataset.galleryYearGroup !== year; });
        filterPhotos('', year);
      });
    });
    folderButtons.forEach(function (button) {
      button.addEventListener('click', function () {
        setActive(yearButtons, null);
        setActive(folderButtons, button);
        allButton.classList.remove('is-active');
        allButton.setAttribute('aria-pressed', 'false');
        if (foldersWrap) foldersWrap.hidden = true;
        folderGroups.forEach(function (group) { group.hidden = true; });
        filterPhotos(button.dataset.galleryFolder, '');
      });
    });
    const lightbox = browser.querySelector('.gallery-lightbox');
    const lightboxImage = lightbox.querySelector('img');
    const galleryCloseBtn = lightbox.querySelector('.gallery-lightbox-close');
    trapFocus(lightbox);
    browser.querySelectorAll('[data-gallery-image]').forEach(function (button) {
      button.addEventListener('click', function () {
        lastModalTrigger = button;
        lightboxImage.src = button.dataset.galleryImage;
        lightboxImage.alt = button.dataset.galleryAlt || 'Gallery photo';
        lightbox.setAttribute('aria-label', lightboxImage.alt);
        lightbox.hidden = false;
        document.body.classList.add('gallery-is-open');
        if (galleryCloseBtn) galleryCloseBtn.focus();
      });
    });
    if (galleryCloseBtn) galleryCloseBtn.addEventListener('click', closeActiveLightbox);
    lightbox.addEventListener('click', function (event) {
      if (event.target === lightbox) closeActiveLightbox();
    });
  }

  function showFormFeedback(formElement, url, serviceName) {
    const previous = formElement.querySelector('.form-feedback');
    if (previous) previous.remove();
    const feedback = document.createElement('div');
    feedback.className = 'form-feedback is-success';
    feedback.setAttribute('role', 'status');
    feedback.innerHTML = '<strong>Draft ready.</strong> Opening ' + escapeHtml(serviceName) + '… If your browser blocked popups, <a href="' + escapeHtml(url) + '" target="_blank" rel="noopener noreferrer">open manually</a>.';
    formElement.append(feedback);
  }

  function render(key) {
    if (!Object.prototype.hasOwnProperty.call(pages, key)) key = 'notFound';
    let content;
    if (key === 'home') {
      const homePage = pages.home;
      content = {
        heroHtml: '<section class="home-hero-grid"><div class="home-hero-copy"><p class="eyebrow">' + escapeHtml(homePage.eyebrow) + '</p><h1>' + escapeHtml(homePage.title) + '</h1><p class="hero-lede">A student community at DBIT exploring cybersecurity through workshops, practice labs, and campus CTFs.</p><div class="home-actions"><a class="button button-primary" href="#/events">Explore events</a><a class="button button-ghost" href="#/about">About the club</a></div></div><div class="home-hero-visual"></div></section>',
        body: '<section class="intro"><p class="eyebrow">Getting Started</p><h2>Start with curiosity, not prior experience.</h2><p>Most members join with zero prior security background. Come to a workshop, ask questions, break things safely in a lab, and learn alongside peers from any branch.</p></section><section class="home-focus-list" aria-label="Club activities"><div class="home-focus-item"><strong>Workshops &amp; Labs</strong><p>Hands-on sessions covering Linux basics, web vulnerabilities, and network fundamentals.</p></div><div class="home-focus-item"><strong>Campus CTFs</strong><p>Beginner-friendly challenges where you learn by inspecting code, traffic, and puzzles.</p></div><div class="home-focus-item"><strong>Open to Everyone</strong><p>Students from all branches and semesters are welcome, with no prerequisites.</p></div></section>'
      };
    } else if (key === 'events') {
      content = { lede: 'Workshops, guest talks, bootcamps, and club sessions held across academic years.', body: eventsMarkup(window.eventsData || []) };
    } else if (key === 'team') {
      content = { lede: 'The faculty mentors, alumni advisors, and student coordinators behind the club.', body: teamSections(window.teamData || []) };
    } else if (key === 'gallery') {
      content = { lede: 'Moments from workshops, bootcamps, and club sessions. Click any photo to enlarge.', body: galleryMarkup(window.galleryData || []) };
    } else if (key === 'about') {
      content = { lede: 'A student-led community at Don Bosco Institute of Technology dedicated to practical cybersecurity, ethical hacking, and defense.', body: aboutMarkup() };
    } else if (key === 'awareness') {
      content = {
        lede: 'Comics, posters, and quick safety notes to help students spot phishing and protect their accounts.',
        body: awarenessMarkup(window.awarenessData || [])
      };
    } else if (key === 'flagships') {
      content = {
        lede: 'Annual student programs focused on hands-on security practice and team problem-solving.',
        body: flagshipsMarkup(window.flagshipsData || [])
      };
    } else if (key === 'ctf') {
      content = {
        lede: 'Practice exercises for DBIT students. Inspect source, check headers, and decode starter challenges.',
        body: ctfMarkup(window.challengesData || [])
      };
    } else if (key === 'membership') {
      content = { lede: 'Open to all DBIT students regardless of branch or year.', body: '<div class="split-content"><article class="info-panel"><p class="eyebrow">Start Here</p><h2>Come to a session.</h2><p>Drop into any open workshop or session and introduce yourself. Prior experience in security or programming is never required.</p><a class="button button-primary" href="#/submission">Register your interest</a></article><article class="info-panel"><p class="eyebrow">What We Cover</p><ul class="clean-list"><li>Security fundamentals &amp; Linux basics</li><li>CTFs and guided practice labs</li><li>Web &amp; application security</li><li>Campus awareness campaigns</li></ul></article></div>' };
    } else if (key === 'submission') {
      content = {
        lede: 'Share a few details to join the club. Pick Gmail or WhatsApp below to send your info to our coordinators.',
        body: submissionFormMarkup()
      };
    } else if (key === 'contact') {
      content = {
        lede: 'Questions about workshops, events, or collaborations? Reach out directly or send a message below.',
        body: contactMarkup()
      };
    } else if (key === 'privacy') {
      content = {
        lede: 'How this static site handles your information and the conduct we expect in club labs.',
        body: '<div class="split-content"><article class="info-panel"><p class="eyebrow">Your Privacy</p><h2>No tracking or accounts.</h2><p>This website runs completely as static files with no login system, analytics scripts, or database storage. Anything you type into a form stays in your browser until you click send, which passes the draft straight to your own Gmail or WhatsApp app.</p></article><article class="info-panel"><p class="eyebrow">Club Ethics</p><h2>Practice responsibly.</h2><p>Club sessions, labs, and CTF puzzles are meant purely for defensive learning and authorized testing inside sandbox environments. Members agree to respect system boundaries and follow institute rules.</p></article></div>'
      };
    } else {
      content = {
        lede: 'The requested page was not found.',
        body: '<div class="split-content"><article class="info-panel"><p class="eyebrow">Error 404</p><h2>Page Not Found</h2><p>The link you followed may be broken or the page may have been moved. Return to the home page or contact the team.</p><div class="home-actions inline-actions"><a class="button button-primary" href="#/">Return to home</a><a class="button button-ghost" href="#/contact">Contact the club</a></div></article></div>'
      };
    }
    app.innerHTML = shell(key, content);
    if (key === 'home') mountSecurityLogo(app.querySelector('.home-hero-visual'));
    if (key === 'gallery') setupGallery();
    if (key === 'events') setupEvents(window.eventsData || []);
    if (key === 'team') setupTeam();
    if (key === 'awareness') setupAwareness();
    if (key === 'ctf') setupCtf();
    document.title = pages[key].label + ' | Security Club DBIT';
    if (metaDesc && pages[key].description) metaDesc.setAttribute('content', pages[key].description);
    navLinks.forEach(function (link) {
      const isCurrent = link.dataset.page === key;
      link.classList.toggle('active', isCurrent);
      if (isCurrent) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    const contactForm = app.querySelector('#contact-form');
    if (contactForm) contactForm.addEventListener('submit', function (event) {
      event.preventDefault();
      const form = new FormData(contactForm);
      const subject = 'Security Club DBIT enquiry from ' + form.get('name');
      const body = String(form.get('message')) + '\n\nFrom: ' + form.get('name') + '\nEmail: ' + form.get('email');
      const url = gmailComposeUrl(subject, body);
      window.open(url, '_blank', 'noopener,noreferrer');
      showFormFeedback(contactForm, url, 'Gmail');
    });
    const submissionForm = app.querySelector('#student-submission-form');
    if (submissionForm) submissionForm.addEventListener('submit', function (event) {
      event.preventDefault();
      const form = new FormData(submissionForm);
      const lines = [
        'Student club submission',
        'Name: ' + form.get('name'),
        'Gmail: ' + form.get('email'),
        'Phone: ' + form.get('phone'),
        'Reason to join: ' + form.get('reason'),
        'Year of study: ' + form.get('year'),
        'Division: ' + form.get('division')
      ];
      if (form.get('query')) lines.push('Query: ' + form.get('query'));
      const message = lines.join('\n');
      const destination = event.submitter && event.submitter.value;
      const targetUrl = destination === 'whatsapp'
        ? 'https://wa.me/918369448072?text=' + encodeURIComponent(message)
        : gmailComposeUrl('Student submission to Security Club DBIT', message);
      window.open(targetUrl, '_blank', 'noopener,noreferrer');
      showFormFeedback(submissionForm, targetUrl, destination === 'whatsapp' ? 'WhatsApp' : 'Gmail');
    });
    app.querySelectorAll('img').forEach(function (img) {
      if (img.complete) img.classList.add('is-loaded');
    });
    app.focus({ preventScroll: true });
  }

  function setupMatrix() {
    if (!matrixCanvas) return;
    const isMobileQuery = window.matchMedia('(max-width: 768px)');
    const context = matrixCanvas.getContext('2d');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const toggleButton = document.querySelector('#matrix-toggle');
    if (!context) return;
    const characters = '0101010123456789ABCDEF$#*+-<>/';
    const fontSize = 14;
    let width = 0;
    let height = 0;
    let drops = [];
    let animationFrame = 0;
    let animationTimer = 0;
    let isStreamActive = !reducedMotion.matches;
    let isScrolling = false;
    let scrollResumeTimer = 0;

    function isMobile() {
      return isMobileQuery.matches || window.innerWidth <= 768;
    }

    function resize() {
      if (isMobile()) {
        pause();
        matrixCanvas.width = 0;
        matrixCanvas.height = 0;
        matrixCanvas.style.display = 'none';
        return;
      }
      matrixCanvas.style.display = 'block';
      const newWidth = window.innerWidth;
      const newHeight = window.innerHeight;
      if (newWidth === width && Math.abs(newHeight - height) < 120) return;
      // Lock pixel ratio to max 1.25 for crisp performance
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.25);
      width = newWidth;
      height = newHeight;
      matrixCanvas.width = Math.round(width * pixelRatio);
      matrixCanvas.height = Math.round(height * pixelRatio);
      matrixCanvas.style.width = '100%';
      matrixCanvas.style.height = '100%';
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      drops = new Array(Math.floor(width / fontSize)).fill(1);
    }

    function draw() {
      animationFrame = 0;
      if (isMobile() || document.hidden || !isStreamActive || isScrolling) return;
      context.fillStyle = 'rgba(11, 15, 18, 0.16)';
      context.fillRect(0, 0, width, height);
      context.font = fontSize + "px 'JetBrains Mono', monospace";
      drops.forEach(function (drop, index) {
        const char = characters.charAt(Math.floor(Math.random() * characters.length));
        const x = index * fontSize;
        const y = drop * fontSize;

        // Lead character glows in luminous mint-white
        context.fillStyle = '#E8FAF4';
        context.fillText(char, x, y);

        // Previous character in refined emerald matrix green
        if (drop > 1) {
          const prevChar = characters.charAt(Math.floor(Math.random() * characters.length));
          context.fillStyle = '#00C982';
          context.fillText(prevChar, x, (drop - 1) * fontSize);
        }

        if (y > height && Math.random() > 0.985) drops[index] = 0;
        drops[index] += 1;
      });
      animationTimer = window.setTimeout(function () {
        animationTimer = 0;
        animationFrame = window.requestAnimationFrame(draw);
      }, 80);
    }

    function pause() {
      if (animationTimer) window.clearTimeout(animationTimer);
      if (animationFrame) window.cancelAnimationFrame(animationFrame);
      animationTimer = 0;
      animationFrame = 0;
    }

    function resume() {
      if (!isMobile() && !document.hidden && isStreamActive && !reducedMotion.matches && !isScrolling && !animationFrame && !animationTimer) {
        animationFrame = window.requestAnimationFrame(draw);
      }
    }

    if (toggleButton) {
      toggleButton.setAttribute('aria-pressed', String(isStreamActive));
      toggleButton.classList.toggle('is-paused', !isStreamActive);
      const textSpan = toggleButton.querySelector('.hud-toggle-text');
      if (textSpan) textSpan.textContent = isStreamActive ? 'STREAM: ON' : 'STREAM: OFF';

      toggleButton.addEventListener('click', function () {
        isStreamActive = !isStreamActive;
        toggleButton.setAttribute('aria-pressed', String(isStreamActive));
        toggleButton.classList.toggle('is-paused', !isStreamActive);
        if (textSpan) textSpan.textContent = isStreamActive ? 'STREAM: ON' : 'STREAM: OFF';
        if (isStreamActive) {
          resume();
        } else {
          pause();
          context.clearRect(0, 0, width, height);
        }
      });
    }

    resize();
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('scroll', function () {
      if (isMobile() || !isStreamActive || document.hidden) return;
      if (!isScrolling) {
        isScrolling = true;
        pause();
      }
      if (scrollResumeTimer) window.clearTimeout(scrollResumeTimer);
      scrollResumeTimer = window.setTimeout(function () {
        isScrolling = false;
        resume();
      }, 100);
    }, { passive: true });

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) pause(); else resume();
    });
    if (typeof reducedMotion.addEventListener === 'function') {
      reducedMotion.addEventListener('change', function (event) {
        if (event.matches) {
          pause();
        } else if (isStreamActive) {
          resume();
        }
      });
    }
    resume();
  }

  function closeNav() {
    navigation.classList.remove('open');
    menuButton.setAttribute('aria-expanded', 'false');
  }

  menuButton.addEventListener('click', function (event) {
    event.stopPropagation();
    const open = navigation.classList.toggle('open');
    menuButton.setAttribute('aria-expanded', String(open));
  });

  navigation.addEventListener('click', function (event) {
    if (event.target.matches('a')) closeNav();
  });

  document.addEventListener('click', function (event) {
    if (navigation.classList.contains('open') && !navigation.contains(event.target) && !menuButton.contains(event.target)) {
      closeNav();
    }
  });

  document.addEventListener('keydown', function (event) {
    if (event.key !== 'Escape') return;
    const modal = document.querySelector('.event-detail-overlay');
    if (modal) {
      const closeBtn = modal.querySelector('.event-detail-close');
      if (closeBtn) closeBtn.click();
      else {
        modal.remove();
        document.body.classList.remove('event-is-open');
      }
      return;
    }
    if (document.body.classList.contains('gallery-is-open')) {
      closeActiveLightbox();
      return;
    }
    if (navigation.classList.contains('open')) {
      closeNav();
    }
  });

  window.addEventListener('resize', function () {
    if (window.innerWidth > 1200 && navigation.classList.contains('open')) {
      closeNav();
    }
  }, { passive: true });

  function setupSiteLoader() {
    const loader = document.querySelector('#site-loader');
    if (!loader) return;

    let isDone = false;
    function finish() {
      if (isDone) return;
      isDone = true;
      loader.classList.add('is-loaded');
      const heroVisual = app.querySelector('.home-hero-visual');
      if (heroVisual && (!location.hash || location.hash.replace(/^#\/?/, '') === 'home')) {
        window.securityClubLogoMotionPlayed = false;
        mountSecurityLogo(heroVisual);
      }
      setTimeout(function () {
        if (loader.parentNode) loader.remove();
      }, 300);
    }

    // Dismiss as soon as DOM is ready; on slow networks/offline never wait for hung assets
    if (document.readyState === 'complete' || document.readyState === 'interactive') {
      setTimeout(finish, 180);
    } else {
      document.addEventListener('DOMContentLoaded', function () {
        setTimeout(finish, 180);
      }, { once: true });
    }

    // Strict failsafe ceiling (450ms) so slow connections / offline never freeze
    setTimeout(finish, 450);
  }

  function route() {
    const existingModal = document.querySelector('.event-detail-overlay');
    if (existingModal) {
      existingModal.remove();
      document.body.classList.remove('event-is-open');
    }
    if (document.body.classList.contains('gallery-is-open')) {
      lastModalTrigger = null;
      closeActiveLightbox();
    }
    const raw = String(location.hash || '').replace(/^#\/?/, '').trim();
    const cleanKey = (raw.split('?')[0].split('/')[0] || 'home').toLowerCase();
    const validKey = Object.prototype.hasOwnProperty.call(pages, cleanKey) ? cleanKey : 'notFound';
    render(validKey);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  window.addEventListener('hashchange', route);
  document.querySelector('#current-year').textContent = new Date().getFullYear();
  setupSiteLoader();
  setupMatrix();
  route();

  if ('serviceWorker' in navigator && window.location.protocol !== 'file:') {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('./sw.js').catch(function () {});
    });
  }
}());
