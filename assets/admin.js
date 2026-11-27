/* Apertra Employee Admin: demo behaviour. In-memory sample data only. */
(function () {
  'use strict';
  function el(id) { return document.getElementById(id); }
  function toast(msg) {
    var t = el('toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove('show'); }, 3400);
  }

  /* ---------------- Audit ---------------- */
  var AUDIT = [
    ['Nov 26, 09:12', 'System', 'Label hold placed on AP-2041 (destination label not approved)'],
    ['Nov 26, 08:47', 'Marcus Webb', 'Requested changes on CLS-328 (HS 2103.90 proposed, evidence insufficient)'],
    ['Nov 25, 16:03', 'Priya Nair', 'Opened freight variance case FV-101 on AP-2039 (+9.6% over declaration)'],
    ['Nov 25, 14:22', 'Sofia Reyes', 'Approved KYB for Harbour Pantry (importer, Sydney)'],
    ['Nov 25, 11:40', 'System', 'Escrow funded: RB-1044, $30,540 (Borough Pantry)'],
    ['Nov 25, 10:05', 'Daniel Kim', 'Released escrow on AP-2035, $30,340 to Northwind Foods'],
    ['Nov 24, 15:31', 'Marcus Webb', 'Approved label LBL-117 (UK format, gift sets)'],
    ['Nov 24, 09:18', 'Amara Osei', 'Enabled exporting for Washington (structure checklist complete)']
  ];
  function auditRow(a) {
    return '<div class="audit-row"><span class="mono">' + a[0] + '</span><div><b>' + a[1] + '</b> · ' + a[2] + '</div></div>';
  }
  function renderAudit() {
    el('audit-list').innerHTML = AUDIT.map(auditRow).join('');
    el('audit-preview').innerHTML = AUDIT.slice(0, 4).map(auditRow).join('');
  }
  function addAudit(actor, text) {
    AUDIT.unshift(['Nov 26, now', actor, text]); renderAudit();
  }
  renderAudit();

  /* ---------------- Navigation ---------------- */
  var TITLES = { overview: 'Overview', shipments: 'Shipments', shipment: 'Shipment detail', escrow: 'Requests & Escrow', compliance: 'Compliance', businesses: 'Businesses', corridors: 'Corridors & States', insights: 'Insights', payments: 'Payments', team: 'Team & Roles', audit: 'Audit log', settings: 'Settings' };
  function go(id) {
    document.querySelectorAll('.pane').forEach(function (p) { p.classList.remove('active'); });
    var pane = el('pane-' + id); if (pane) pane.classList.add('active');
    document.querySelectorAll('#side-nav button').forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-pane') === id); });
    el('topbar-title').textContent = TITLES[id] || id;
    try { window.scrollTo(0, 0); } catch (e) {}
  }
  document.addEventListener('click', function (e) {
    var nav = e.target.closest('#side-nav button'); if (nav) { go(nav.getAttribute('data-pane')); return; }
    var g = e.target.closest('[data-goto]'); if (g) { go(g.getAttribute('data-goto')); }
  });

  /* ---------------- Sign in / out ---------------- */
  el('signin-form').addEventListener('submit', function (e) {
    e.preventDefault();
    el('signin').style.display = 'none'; el('app').classList.add('on');
    toast('Signed in as Priya Nair, Trade Operations');
  });
  el('signout').addEventListener('click', function (e) {
    e.preventDefault();
    el('app').classList.remove('on'); el('signin').style.display = 'grid';
  });

  /* ---------------- Shipments ---------------- */
  var SHIPMENTS = [
    { id: 'AP-2041', route: 'Toronto → Chicago', corridor: 'CA → US', from: 'Northwind Foods', to: 'Great Lakes Grocery', goods: 'Maple syrup, 1,200 cases', value: 48200, freight: 2650, fee: 603, status: 'Hold: label', st: 'st-red',
      escrow: 'Funded $51,453 · held by payments partner · release blocked by the label hold',
      checks: [['HS classification 1702.20', 'Approved', 'st-green'], ['CUSMA origin declaration', 'On file', 'st-green'], ['FDA prior notice', 'Filed', 'st-green'], ['US nutrition label', 'Revision under review (LBL-2041)', 'st-red'], ['Pre-shipment inspection', 'Passed Nov 20', 'st-green']],
      timeline: [['✓', 'Escrow funded', 'Buyer funded goods, freight and fee · Nov 18'], ['✓', 'Documents generated', 'Commercial invoice, packing list, CUSMA declaration'], ['✓', 'Inspection passed', 'Toronto partner · Nov 20'], ['!', 'Label hold placed', 'US label revision needed before freight can move · Nov 21'], ['·', 'Freight pickup', 'Waiting on the label decision', 'off']] },
    { id: 'AP-2042', route: 'Toronto → Chicago', corridor: 'CA → US', from: 'Northwind Foods', to: 'Great Lakes Grocery', goods: 'Maple syrup ×900 (RB-1043)', value: 36000, freight: 1980, fee: 450, status: 'In preparation', st: 'st-blue',
      escrow: 'Funded $36,000 with RB-1043 · freight and fee settle at release',
      checks: [['HS classification 1702.20', 'Approved', 'st-green'], ['CUSMA origin declaration', 'On file', 'st-green'], ['US nutrition label', 'Approved version on file', 'st-green'], ['Pre-shipment inspection', 'Booked · report due Nov 28', 'st-amber']],
      timeline: [['✓', 'Created from RB-1043', 'Buyer, goods, terms and freight locked from the funded request'], ['✓', 'Escrow confirmed', 'Funded before creation, per the request-only rule'], ['·', 'Inspection', 'Chicago partner booked', 'off'], ['·', 'Freight pickup', 'After inspection report', 'off']] },
    { id: 'AP-2039', route: 'Toronto → Rotterdam', corridor: 'CA → NL', from: 'Northwind Foods', to: 'De Markt BV', goods: 'Wildflower honey, 340 g jars', value: 31600, freight: 2180, fee: 395, status: 'In transit', st: 'st-blue',
      carrier: 'Maersk (ocean)', tracking: 'MAEU 611208-7', trackUrl: 'https://www.maersk.com/tracking/', lastScan: 'Departed Montreal · on the water · ETA Rotterdam Dec 2', escrow: 'Funded $34,175 · variance case FV-101 open (freight delta $412 undecided)',
      checks: [['HS classification 0409.00', 'Approved', 'st-green'], ['CETA origin declaration', 'On file', 'st-green'], ['EU labelling', 'Approved', 'st-green'], ['Weight check', 'Actual +9.6% vs declared · FV-101', 'st-amber']],
      timeline: [['✓', 'Escrow funded', 'Nov 12'], ['✓', 'Picked up and weighed', '5,260 kg actual vs 4,800 kg declared · variance opened'], ['✓', 'Departed Montreal', 'Ocean, due Rotterdam Dec 2'], ['·', 'Customs, Rotterdam', 'CETA entry pre-lodged', 'off']] },
    { id: 'AP-2040', route: 'Toronto → London', corridor: 'CA → UK', from: 'Northwind Foods', to: 'Borough Pantry', goods: 'Pantry gift sets ×500', value: 32400, freight: 1515, fee: 405, status: 'Delivered', st: 'st-green',
      carrier: 'DHL Global Forwarding (air)', tracking: 'HAWB 123-8841 2205', trackUrl: 'https://www.dhl.com/global-en/home/tracking.html', lastScan: 'Delivered, London · Nov 25', escrow: '$33,915 ready to release · cleared and delivered',
      checks: [['HS classification (mixed set)', 'Approved', 'st-green'], ['TCA origin declaration', 'On file', 'st-green'], ['UK labelling', 'Approved (LBL-117)', 'st-green']],
      timeline: [['✓', 'Escrow funded', 'Nov 10'], ['✓', 'Cleared, London', 'TCA entry accepted Nov 24'], ['✓', 'Delivered', 'Signed by Borough Pantry Nov 25'], ['·', 'Escrow release', 'Due · see Requests & Escrow', 'off']] },
    { id: 'AP-2038', route: 'Toronto → Rotterdam', corridor: 'CA → NL', from: 'Northwind Foods', to: 'De Markt BV', goods: 'Wildflower honey ×800 jars', value: 31600, freight: 2050, fee: 395, status: 'Customs', st: 'st-amber',
      carrier: 'Maersk (ocean)', tracking: 'MAEU 570311-2', trackUrl: 'https://www.maersk.com/tracking/', lastScan: 'Arrived Rotterdam · Nov 24 · in customs', escrow: 'Funded · releases on clearance + delivery',
      checks: [['HS classification 0409.00', 'Approved', 'st-green'], ['CETA origin declaration', 'On file', 'st-green'], ['EU labelling', 'Approved', 'st-green']],
      timeline: [['✓', 'Escrow funded', 'Nov 8'], ['✓', 'Arrived Rotterdam', 'Nov 24'], ['·', 'Customs entry', 'Broker reviewing one line', 'off']] },
    { id: 'AP-2027', route: 'Toronto → Detroit', corridor: 'CA → US', from: 'Northwind Foods', to: 'Lakeshore Provisions', goods: 'Skincare gift sets (trial)', value: 14750, freight: 640, fee: 184, status: 'Released', st: 'st-dark',
      carrier: 'Day & Ross (road)', tracking: 'PRO 7791 204 558', trackUrl: 'https://dayross.com', lastScan: 'Delivered, Detroit · Oct 29', escrow: 'Settled Oct 31 · paid out in full',
      checks: [['HS classification 3304.99', 'Approved', 'st-green'], ['CUSMA origin declaration', 'On file', 'st-green'], ['US labelling', 'Approved', 'st-green']],
      timeline: [['✓', 'Escrow funded', 'Oct 20'], ['✓', 'Delivered, Detroit', 'Oct 29'], ['✓', 'Escrow released', 'Oct 31']] },
    { id: 'AP-2045', route: 'Detroit → Toronto', corridor: 'US → CA', from: 'Lakeshore Provisions', to: 'Northwind Foods', goods: 'Artisan cheese selection ×200 cases', value: 47200, freight: 1320, fee: 590, status: 'In transit', st: 'st-blue',
      carrier: 'Day & Ross (road)', tracking: 'PRO 9012 663 410', trackUrl: 'https://dayross.com', lastScan: 'Picked up, Detroit · border entry pre-lodged at Windsor', escrow: 'Funded by Northwind (buyer) · releases on clearance + delivery',
      checks: [['HS classification 0406.90', 'Approved', 'st-green'], ['CUSMA origin declaration', 'On file', 'st-green'], ['CFIA import requirements', 'Met', 'st-green']],
      timeline: [['✓', 'Created from funded request', 'Nov 24'], ['✓', 'Picked up, Detroit', 'Road freight, 2 to 4 days'], ['·', 'Border entry, Windsor', 'Pre-lodged', 'off']] },
    { id: 'AP-2044', route: 'Halifax → Toronto', corridor: 'CA → CA', from: 'Coastal Catch', to: 'Northwind Foods', goods: 'Sea scallops ×120 cases', value: 32160, freight: 1180, fee: 402, status: 'In preparation', st: 'st-blue',
      escrow: 'Funded · domestic, no customs step',
      checks: [['HS classification 0307.22', 'Approved', 'st-green'], ['Cold chain plan', 'On file', 'st-green'], ['Pre-shipment inspection', 'To book (value over $25,000, new pairing)', 'st-amber']],
      timeline: [['✓', 'Created from funded request', 'Nov 25'], ['·', 'Inspection booking', 'Halifax partner', 'off'], ['·', 'Pickup', 'Cold chain tracked end to end', 'off']] }
  ];
  function money(n) { return '$' + Math.round(n).toLocaleString('en-CA'); }
  function renderShipments() {
    var q = (el('ship-q').value || '').toLowerCase();
    var st = el('ship-status').value, co = el('ship-corridor').value;
    var rows = SHIPMENTS.filter(function (s) {
      if (st && s.status !== st) return false;
      if (co && s.corridor !== co) return false;
      if (q && (s.id + ' ' + s.from + ' ' + s.to + ' ' + s.goods + ' ' + s.route).toLowerCase().indexOf(q) === -1) return false;
      return true;
    });
    el('ship-tbody').innerHTML = rows.map(function (s) {
      return '<tr class="clickable" data-ship="' + s.id + '"><td class="mono">' + s.id + '</td><td>' + s.route + '</td><td>' + s.from + ' → ' + s.to + '</td><td>' + s.goods + '</td><td class="num">' + money(s.value) + '</td><td><span class="status ' + s.st + '">' + s.status + '</span></td></tr>';
    }).join('') || '<tr><td colspan="6" style="color:var(--muted)">No shipments match those filters.</td></tr>';
    el('ship-count').textContent = rows.length + ' of ' + SHIPMENTS.length + ' shipments shown (demo set; production shows the full network).';
  }
  ['ship-q', 'ship-status', 'ship-corridor'].forEach(function (id) {
    el(id).addEventListener('input', renderShipments); el(id).addEventListener('change', renderShipments);
  });
  renderShipments();

  /* ---------- Business directory: search + filters ---------- */
  var BUSINESSES = [
    { name: 'Northwind Foods Co.', based: 'Toronto, Canada', country: 'Canada', role: 'exporter', tags: '<span class="tag">Exporter · Canada</span>', plan: 'Scale $749/mo', planGroup: 'Scale', vol: 412800, standing: 'good', standingHtml: '<span class="status st-green">Good · 92% compliance</span>' },
    { name: 'Great Lakes Grocery', based: 'Chicago, US (IL)', country: 'United States', role: 'both', tags: '<span class="tag">Exporter · US launch state</span> <span class="tag">Importer</span>', plan: 'Growth $299/mo', planGroup: 'Growth', vol: 286400, standing: 'good', standingHtml: '<span class="status st-green">Good</span>' },
    { name: 'Pacific Rim Imports', based: 'Los Angeles, US (CA)', country: 'United States', role: 'importer', tags: '<span class="tag">Importer only · state not enabled</span>', plan: 'Free (buyer)', planGroup: 'Free', vol: 203500, standing: 'good', standingHtml: '<span class="status st-green">Good</span>' },
    { name: 'Prairie Grains Co.', based: 'Saskatoon, Canada', country: 'Canada', role: 'exporter', tags: '<span class="tag">Exporter · Canada</span>', plan: 'Growth $299/mo', planGroup: 'Growth', vol: 154900, standing: 'good', standingHtml: '<span class="status st-green">Good</span>' },
    { name: 'Cascade Trading Co.', based: 'Vancouver, Canada', country: 'Canada', role: 'exporter', tags: '<span class="tag">Exporter · Canada</span>', plan: 'Growth $299/mo', planGroup: 'Growth', vol: 134200, standing: 'good', standingHtml: '<span class="status st-green">Good</span>' },
    { name: 'Coastal Catch Seafood', based: 'Halifax, Canada', country: 'Canada', role: 'exporter', tags: '<span class="tag">Exporter · Canada</span>', plan: 'Growth $299/mo', planGroup: 'Growth', vol: 121600, standing: 'good', standingHtml: '<span class="status st-green">Good</span>' },
    { name: 'Midwest Natural Foods', based: 'Chicago, US (IL)', country: 'United States', role: 'importer', tags: '<span class="tag">Importer</span>', plan: 'Growth $299/mo', planGroup: 'Growth', vol: 118700, standing: 'good', standingHtml: '<span class="status st-green">Good</span>' },
    { name: 'Lakeshore Provisions', based: 'Detroit, US (MI)', country: 'United States', role: 'exporter', tags: '<span class="tag">Exporter · US launch state</span>', plan: 'Starter', planGroup: 'Starter', vol: 97300, standing: 'good', standingHtml: '<span class="status st-green">Good</span>' },
    { name: 'Maple & Main Foods', based: 'Montreal, Canada', country: 'Canada', role: 'exporter', tags: '<span class="tag">Exporter · Canada</span>', plan: 'Growth $299/mo', planGroup: 'Growth', vol: 96700, standing: 'good', standingHtml: '<span class="status st-green">Good</span>' },
    { name: 'Borough Pantry', based: 'London, UK', country: 'United Kingdom', role: 'importer', tags: '<span class="tag">Receive-only country</span> <span class="tag">Importer</span>', plan: 'Free (buyer)', planGroup: 'Free', vol: 88200, standing: 'good', standingHtml: '<span class="status st-green">Good</span>' },
    { name: 'De Markt BV', based: 'Rotterdam, Netherlands', country: 'Netherlands', role: 'importer', tags: '<span class="tag">Receive-only country</span> <span class="tag">Importer</span>', plan: 'Free (buyer)', planGroup: 'Free', vol: 71200, standing: 'good', standingHtml: '<span class="status st-green">Good</span>' },
    { name: 'Windy City Organics', based: 'Chicago, US (IL)', country: 'United States', role: 'importer', tags: '<span class="tag">Importer</span>', plan: 'Free (buyer)', planGroup: 'Free', vol: 41200, standing: 'watch', standingHtml: '<span class="status st-amber">Watch · 1 open case</span>' },
    { name: 'Harbour Pantry', based: 'Sydney, Australia', country: 'Australia', role: 'importer', tags: '<span class="tag">Receive-only country</span> <span class="tag">Importer</span>', plan: 'Free (buyer)', planGroup: 'Free', vol: 22300, standing: 'new', standingHtml: '<span class="status st-blue">New · matched Nov 25</span>' }
  ];
  function renderBiz() {
    var q = el('biz-q').value.trim().toLowerCase();
    var role = el('biz-role').value, country = el('biz-country').value;
    var plan = el('biz-plan').value, standing = el('biz-standing').value;
    var rows = BUSINESSES.filter(function (b) {
      if (q && (b.name + ' ' + b.based).toLowerCase().indexOf(q) === -1) return false;
      if (role === 'exporter' && !(b.role === 'exporter' || b.role === 'both')) return false;
      if (role === 'importer' && !(b.role === 'importer' || b.role === 'both')) return false;
      if (country && b.country !== country) return false;
      if (plan && b.planGroup !== plan) return false;
      if (standing && b.standing !== standing) return false;
      return true;
    });
    el('biz-rows').innerHTML = rows.map(function (b) {
      return '<tr><td><b>' + b.name + '</b></td><td>' + b.based + '</td><td>' + b.tags + '</td><td>' + b.plan + '</td><td class="num">' + money(b.vol) + '</td><td>' + b.standingHtml + '</td></tr>';
    }).join('') || '<tr><td colspan="6" style="color:var(--muted)">No businesses match those filters.</td></tr>';
    el('biz-count').textContent = rows.length + ' of ' + BUSINESSES.length + ' shown (demo set; production shows all 214).';
  }
  ['biz-q', 'biz-role', 'biz-country', 'biz-plan', 'biz-standing'].forEach(function (id) {
    el(id).addEventListener('input', renderBiz); el(id).addEventListener('change', renderBiz);
  });
  renderBiz();

  function openShipment(id) {
    var s = SHIPMENTS.filter(function (x) { return x.id === id; })[0]; if (!s) return;
    el('sd-title').textContent = s.id + ' · ' + s.route;
    var badge = el('sd-status'); badge.textContent = s.status; badge.className = 'status ' + s.st;
    el('sd-sub').textContent = s.from + ' → ' + s.to + ' · ' + s.goods + ' · Corridor ' + s.corridor;
    el('sd-kv').innerHTML =
      '<div><b>' + money(s.value) + '</b><span>Goods value</span></div>' +
      '<div><b>' + money(s.freight) + '</b><span>Freight (quoted, firm)</span></div>' +
      '<div><b>' + money(s.fee) + '</b><span>Fee at 1.25%</span></div>' +
      '<div><b>' + money(s.value + s.freight + s.fee) + '</b><span>Total funded</span></div>';
    el('sd-timeline').innerHTML = s.timeline.map(function (t) {
      return '<div class="tl"><span class="tic' + (t[3] ? ' off' : '') + '">' + t[0] + '</span><div><b>' + t[1] + '</b><p>' + t[2] + '</p></div></div>';
    }).join('');
    el('sd-checks').innerHTML = s.checks.map(function (c) {
      return '<div class="checkline"><span>' + c[0] + '</span><span class="st"><span class="status ' + c[2] + '">' + c[1] + '</span></span></div>';
    }).join('');
    el('sd-escrow').textContent = s.escrow;
    var tk = el('sd-track');
    if (s.carrier) {
      tk.innerHTML = '<div class="checkline"><span>Carrier</span><span class="st"><b>' + s.carrier + '</b></span></div>' +
        '<div class="checkline"><span>Tracking number</span><span class="st mono">' + s.tracking + '</span></div>' +
        '<div class="checkline"><span>Last carrier scan</span><span class="st">' + s.lastScan + '</span></div>' +
        '<p style="margin:10px 0;font-size:13.5px;color:var(--muted)">Employees track on the carrier’s own system; Apertra does not run a separate map. Scans also stream into the customer timeline automatically.</p>' +
        '<a class="btn btn-sm btn-primary" href="' + s.trackUrl + '" target="_blank" rel="noopener">Track on the carrier’s site</a>';
    } else {
      tk.innerHTML = '<p style="margin:0;font-size:14px;color:var(--ink2)">No carrier yet. The freight partner and tracking number are assigned when freight books' + (s.id === 'AP-2041' ? ', which the label hold currently blocks.' : ' (after the inspection step).') + '</p>';
    }
    var act = el('sd-actions');
    if (s.id === 'AP-2041') {
      act.innerHTML = '<b>Admin actions</b><p class="sub">The label hold lifts from the Compliance queue when LBL-2041 is approved. Freight booking stays blocked until then.</p><button class="btn" data-goto="compliance">Go to the label review</button>';
    } else {
      act.innerHTML = '<b>Admin actions</b><p class="sub">Actions on this shipment are limited by your role (Trade Operations) and are written to the audit log.</p><button class="btn" id="sd-inspect">Request inspection</button> <button class="btn" id="sd-note">Add ops note</button>';
      el('sd-inspect').addEventListener('click', function () { addAudit('Priya Nair', 'Requested inspection on ' + s.id); toast('Inspection requested for ' + s.id + ' and logged'); });
      el('sd-note').addEventListener('click', function () { addAudit('Priya Nair', 'Added an ops note to ' + s.id); toast('Ops note added to ' + s.id); });
    }
    go('shipment');
  }
  el('ship-tbody').addEventListener('click', function (e) {
    var tr = e.target.closest('[data-ship]'); if (tr) openShipment(tr.getAttribute('data-ship'));
  });

  /* ---------------- Escrow actions ---------------- */
  document.querySelectorAll('[data-variance]').forEach(function (b) {
    b.addEventListener('click', function () {
      var row = b.closest('[data-case]');
      var kind = b.getAttribute('data-variance');
      row.querySelectorAll('button').forEach(function (x) { x.remove(); });
      var st = document.createElement('span');
      st.className = 'status ' + (kind === 'deduct' ? 'st-green' : 'st-blue');
      st.style.marginLeft = 'auto';
      st.textContent = kind === 'deduct' ? 'Seller deduction applied · $412 from payout at release' : 'Buyer top-up requested · shipment stays paused';
      row.appendChild(st);
      addAudit('Priya Nair', 'Freight variance FV-101 decided: ' + (kind === 'deduct' ? 'seller deduction of $412 applied' : 'buyer top-up requested'));
      toast(kind === 'deduct' ? 'FV-101: $412 will be deducted from the seller payout' : 'FV-101: top-up request sent to the buyer');
    });
  });
  el('release-btn').addEventListener('click', function () {
    el('release-ap2040').innerHTML = '<span class="dot" style="background:#2f6b4f"></span><div><b>AP-2040 · Released</b><p>$33,915 paid to Northwind Foods by the payments partner. Settlement reference STL-8841.</p></div><span class="status st-green" style="margin-left:auto">Released</span>';
    addAudit('Priya Nair', 'Released escrow on AP-2040, $33,915 to Northwind Foods (STL-8841)');
    toast('Escrow released on AP-2040');
  });

  /* ---------------- Compliance + KYB queues ---------------- */
  function wireQueue(containerId, doneText, auditVerb) {
    var c = el(containerId); if (!c) return;
    c.addEventListener('click', function (e) {
      var b = e.target.closest('[data-decide],[data-kyb]'); if (!b) return;
      var row = b.closest('[data-queue]');
      var note = row.querySelector('[data-note]');
      var kind = b.getAttribute('data-decide') || b.getAttribute('data-kyb');
      if (note && kind !== 'docs' && !note.value.trim()) { toast('A decision note is required'); note.focus(); return; }
      var id = row.getAttribute('data-queue');
      var label = row.querySelector('b').textContent;
      row.innerHTML = '<span class="dot" style="background:#2f6b4f"></span><div><b>' + id + ' · ' + doneText(kind) + '</b><p>' + label + (note && note.value.trim() ? ' · Note: ' + note.value.trim() : '') + '</p></div><span class="status st-green" style="margin-left:auto">Done</span>';
      addAudit('Priya Nair', auditVerb + ' ' + id + ': ' + doneText(kind).toLowerCase());
      toast(id + ' decided and logged');
      if (id === 'LBL-2041' && kind === 'approve') {
        var s = SHIPMENTS[0]; s.status = 'In preparation'; s.st = 'st-blue';
        var chk = s.checks[3]; chk[1] = 'Approved Nov 26'; chk[2] = 'st-green';
        renderShipments();
        var nb = el('nav-holds'); if (nb) nb.style.display = 'none';
        toast('LBL-2041 approved: the AP-2041 label hold is lifted');
      }
    });
  }
  wireQueue('label-queue', function (k) { return k === 'approve' ? 'Approved' : 'Changes requested'; }, 'Label review');
  wireQueue('class-queue', function (k) { return k === 'approve' ? 'Classification confirmed' : 'Sent back for evidence'; }, 'Classification review');
  wireQueue('kyb-queue', function (k) { return k === 'approve' ? 'Approved' : 'Documents requested'; }, 'KYB');

  /* ---------------- Team ---------------- */
  el('invite-btn').addEventListener('click', function () {
    var tb = el('team-tbody');
    var tr = document.createElement('tr');
    tr.innerHTML = '<td><b>New invite</b></td><td>Support</td><td>Businesses, cases</td><td><span class="status st-amber">Invite sent</span></td>';
    tb.appendChild(tr);
    addAudit('Priya Nair', 'Invited a new employee (Support role)');
    toast('Employee invite sent');
  });
})();
