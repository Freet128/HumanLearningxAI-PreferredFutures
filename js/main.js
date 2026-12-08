/* Preferred Learning Future — interactions for the home page */
(function () {
  'use strict';

  // ---------- Mobile menu ----------
  const menuBtn = document.querySelector('.menu-btn');
  const nav = document.getElementById('nav');
  if (menuBtn && nav) {
    menuBtn.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(open));
    });
    nav.addEventListener('click', (e) => {
      if (e.target.tagName === 'A') { nav.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); }
    });
  }

  // ---------- Reveal on scroll ----------
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.08 });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('in'));
  }

  // ---------- Active nav link ----------
  const links = [...document.querySelectorAll('.nav a[href^="#"]')];
  const sections = links.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  if (sections.length && 'IntersectionObserver' in window) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          links.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id));
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach((s) => spy.observe(s));
  }

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const list = (items) => '<ul>' + items.map((i) => '<li>' + i + '</li>').join('') + '</ul>';

  // ---------- AI capabilities explorer ----------
  const CAPS = [
    {
      key: 'ml', label: 'Machine learning · clause prediction',
      opp: ['Learn from past negotiations which clause changes opposing parties are most likely to accept.', 'Suggest wording that protects the company <em>and</em> gets signed faster.'],
      risk: ['Small companies have small datasets, so predictions may be noisy.', 'The model reflects past bargaining power, not what is legally best.'],
      learn: ['How to read a prediction\'s confidence level.', 'When a suggested change trades away protection the company needs.'],
    },
    {
      key: 'lvm', label: 'Vision models (LVM)',
      opp: ['Read scanned legacy leases, site plans, surveys and handwritten amendments.', 'Compare inspection photos against lease condition clauses in move-out disputes.'],
      risk: ['Misreading old scans or redlines.', 'Images can carry privacy and data concerns.'],
      learn: ['Spot-checking extracted text against the original document.', 'Which document types the model reliably reads.'],
    },
    {
      key: 'lqm', label: 'Quantitative models (LQM)',
      opp: ['Put a dollar value on exposure: CAM reconciliations, damages scenarios, what an early-termination clause is worth.', 'Show management the cost of a risk, not just a description of it.'],
      risk: ['Precise-looking numbers built on weak assumptions.', 'Financial models fall outside a lawyer\'s usual expertise.'],
      learn: ['Enough quantitative literacy to question the model\'s inputs.', 'Turning risk into numbers that justify the cost center.'],
    },
    {
      key: 'lam', label: 'Action models & agents (LAM)',
      opp: ['Route contracts for e-signature, track obligations and renewal dates, and send required notices.', 'Monitor new rulings and alert Curtis to ones that affect active contracts.'],
      risk: ['An agent sends the wrong notice or misses a deadline. Who is liable?', 'Actions taken without anyone reviewing them first.'],
      learn: ['Designing human checkpoints into automated workflows.', 'Drafting agent-related terms (liability, audit logs) into vendor contracts.'],
    },
    {
      key: 'mm', label: 'Multimodal AI',
      opp: ['Transcribe negotiation calls and pull out what was actually agreed.', 'Combine email, call, document and image evidence into one record of the deal.'],
      risk: ['Recording consent and wiretap laws.', 'Transcripts become discoverable records.'],
      learn: ['Consent and retention rules for recorded meetings.', 'Setting company policy for what gets recorded.'],
    },
    {
      key: 'robo', label: 'Robotics & drones',
      opp: ['Autonomous building inspections, security and cleaning robots lower operating costs for properties.', 'Better evidence of property condition.'],
      risk: ['New liability: injuries from robots, drone privacy, data captured on tenants.', 'Insurance and indemnity terms that don\'t yet cover these risks.'],
      learn: ['Liability, privacy and indemnity terms for robotics vendor contracts.', 'Applicable drone and privacy regulations.'],
    },
  ];
  const picker = document.getElementById('cap-picker');
  const detail = document.getElementById('cap-detail');
  function showCap(key) {
    const c = CAPS.find((x) => x.key === key);
    picker.querySelectorAll('button').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.key === key)));
    detail.innerHTML =
      '<div class="card opp fade-in"><h4>Opportunities</h4>' + list(c.opp) + '</div>' +
      '<div class="card risk fade-in"><h4>Risks</h4>' + list(c.risk) + '</div>' +
      '<div class="card learn fade-in"><h4>What Curtis must learn</h4>' + list(c.learn) + '</div>';
  }
  if (picker && detail) {
    picker.innerHTML = CAPS.map((c) => '<button role="tab" data-key="' + c.key + '">' + esc(c.label) + '</button>').join('');
    picker.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) showCap(b.dataset.key); });
    showCap(CAPS[0].key);
  }

  // ---------- Preferred future timeline ----------
  const YEARS = [
    {
      year: '2026', title: 'Today: ad hoc and anxious',
      role: 'Curtis is the bottleneck. They review every contract line by line, and their AI use is informal and unverified.',
      learning: ['CLE and webinars, as they have always done.', 'Trying general chatbots, not knowing where they fail.', 'Hearing about AI risks secondhand.'],
      business: ['Employees use AI without telling legal.', 'Deals wait on legal review.', 'Outside counsel is the default for anything unfamiliar.'],
      day: [
        ['8:30', 'Twenty contracts in the queue. Curtis starts at the oldest.'],
        ['11:00', 'Finds a sales team member pasted deal terms into a public chatbot. No policy covers it.'],
        ['14:00', 'Sends a zoning question to outside counsel with little context. The bill will be long.'],
        ['18:30', 'Still reviewing. The business asks why it takes so long.'],
      ],
    },
    {
      year: '2029', title: 'Year 3: the frontier log',
      role: 'Curtis tracks AI capabilities the way they track case law, and is training the company to use AI safely.',
      learning: ['Keeps a “frontier log” of where legal AI tools succeed and fail, reviewed each quarter.', 'Uses an AI tutor to get oriented in neighboring areas of law before calling outside counsel.', 'Pairs a junior counsel with AI in a structured apprenticeship: AI drafts, the junior critiques, Curtis reviews the critique.'],
      business: ['A company AI policy, written by Curtis, covers prompt hygiene, discovery and confidential data.', 'Reasoning models give a first-pass holistic review of each deal package.', 'Outside counsel receives framed scenarios, not open questions.'],
      day: [
        ['8:30', 'Overnight, the reasoning model reviewed three deal packages and flagged two conflicts across documents. Curtis audits the reasoning traces.'],
        ['10:00', 'A twenty-minute AI-tutored session on a new state privacy ruling that affects tenant data.'],
        ['13:00', 'Runs a short training for sales on what not to put in prompts. Uses the Krafton case as the example.'],
        ['15:30', 'Reviews the junior counsel\'s critique of an AI-drafted SNDA, and coaches on what the AI missed.'],
        ['17:00', 'Done. The contract queue is under five.'],
      ],
    },
    {
      year: '2031', title: 'Year 5: legal as accelerator',
      role: 'Curtis is a strategic advisor. Legal is seen as enabling deals rather than as a cost center, and the junior pipeline is intact.',
      learning: ['Learning is continuous: an AI agent turns new rulings into practice scenarios built from Curtis\'s own contracts.', 'Curtis teaches the frontier internally and mentors the next Curtis.', 'Spends learning time on judgment, negotiation and business strategy, the work AI doesn\'t do.'],
      business: ['Clause-prediction models suggest terms that are both protective and likely to be accepted.', 'Agents track obligations and renewals, with human checkpoints.', 'Outside-counsel hours are down, and the savings fund AI tools and a junior counsel position.'],
      day: [
        ['8:30', 'A dashboard shows obligations, renewal deadlines and agent actions waiting for approval. Curtis approves four and holds one.'],
        ['10:00', 'Sits in on a deal negotiation. Quantitative models show the dollar exposure of each fallback position live.'],
        ['13:00', 'Briefs the CEO on a risk that can\'t be negotiated away, in numbers, with options.'],
        ['15:00', 'Reviews the quarterly frontier log with the junior counsel. Two tools have improved, and one has gotten worse.'],
        ['16:30', 'Time to think: what does the business need from legal next year?'],
      ],
    },
  ];
  const range = document.getElementById('year');
  const badge = document.getElementById('year-badge');
  const fpanel = document.getElementById('future-panel');
  function showYear(i) {
    const y = YEARS[i];
    badge.textContent = y.year;
    fpanel.innerHTML =
      '<div class="fade-in">' +
      '<h3>' + esc(y.title) + '</h3><p class="muted" style="max-width:48em">' + esc(y.role) + '</p>' +
      '<div class="grid-2"><div class="card"><span class="eyebrow">How Curtis learns</span>' + list(y.learning) + '</div>' +
      '<div class="card"><span class="eyebrow">What the business sees</span>' + list(y.business) + '</div></div>' +
      '<div class="day card"><span class="eyebrow">A day in the life · ' + y.year + '</span><ol>' +
      y.day.map((d) => '<li><time>' + d[0] + '</time><p>' + d[1] + '</p></li>').join('') +
      '</ol></div></div>';
  }
  if (range) {
    range.addEventListener('input', () => showYear(Number(range.value)));
    showYear(0);
  }

  // ---------- Stakes fork ----------
  const PATHS = {
    learn: {
      good: true, title: 'Curtis learns & adapts', score: 85,
      items: [
        'An <strong>AI tutor</strong> gives a broader view of issues across neighboring areas of law.',
        'An <strong>AI tutor-agent</strong> builds scenarios Curtis can hand to outside counsel, saving time and fees.',
        '<strong>AI-assisted analysis</strong> speeds contract review, so Curtis spends time <em>fixing</em> problems instead of just <em>finding</em> them.',
        'Curtis becomes the person who teaches the company to use AI safely.',
      ],
      other: { title: 'Long-term (beyond 2031)', items: ['A career as a strategic advisor, not a document reviewer.', 'A junior counsel trained and ready to succeed Curtis.', 'Legal seen as an accelerator, not a cost center.'] },
    },
    stall: {
      good: false, title: 'Curtis doesn\'t adapt', score: 20,
      items: [
        'Human-only legal work falls visibly behind AI-assisted work in speed and quality.',
        'The business works around legal, so more risk goes unreviewed.',
        'Outside-counsel costs stay high, and the cost-center label sticks.',
        'Curtis risks being <strong>replaced</strong> by lawyers who use AI, or by AI-tier legal services.',
      ],
      other: { title: 'Long-term (beyond 2031)', items: ['A career that loses relevance.', 'No pipeline of junior lawyers.', 'The company is exposed to AI-era legal risks no one is watching.'] },
    },
    half: {
      good: false, title: 'Learns the tools, not the frontier', score: 45,
      items: [
        'Curtis uses AI, but doesn\'t track how its capabilities change the way they track case law.',
        'Over-trust in outdated assumptions leads to <strong>bad legal outcomes</strong>, such as misapplied case law.',
        'Or under-trust leads to <strong>slow completion</strong> and wasted tool spend.',
        'This path is the most dangerous, because it <em>looks</em> like progress.',
      ],
      other: { title: 'Long-term (beyond 2031)', items: ['Sanctions or malpractice exposure.', 'A loss of trust from management.', 'An AI investment that never pays off.'] },
    },
  };
  const stakesPanel = document.getElementById('stakes-panel');
  const segBtns = document.querySelectorAll('#stakes .seg button');
  function showPath(key) {
    const p = PATHS[key];
    segBtns.forEach((b) => b.setAttribute('aria-selected', String(b.dataset.path === key)));
    const cls = p.good ? 'card' : 'card bad';
    stakesPanel.innerHTML =
      '<div class="fork fade-in">' +
      '<div class="' + cls + '"><h3>' + esc(p.title) + ': 2026–2031</h3>' +
      '<div class="meter-label"><span>Curtis\'s value to the business</span><span>' + p.score + '/100</span></div>' +
      '<div class="meter"><i style="width:0%"></i></div>' + list(p.items) + '</div>' +
      '<div class="' + cls + '"><h3>' + esc(p.other.title) + '</h3>' + list(p.other.items) + '</div>' +
      '</div>';
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const bar = stakesPanel.querySelector('.meter i');
      if (bar) bar.style.width = p.score + '%';
    }));
  }
  if (stakesPanel) {
    segBtns.forEach((b) => b.addEventListener('click', () => showPath(b.dataset.path)));
    showPath('learn');
  }
})();
