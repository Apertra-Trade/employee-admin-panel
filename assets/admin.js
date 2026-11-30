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
    var q = (el('audit-q') && el('audit-q').value || '').toLowerCase();
    var rows = AUDIT.filter(function (a) { return !q || (a[1] + ' ' + a[2]).toLowerCase().indexOf(q) !== -1; });
    el('audit-list').innerHTML = rows.map(auditRow).join('') || '<p class="sub">No audit entries match that filter.</p>';
    if (el('audit-count')) el('audit-count').textContent = rows.length + ' of ' + AUDIT.length + ' entries';
    el('audit-preview').innerHTML = AUDIT.slice(0, 4).map(auditRow).join('');
  }
  if (el('audit-q')) el('audit-q').addEventListener('input', renderAudit);
  function addAudit(actor, text) {
    AUDIT.unshift(['Nov 26, now', actor, text]); renderAudit();
  }
  renderAudit();

  /* ---------------- Navigation ---------------- */
  var TITLES = { overview: 'Overview', shipments: 'Shipments', shipment: 'Shipment detail', escrow: 'Requests & Escrow', compliance: 'Compliance', businesses: 'Businesses', bizdetail: 'Business detail', cases: 'Support & Cases', disputes: 'Disputes & Claims', partners: 'Partners', corridors: 'Corridors & States', insights: 'Insights', payments: 'Payments', team: 'Team & Roles', audit: 'Audit log', settings: 'Settings' };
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
    { id: 'AP-2046', route: 'Halifax → Rotterdam', corridor: 'CA → NL', from: 'Coastal Catch', to: 'De Markt BV', goods: 'Sea scallops ×120 cases', value: 38940, freight: 2340, fee: 487, status: 'Exception', st: 'st-red',
      carrier: 'Maersk (ocean, reefer)', tracking: 'MAEU 622041-9', trackUrl: 'https://www.maersk.com/tracking/', lastScan: 'Delivered, Rotterdam · Nov 25 · 40 cases refused at delivery', escrow: 'Funded $41,767 · held pending the DSP-502 claim decision',
      checks: [['HS classification 0307.22', 'Approved', 'st-green'], ['CETA origin declaration', 'On file', 'st-green'], ['EU labelling', 'Approved', 'st-green'], ['Cold chain logger', 'Excursion 2.4°C for 3h · DSP-502', 'st-red']],
      timeline: [['✓', 'Escrow funded', 'Nov 14'], ['✓', 'Departed Halifax', 'Reefer container · Nov 16'], ['!', 'Temperature excursion', '2.4°C above range for 3 hours · Nov 21'], ['✓', 'Delivered, Rotterdam', '40 of 120 cases refused · Nov 25'], ['·', 'Claim DSP-502', 'Decision pending in Disputes & Claims', 'off']] },
    { id: 'AP-2030', route: 'Toronto → Chicago', corridor: 'CA → US', from: 'Northwind Foods', to: 'Great Lakes Grocery', goods: 'Maple syrup ×300 cases', value: 12400, freight: 890, fee: 155, status: 'Cancelled', st: 'st-dark',
      escrow: 'Refunded in full Nov 22 · $13,445 back to the buyer through the payments partner (goods, freight and fee, none of it earned)',
      checks: [['HS classification 1702.20', 'Approved', 'st-green'], ['CUSMA origin declaration', 'On file', 'st-green']],
      timeline: [['✓', 'Escrow funded', 'Nov 19'], ['✓', 'Buyer cancelled before pickup', 'Nov 21 · inside the free cancellation window'], ['✓', 'Escrow refunded', '$13,445 · Nov 22 · freight never booked, fee never charged']] },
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
    { name: 'Northwind Foods Co.', based: 'Toronto, Canada', country: 'Canada', role: 'exporter', tags: '<span class="tag">Exporter · Canada</span>', plan: 'Scale $749/mo', planGroup: 'Scale', vol: 412800, standing: 'good', standingHtml: '<span class="status st-green">Good · 92% compliance</span>', shipKey: 'Northwind Foods' },
    { name: 'Great Lakes Grocery', based: 'Chicago, US (IL)', country: 'United States', role: 'both', tags: '<span class="tag">Exporter · US launch state</span> <span class="tag">Importer</span>', plan: 'Growth $299/mo', planGroup: 'Growth', vol: 286400, standing: 'good', standingHtml: '<span class="status st-green">Good</span>' },
    { name: 'Pacific Rim Imports', based: 'Los Angeles, US (CA)', country: 'United States', role: 'importer', tags: '<span class="tag">Importer only · state not enabled</span>', plan: 'Free (buyer)', planGroup: 'Free', vol: 203500, standing: 'good', standingHtml: '<span class="status st-green">Good</span>' },
    { name: 'Prairie Grains Co.', based: 'Saskatoon, Canada', country: 'Canada', role: 'exporter', tags: '<span class="tag">Exporter · Canada</span>', plan: 'Growth $299/mo', planGroup: 'Growth', vol: 154900, standing: 'good', standingHtml: '<span class="status st-green">Good</span>' },
    { name: 'Cascade Trading Co.', based: 'Vancouver, Canada', country: 'Canada', role: 'exporter', tags: '<span class="tag">Exporter · Canada</span>', plan: 'Growth $299/mo', planGroup: 'Growth', vol: 134200, standing: 'good', standingHtml: '<span class="status st-green">Good</span>' },
    { name: 'Coastal Catch Seafood', shipKey: 'Coastal Catch', based: 'Halifax, Canada', country: 'Canada', role: 'exporter', tags: '<span class="tag">Exporter · Canada</span>', plan: 'Growth $299/mo', planGroup: 'Growth', vol: 121600, standing: 'good', standingHtml: '<span class="status st-green">Good</span>' },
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
      return '<tr class="clickable" data-biz="' + b.name + '"><td><b>' + b.name + '</b></td><td>' + b.based + '</td><td>' + b.tags + '</td><td>' + b.plan + '</td><td class="num">' + money(b.vol) + '</td><td>' + b.standingHtml + '</td></tr>';
    }).join('') || '<tr><td colspan="6" style="color:var(--muted)">No businesses match those filters.</td></tr>';
    el('biz-count').textContent = rows.length + ' of ' + BUSINESSES.length + ' shown (demo set; production shows all 214).';
  }
  ['biz-q', 'biz-role', 'biz-country', 'biz-plan', 'biz-standing'].forEach(function (id) {
    el(id).addEventListener('input', renderBiz); el(id).addEventListener('change', renderBiz);
  });
  renderBiz();

  var CONTACTS = {
    'Northwind Foods': ['Maya Chen', 'Owner · maya@northwindfoods.ca'],
    'Great Lakes Grocery': ['Dana Whitfield', 'Imports manager · dana@greatlakesgrocery.com'],
    'Lakeshore Provisions': ['Tom Bergeron', 'Owner · tom@lakeshoreprovisions.com'],
    'De Markt BV': ['Sanne de Vries', 'Head of imports · sanne@demarkt.nl'],
    'Borough Pantry': ['Ellie Hart', 'Buyer · ellie@boroughpantry.co.uk'],
    'Coastal Catch': ['Ruth MacLeod', 'Owner · ruth@coastalcatch.ca'],
    'Prairie Grains': ['James Cardinal', 'Owner · james@prairiegrains.ca']
  };
  var ASSIGNEES = { 'Hold: label': 'Marcus Webb · Compliance', 'In preparation': 'Priya Nair · Trade Operations', 'In transit': 'Daniel Kim · Operations', 'Customs': 'Marcus Webb · Compliance', 'Exception': 'Priya Nair · Trade Operations', 'Delivered': 'Priya Nair · Trade Operations', 'Released': 'Closed record', 'Cancelled': 'Closed record' };
  function contactFor(name) { return CONTACTS[name] || ['Business owner', 'Via the workspace']; }
  function docsFor(s) {
    var docs = [['Commercial invoice', 'Generated from the funded request', 'On file'], ['Packing list', 'Seller declared · weights feed the freight quote', 'On file']];
    s.checks.forEach(function (c) {
      if (/origin declaration/i.test(c[0])) docs.push(['Certificate of origin', c[0] + ' · preference claim evidence', c[1]]);
      if (/label/i.test(c[0])) docs.push(['Destination label file', 'The version the buyer and customs see', c[1]]);
      if (/inspection/i.test(c[0])) docs.push(['Inspection report', 'Pre-shipment inspection partner', c[1]]);
      if (/prior notice/i.test(c[0])) docs.push(['FDA prior notice', 'Filed before departure', c[1]]);
      if (/logger/i.test(c[0])) docs.push(['Cold chain logger file', 'Continuous temperature record', c[1]]);
    });
    if (s.carrier) docs.push([/maersk/i.test(s.carrier) ? 'Bill of lading' : (/dhl/i.test(s.carrier) ? 'Air waybill' : 'Carrier PRO record'), s.tracking, 'Issued']);
    return docs;
  }
  function renderSdNotes(s) {
    var box = el('sd-notes');
    if (!s.notes || !s.notes.length) { box.innerHTML = '<p class="sub" style="margin:0">No notes yet. Notes are internal, timestamped, and written to the audit log.</p>'; return; }
    box.innerHTML = s.notes.map(function (n) { return '<div class="note-render"><b>' + n[0] + '</b> · ' + n[1] + '<p>' + n[2] + '</p></div>'; }).join('');
  }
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
        '<p style="margin:10px 0;font-size:13.5px;color:var(--muted)">Employees track on the carrier\u2019s own system; Apertra does not run a separate map. Scans also stream into the customer timeline automatically.</p>' +
        '<a class="btn btn-sm btn-primary" href="' + s.trackUrl + '" target="_blank" rel="noopener">Track on the carrier\u2019s site</a>';
    } else {
      tk.innerHTML = '<p style="margin:0;font-size:14px;color:var(--ink2)">No carrier yet. The freight partner and tracking number are assigned when freight books' + (s.id === 'AP-2041' ? ', which the label hold currently blocks.' : ' (after the inspection step).') + '</p>';
    }
    var cf = contactFor(s.from), ct = contactFor(s.to);
    el('sd-parties').innerHTML =
      '<div class="checkline"><span>Seller · ' + s.from + '</span><span class="st">' + cf[0] + ' · ' + cf[1] + '</span></div>' +
      '<div class="checkline"><span>Buyer · ' + s.to + '</span><span class="st">' + ct[0] + ' · ' + ct[1] + '</span></div>' +
      '<div class="checkline"><span>Assigned employee</span><span class="st"><b>' + (ASSIGNEES[s.status] || 'Priya Nair · Trade Operations') + '</b></span></div>';
    el('sd-docs').innerHTML = docsFor(s).map(function (d) {
      return '<div class="doc-row"><b style="min-width:210px">' + d[0] + '</b><span style="color:var(--muted);flex:1">' + d[1] + '</span><span>' + d[2] + '</span></div>';
    }).join('');
    renderSdNotes(s);
    var act = el('sd-actions');
    var noteHtml = '<div style="margin-top:12px"><input class="note-input" id="sd-note-input" placeholder="Add an internal ops note"><button class="btn btn-sm" id="sd-note-btn">Add note</button></div>';
    function bindNote() {
      el('sd-note-btn').addEventListener('click', function () {
        var v = el('sd-note-input').value.trim(); if (!v) { toast('Write the note first'); return; }
        s.notes = s.notes || []; s.notes.push(['Priya Nair', 'Nov 26', v]);
        renderSdNotes(s); addAudit('Priya Nair', 'Added an ops note to ' + s.id + ': ' + v); toast('Note added to ' + s.id);
      });
    }
    if (s.id === 'AP-2041') {
      act.innerHTML = '<b>Admin actions</b><p class="sub">The label hold lifts from the Compliance queue when LBL-2041 is approved. Freight booking stays blocked until then.</p><button class="btn" data-goto="compliance">Go to the label review</button>' + noteHtml; bindNote();
    } else if (s.id === 'AP-2044') {
      act.innerHTML = '<b>Admin actions</b><p class="sub">The inspection trigger fired (value over $25,000, new pairing). Freight cannot book until the inspection is at least scheduled.</p><button class="btn btn-primary" id="sd-bookinsp">Book inspection (Halifax partner)</button>' + noteHtml;
      el('sd-bookinsp').addEventListener('click', function () { bookInspection('AP-2044'); openShipment('AP-2044'); }); bindNote();
    } else if (s.id === 'AP-2042') {
      act.innerHTML = '<b>Admin actions</b><p class="sub">Inspection is booked with the Chicago partner, report due Nov 28. Recording the report here updates the checks, the timeline and the Compliance inspections table together.</p><button class="btn btn-primary" id="sd-report">Record inspection report received</button>' + noteHtml;
      el('sd-report').addEventListener('click', function () { recordInspection('AP-2042'); openShipment('AP-2042'); }); bindNote();
    } else if (s.id === 'AP-2038') {
      act.innerHTML = '<b>Admin actions</b><p class="sub">The broker is reviewing one entry line in Rotterdam. When the entry clears, record it here: the status advances and the escrow clock starts toward delivery and release.</p><button class="btn btn-primary" id="sd-clear">Record customs clearance</button>' + noteHtml;
      el('sd-clear').addEventListener('click', function () {
        s.status = 'In transit'; s.st = 'st-blue'; s.lastScan = 'Cleared Rotterdam customs · out for delivery'; s.escrow = 'Cleared · releases on delivery confirmation';
        s.timeline.push(['✓', 'Customs cleared', 'Rotterdam · recorded by Priya Nair, Nov 26']);
        renderShipments(); addAudit('Priya Nair', 'Recorded customs clearance on AP-2038'); toast('AP-2038 cleared · out for delivery'); openShipment('AP-2038');
      }); bindNote();
    } else if (s.id === 'AP-2040') {
      act.innerHTML = '<b>Admin actions</b><p class="sub">Delivered and cleared. The money move happens in Requests &amp; Escrow, under dual control.</p><button class="btn btn-primary" data-goto="escrow">Go to the release</button>' + noteHtml; bindNote();
    } else if (s.id === 'AP-2046') {
      act.innerHTML = '<b>Admin actions</b><p class="sub">Escrow stays held while the excursion claim is decided. The claim, the logger evidence and the insurance filing live in Disputes &amp; Claims.</p><button class="btn btn-primary" data-goto="disputes">Open claim DSP-502</button>' + noteHtml; bindNote();
    } else if (s.status === 'In transit') {
      act.innerHTML = '<b>Admin actions</b><p class="sub">In the carrier\u2019s hands. Employees watch the carrier record and keep both parties informed; there is nothing to approve on a clean in-transit shipment.</p><button class="btn" id="sd-msg">Message both parties</button>' + noteHtml;
      el('sd-msg').addEventListener('click', function () { addAudit('Priya Nair', 'Sent a status update to both parties on ' + s.id); toast('Status update sent to ' + s.from + ' and ' + s.to); }); bindNote();
    } else {
      act.innerHTML = '<b>Admin actions</b><p class="sub">This record is closed. Notes can still be added for the audit trail; nothing on a closed shipment can be re-opened from here.</p>' + noteHtml; bindNote();
    }
    go('shipment');
  }
  el('ship-tbody').addEventListener('click', function (e) {
    var tr = e.target.closest('[data-ship]'); if (tr) openShipment(tr.getAttribute('data-ship'));
  });

  /* ---------------- Escrow actions ---------------- */
  function decideVariance(row, kind, afterDispute) {
    row.querySelectorAll('button').forEach(function (x) { x.remove(); });
    var st = document.createElement('span');
    st.className = 'status ' + (kind === 'deduct' ? 'st-green' : 'st-blue');
    st.style.marginLeft = 'auto';
    st.textContent = kind === 'deduct' ? 'Seller deduction applied · $412 from payout at release' : 'Buyer top-up requested · shipment stays paused';
    row.appendChild(st);
    addAudit('Priya Nair', 'Freight variance FV-101 decided' + (afterDispute ? ' after seller dispute (final)' : '') + ': ' + (kind === 'deduct' ? 'seller deduction of $412 applied' : 'buyer top-up requested'));
    toast(kind === 'deduct' ? 'FV-101: $412 will be deducted from the seller payout' : 'FV-101: top-up request sent to the buyer');
  }
  el('variance-list').addEventListener('click', function (e) {
    var b = e.target.closest('[data-variance]'); if (!b) return;
    var row = b.closest('[data-case]');
    var kind = b.getAttribute('data-variance');
    if (kind === 'dispute') {
      row.querySelectorAll('button').forEach(function (x) { x.remove(); });
      var p = row.querySelector('p');
      p.innerHTML += ' <b>Seller disputes the deduction</b>: Northwind says the cases were re-palletised at the partner\u2019s request after weighing. Ops ruling is final; the scale record and the partner\u2019s re-palletising note are both on file.';
      var wrap = document.createElement('span');
      wrap.style.cssText = 'margin-left:auto;display:flex;gap:8px;flex:0 0 auto';
      wrap.innerHTML = '<button class="btn btn-sm btn-primary" data-variance="deduct-final">Final: apply deduction</button><button class="btn btn-sm" data-variance="topup-final">Final: buyer top-up</button>';
      row.appendChild(wrap);
      addAudit('Priya Nair', 'Recorded seller dispute on FV-101 (reopened for a final ops ruling)');
      toast('FV-101 disputed by the seller · your ruling will be final');
      return;
    }
    decideVariance(row, kind.replace('-final', ''), kind.indexOf('final') !== -1);
  });

  el('release-btn').addEventListener('click', function () {
    var panel = el('release-ap2040');
    panel.innerHTML = '<span class="dot" style="background:#e8933c"></span><div><b>AP-2040 · Release requested by Priya Nair</b><p>$33,915 to Northwind Foods. Dual control: a second approver who is not the requester must confirm before the payments partner moves the money.</p></div><button class="btn btn-sm btn-primary" id="release-confirm" style="margin-left:auto">Confirm release (Daniel Kim, second approver)</button>';
    addAudit('Priya Nair', 'Requested escrow release on AP-2040, $33,915 (awaiting second approval)');
    toast('Release requested · waiting on a second approver');
    el('release-confirm').addEventListener('click', function () {
      panel.innerHTML = '<span class="dot" style="background:#2f6b4f"></span><div><b>AP-2040 · Released</b><p>$33,915 paid to Northwind Foods by the payments partner. Requested by Priya Nair, second-approved by Daniel Kim. Settlement reference STL-8841.</p></div><span class="status st-green" style="margin-left:auto">Released</span>';
      var pr = el('pay-ap2040'); if (pr) pr.cells[6].innerHTML = '<span class="status st-green">Settled</span>';
      var ar = el('attn-release'); if (ar) ar.style.display = 'none';
      addAudit('Daniel Kim', 'Second-approved and released escrow on AP-2040, $33,915 to Northwind Foods (STL-8841)');
      toast('Escrow released on AP-2040');
    });
  });

  /* ---------------- Compliance + KYB queues ---------------- */
  function wireQueue(containerId, doneText, auditVerb, onDone) {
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
      if (typeof onDone === 'function') onDone(id, kind, label);
      if (id === 'LBL-2041' && kind === 'approve') {
        var s = SHIPMENTS[0]; s.status = 'In preparation'; s.st = 'st-blue';
        var chk = s.checks[3]; chk[1] = 'Approved Nov 26'; chk[2] = 'st-green';
        renderShipments();
        var nb = el('nav-holds'); if (nb) nb.style.display = 'none';
        var al = el('attn-label'); if (al) al.style.display = 'none';
        toast('LBL-2041 approved: the AP-2041 label hold is lifted');
      }
    });
  }
  wireQueue('label-queue', function (k) { return k === 'approve' ? 'Approved' : 'Changes requested'; }, 'Label review');
  wireQueue('class-queue', function (k) { return k === 'approve' ? 'Classification confirmed' : 'Sent back for evidence'; }, 'Classification review');
  wireQueue('screen-queue', function (k) { return k === 'approve' ? 'Cleared' : 'Escalated to the Compliance Lead'; }, 'Screening');
  wireQueue('kyb-queue', function (k) { return k === 'approve' ? 'Approved' : (k === 'decline' ? 'Declined' : 'Documents requested'); }, 'KYB', function (id, kind, label) {
    if (kind !== 'approve') return;
    var parts = label.split('·').map(function (x) { return x.trim(); });
    var name = parts[0].replace(/&amp;/g, '&');
    var based = parts[1] || '';
    var importer = /Importer applicant/.test(label);
    BUSINESSES.push({
      name: name, based: based.replace(/,\s*/, ', '), country: /Washington|Texas/.test(based) ? 'United States' : 'Canada',
      role: importer ? 'importer' : 'exporter',
      tags: importer ? '<span class="tag">Importer</span>' : '<span class="tag">Exporter · ' + (/Washington/.test(based) ? 'US launch state' : /Texas/.test(based) ? 'US launch state' : 'Canada') + '</span>',
      plan: importer ? 'Free (buyer)' : 'Starter', planGroup: importer ? 'Free' : 'Starter', vol: 0,
      standing: 'new', standingHtml: '<span class="status st-blue">New · approved Nov 26</span>', shipKey: name
    });
    renderBiz();
    toast(name + ' added to the business directory');
  });


  /* ---------------- Inspections ---------------- */
  function inspRow(id) { return document.querySelector('[data-insp="' + id + '"]'); }
  function bookInspection(id) {
    var s = SHIPMENTS.filter(function (x) { return x.id === id; })[0];
    if (s) s.checks.forEach(function (c) { if (/inspection/i.test(c[0])) { c[1] = 'Booked · Halifax partner · report due Dec 1'; c[2] = 'st-amber'; } });
    var row = inspRow(id);
    if (row) { row.cells[3].innerHTML = '<span class="status st-amber">Booked · report due Dec 1</span>'; row.cells[4].innerHTML = '<span class="sub">Booked</span>'; }
    addAudit('Priya Nair', 'Booked pre-shipment inspection for ' + id + ' (Halifax partner)');
    toast('Inspection booked for ' + id);
  }
  function recordInspection(id) {
    var s = SHIPMENTS.filter(function (x) { return x.id === id; })[0];
    if (s) {
      s.checks.forEach(function (c) { if (/inspection/i.test(c[0])) { c[1] = 'Passed Nov 28'; c[2] = 'st-green'; } });
      s.timeline.forEach(function (t) { if (/inspection/i.test(t[1])) { t[0] = '✓'; t[1] = 'Inspection passed'; t[2] = 'Chicago partner report received Nov 28'; t[3] = undefined; } });
    }
    var row = inspRow(id);
    if (row) { row.cells[3].innerHTML = '<span class="status st-green">Completed · passed</span>'; row.cells[4].innerHTML = '<span class="sub">Done</span>'; }
    addAudit('Priya Nair', 'Recorded inspection report for ' + id + ': passed');
    toast('Inspection report recorded for ' + id + ' · passed');
  }
  el('insp-table').addEventListener('click', function (e) {
    var b = e.target.closest('[data-inspact]'); if (!b) return;
    var id = b.closest('[data-insp]').getAttribute('data-insp');
    if (b.getAttribute('data-inspact') === 'book') bookInspection(id); else recordInspection(id);
  });

  /* ---------------- Buy request actions ---------------- */
  el('req-tbody').addEventListener('click', function (e) {
    var open = e.target.closest('[data-open-ship]');
    if (open) { openShipment(open.getAttribute('data-open-ship')); return; }
    var b = e.target.closest('[data-reqact]'); if (!b) return;
    var tr = b.closest('[data-req]'); var id = tr.getAttribute('data-req');
    var kind = b.getAttribute('data-reqact');
    if (kind === 'nudge') {
      addAudit('Priya Nair', 'Nudged the supplier on ' + id + ' (funded, awaiting shipment creation)');
      b.textContent = 'Nudged · just now'; b.disabled = true; toast(id + ': supplier nudged');
    } else if (kind === 'remind') {
      addAudit('Priya Nair', 'Sent a funding reminder for ' + id + ' (expires Nov 28)');
      b.textContent = 'Reminder sent'; b.disabled = true; toast(id + ': funding reminder sent to the buyer');
    } else if (kind === 'expire') {
      tr.cells[4].innerHTML = '<span class="status st-dark">Expired · unfunded</span>';
      tr.cells[5].innerHTML = '<span class="sub">Closed</span>';
      addAudit('Priya Nair', 'Expired ' + id + ' early at the buyer\u2019s request (unfunded, nothing to refund)');
      toast(id + ' expired and closed');
    }
  });

  /* ---------------- Support cases ---------------- */
  el('case-list').addEventListener('change', function (e) {
    var sel = e.target.closest('[data-assign]'); if (!sel) return;
    var id = sel.closest('[data-caseitem]').getAttribute('data-caseitem');
    addAudit('Priya Nair', 'Assigned ' + id + ' to ' + sel.value);
    toast(id + ' assigned to ' + sel.value);
  });
  el('case-list').addEventListener('click', function (e) {
    var b = e.target.closest('[data-cact]'); if (!b) return;
    var row = b.closest('[data-caseitem]');
    var id = row.getAttribute('data-caseitem');
    var kind = b.getAttribute('data-cact');
    var label = row.querySelector('b').textContent;
    if (kind === 'verify') {
      b.textContent = 'Verification started'; b.disabled = true;
      addAudit('Priya Nair', 'Started verification on ' + id + ' (callback to the number on file + SCR-22 screening; 24h hold applies)');
      toast(id + ': verification started · callback and screening running');
      return;
    }
    if (kind === 'resolve') {
      var note = row.querySelector('[data-note]');
      if (note && !note.value.trim()) { toast('A resolution note is required'); note.focus(); return; }
      row.innerHTML = '<span class="dot" style="background:#2f6b4f"></span><div><b>' + id + ' · Resolved</b><p>' + label + (note && note.value.trim() ? ' · Note: ' + note.value.trim() : '') + '</p></div><span class="status st-green" style="margin-left:auto">Resolved</span>';
      addAudit('Priya Nair', 'Resolved ' + id + (note && note.value.trim() ? ': ' + note.value.trim() : ''));
      toast(id + ' resolved and logged');
      return;
    }
    row.innerHTML = '<span class="dot" style="background:#e8933c"></span><div><b>' + id + ' · Escalated</b><p>' + label + ' · Escalated to Sofia Reyes, Support Lead, with the full case history.</p></div><span class="status st-amber" style="margin-left:auto">Escalated</span>';
    addAudit('Priya Nair', 'Escalated ' + id + ' to the Support Lead');
    toast(id + ' escalated');
  });

  /* ---------------- Disputes and claims ---------------- */
  var UPHOLD = {
    'DSP-501': 'Upheld · $1,840 credited to the buyer, recovered from the seller\u2019s next payout',
    'DSP-502': 'Upheld · $12,984 for the refused cases held from escrow for the buyer',
    'DSP-499': 'Upheld (goodwill) · $310 credited to the buyer'
  };
  el('dispute-list').addEventListener('click', function (e) {
    var b = e.target.closest('[data-dact]'); if (!b) return;
    var row = b.closest('[data-dispute]');
    var id = row.getAttribute('data-dispute');
    var kind = b.getAttribute('data-dact');
    var note = row.querySelector('[data-note]');
    if (note && !note.value.trim()) { toast('A decision note is required'); note.focus(); return; }
    var label = row.querySelector('b').textContent;
    var done;
    if (kind === 'file') done = 'Insurance claim filed · CLM-88 · logger and reefer evidence sent to the cargo insurer';
    else if (kind === 'uphold') done = UPHOLD[id] || 'Upheld for the buyer';
    else done = 'Denied · reasons sent to both parties';
    row.innerHTML = '<span class="dot" style="background:#2f6b4f"></span><div><b>' + id + ' · ' + done.split('·')[0].trim() + '</b><p>' + label + ' · ' + done + (note && note.value.trim() ? ' · Note: ' + note.value.trim() : '') + '</p></div><span class="status st-green" style="margin-left:auto">Decided</span>';
    if (kind === 'file') { var cc = el('claims-count'); if (cc) cc.textContent = '1 open · CLM-88'; }
    addAudit('Priya Nair', 'Decided ' + id + ': ' + done);
    toast(id + ' decided and logged');
  });

  /* ---------------- Partners ---------------- */
  el('pane-partners').addEventListener('click', function (e) {
    var b = e.target.closest('[data-nudge]'); if (!b) return;
    addAudit('Priya Nair', 'Nudged ' + b.getAttribute('data-nudge') + ' (rate card expires Dec 31)');
    b.textContent = 'Nudged · logged'; b.disabled = true;
    toast('Renewal nudge sent and logged');
  });

  /* ---------------- Payments actions ---------------- */
  el('pay-attn').addEventListener('click', function (e) {
    var b = e.target.closest('[data-pact]'); if (!b) return;
    var row = b.closest('[data-pay]');
    var kind = b.getAttribute('data-pact');
    if (kind === 'retry') {
      row.innerHTML = '<span class="dot" style="background:#2f6b4f"></span><div><b>Failed payout · AP-2031 · Retried</b><p>Corrected bank details verified by callback to Prairie Grains; payout re-issued by the payments partner as STL-8790-R.</p></div><span class="status st-green" style="margin-left:auto">Retried</span>';
      var ap = el('attn-payout'); if (ap) ap.style.display = 'none';
      addAudit('Priya Nair', 'Verified corrected bank details and retried the failed payout on AP-2031, $21,480 (STL-8790-R)');
      toast('AP-2031 payout retried');
    } else {
      row.innerHTML = '<span class="dot" style="background:#2f6b4f"></span><div><b>Membership payment failed · Windy City Organics · Notice sent</b><p>Dunning notice sent with a card-update link. Retry runs in 3 days; the plan downgrades to Free at the cycle end if it stays unpaid. CASE-106 tracks the customer side.</p></div><span class="status st-blue" style="margin-left:auto">Dunning</span>';
      addAudit('Priya Nair', 'Sent dunning notice to Windy City Organics (Growth $299 card declined)');
      toast('Dunning notice sent');
    }
  });

  /* ---------------- Business detail ---------------- */
  var BIZX = {
    'Northwind Foods Co.': { contact: ['Maya Chen', 'Owner · maya@northwindfoods.ca'], joined: 'Sep 2026', members: 6, score: '92%', open: ['CASE-104 · payout bank change in verification', 'LBL-2041 · label review on AP-2041'] },
    'Great Lakes Grocery': { contact: ['Dana Whitfield', 'Imports manager · dana@greatlakesgrocery.com'], joined: 'Sep 2026', members: 11, score: '96%', open: ['Nothing open'] },
    'Lakeshore Provisions': { contact: ['Tom Bergeron', 'Owner · tom@lakeshoreprovisions.com'], joined: 'Oct 2026', members: 3, score: '94%', open: ['DSP-501 · crushed-cases dispute (as buyer)'] },
    'De Markt BV': { contact: ['Sanne de Vries', 'Head of imports · sanne@demarkt.nl'], joined: 'Oct 2026', members: 8, score: '95%', open: ['DSP-502 · excursion claim on AP-2046', 'DSP-499 · storage chargeback request'] },
    'Borough Pantry': { contact: ['Ellie Hart', 'Buyer · ellie@boroughpantry.co.uk'], joined: 'Oct 2026', members: 4, score: '97%', open: ['CASE-105 · asking why RB-1044 has not shipped'] },
    'Coastal Catch Seafood': { contact: ['Ruth MacLeod', 'Owner · ruth@coastalcatch.ca'], joined: 'Oct 2026', members: 5, score: '90%', open: ['DSP-502 · excursion claim on AP-2046 (as seller)'] },
    'Windy City Organics': { contact: ['Alex Romero', 'Owner · alex@windycityorganics.com'], joined: 'Nov 2026', members: 2, score: '81%', open: ['CASE-106 · Growth card declined · dunning running'] },
    'Harbour Pantry': { contact: ['Jack Morrison', 'Owner · jack@harbourpantry.com.au'], joined: 'Nov 2026', members: 3, score: 'New', open: ['RB-1041 · interest shown, not funded · expires Nov 28'] },
    'Prairie Grains Co.': { contact: ['James Cardinal', 'Owner · james@prairiegrains.ca'], joined: 'Sep 2026', members: 4, score: '95%', open: ['CASE-107 · label question for a new SKU'] }
  };
  function bizx(b) {
    return BIZX[b.name] || { contact: ['Business owner', 'Via the workspace'], joined: '2026', members: 3, score: 'Good', open: ['Nothing open'] };
  }
  function openBiz(name) {
    var b = BUSINESSES.filter(function (x) { return x.name === name; })[0]; if (!b) return;
    var x = bizx(b);
    el('bd-title').textContent = b.name;
    var st = el('bd-standing'); st.innerHTML = b.standingHtml;
    el('bd-sub').textContent = b.based + ' · ' + b.plan + ' · Joined ' + x.joined;
    el('bd-kv').innerHTML =
      '<div><b>' + money(b.vol) + '</b><span>Volume YTD</span></div>' +
      '<div><b>' + x.score + '</b><span>Compliance score</span></div>' +
      '<div><b>' + x.members + '</b><span>Team members</span></div>' +
      '<div><b>' + (b.role === 'both' ? 'Exporter + Importer' : b.role.charAt(0).toUpperCase() + b.role.slice(1)) + '</b><span>Role on the network</span></div>';
    el('bd-people').innerHTML =
      '<div class="checkline"><span>' + x.contact[0] + '</span><span class="st">' + x.contact[1] + '</span></div>' +
      '<div class="checkline"><span>Team</span><span class="st">' + x.members + ' members · owner invites and roles are managed by the business</span></div>' +
      '<div class="checkline"><span>Payout account</span><span class="st">Verified at KYB · screened weekly</span></div>';
    el('bd-open').innerHTML = x.open.map(function (o) { return '<div class="checkline"><span>' + o + '</span></div>'; }).join('');
    var key = b.shipKey || b.name;
    var ships = SHIPMENTS.filter(function (sh) { return sh.from === key || sh.to === key; });
    el('bd-ships').innerHTML = ships.length ? ships.map(function (sh) {
      return '<div class="checkline"><span class="mono">' + sh.id + '</span><span class="st">' + sh.route + ' · ' + money(sh.value) + ' · <span class="status ' + sh.st + '">' + sh.status + '</span> <button class="btn btn-sm" data-bd-ship="' + sh.id + '">Open</button></span></div>';
    }).join('') : '<p class="sub" style="margin:0">No shipments in the demo set for this business yet.</p>';
    el('bd-comp').innerHTML =
      '<div class="checkline"><span>KYB verification</span><span class="st"><span class="status st-green">Verified</span></span></div>' +
      '<div class="checkline"><span>Sanctions and denied-party screening</span><span class="st"><span class="status st-green">Clear · re-screened weekly</span></span></div>' +
      '<div class="checkline"><span>Compliance score</span><span class="st">' + x.score + ' · labels, classifications and inspections on record</span></div>';
    var act = el('bd-actions');
    if (b.standing === 'suspended') {
      act.innerHTML = '<b>Admin actions</b><p class="sub">This business is suspended: it cannot create shipments or requests, but in-flight trades finish and payouts for delivered goods still run. Suspension is a Compliance or Administrator action and is always logged.</p><button class="btn btn-primary" id="bd-reinstate">Reinstate business</button> <button class="btn" id="bd-msg">Message business</button>';
      el('bd-reinstate').addEventListener('click', function () {
        b.standing = 'good'; b.standingHtml = '<span class="status st-green">Good</span>'; renderBiz();
        addAudit('Priya Nair', 'Reinstated ' + b.name); toast(b.name + ' reinstated'); openBiz(b.name);
      });
    } else {
      act.innerHTML = '<b>Admin actions</b><p class="sub">Suspension pauses new trade, never in-flight trades or earned payouts. Watch flags the business in the directory and on every queue it touches.</p><button class="btn" id="bd-watch">Place on watch</button> <button class="btn" id="bd-suspend">Suspend exporting and buying</button> <button class="btn" id="bd-msg">Message business</button>';
      el('bd-watch').addEventListener('click', function () {
        b.standing = 'watch'; b.standingHtml = '<span class="status st-amber">Watch · flagged by ops</span>'; renderBiz();
        addAudit('Priya Nair', 'Placed ' + b.name + ' on watch'); toast(b.name + ' is on watch'); openBiz(b.name);
      });
      el('bd-suspend').addEventListener('click', function () {
        b.standing = 'suspended'; b.standingHtml = '<span class="status st-red">Suspended · trade paused</span>'; renderBiz();
        addAudit('Priya Nair', 'Suspended ' + b.name + ' (new trade paused; in-flight trades and earned payouts unaffected)'); toast(b.name + ' suspended'); openBiz(b.name);
      });
    }
    el('bd-msg').addEventListener('click', function () { addAudit('Priya Nair', 'Messaged ' + b.name + ' from the admin console'); toast('Message sent to ' + b.name + ' (lands in their workspace)'); });
    go('bizdetail');
  }
  el('biz-rows').addEventListener('click', function (e) {
    var tr = e.target.closest('[data-biz]'); if (tr) openBiz(tr.getAttribute('data-biz'));
  });
  el('bd-ships') && el('pane-bizdetail').addEventListener('click', function (e) {
    var b = e.target.closest('[data-bd-ship]'); if (b) openShipment(b.getAttribute('data-bd-ship'));
  });

  /* ---------------- State rollout checklists ---------------- */
  var enabledStates = 6;
  el('pane-corridors').addEventListener('change', function (e) {
    var chk = e.target.closest('[data-chk]'); if (!chk) return;
    var block = chk.closest('[data-state]');
    chk.closest('.chk').classList.toggle('done', chk.checked);
    var total = block.querySelectorAll('[data-chk]').length;
    var done = block.querySelectorAll('[data-chk]:checked').length;
    var st = block.querySelector('[data-state-status]');
    st.textContent = done + ' of ' + total + (done === total ? ' · ready to enable' : ' · open items remain');
    st.className = 'status ' + (done === total ? 'st-green' : 'st-amber');
    block.querySelector('[data-enable]').disabled = done !== total;
  });
  el('pane-corridors').addEventListener('click', function (e) {
    var en = e.target.closest('[data-enable]');
    if (en) {
      var block = en.closest('[data-state]'); var name = block.getAttribute('data-state');
      en.outerHTML = '<button class="btn btn-sm btn-primary" data-confirm="' + name + '">Confirm enablement (Amara Osei, Administrator)</button>';
      addAudit('Priya Nair', 'Completed the ' + name + ' structure checklist and requested enablement (dual control)');
      toast(name + ' checklist complete · an Administrator confirms the enablement');
      return;
    }
    var cf = e.target.closest('[data-confirm]');
    if (cf) {
      var block2 = cf.closest('[data-state]'); var name2 = block2.getAttribute('data-state');
      block2.querySelectorAll('[data-chk]').forEach(function (c) { c.disabled = true; });
      var st2 = block2.querySelector('[data-state-status]');
      st2.textContent = 'Enabled · exporting live'; st2.className = 'status st-green';
      cf.outerHTML = '<span class="sub">Enabled Nov 26 · dual control completed</span>';
      enabledStates++;
      addAudit('Amara Osei', 'Enabled exporting for ' + name2 + ' (checklist completed by Priya Nair, confirmed by Administrator)');
      toast(name2 + ' is now enabled for exporting · ' + enabledStates + ' states live');
    }
  });

  /* ---------------- Team actions ---------------- */
  el('team-tbody').addEventListener('click', function (e) {
    var b = e.target.closest('[data-team]'); if (!b) return;
    var tr = b.closest('tr');
    var name = tr.querySelector('b').textContent;
    var kind = b.getAttribute('data-team');
    if (kind === 'revoke') { tr.remove(); addAudit('Priya Nair', 'Revoked a pending employee invite'); toast('Invite revoked'); return; }
    if (b.textContent === 'Deactivate') {
      tr.cells[3].innerHTML = '<span class="status st-red">Deactivated</span>'; b.textContent = 'Reactivate';
      addAudit('Priya Nair', 'Deactivated employee account: ' + name); toast(name + ' deactivated · access ends immediately');
    } else {
      tr.cells[3].textContent = 'Just now'; b.textContent = 'Deactivate';
      addAudit('Priya Nair', 'Reactivated employee account: ' + name); toast(name + ' reactivated');
    }
  });

  /* ---------------- Global search ---------------- */
  el('gq').addEventListener('keydown', function (e) {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    var v = el('gq').value.trim(); if (!v) return;
    var lv = v.toLowerCase();
    var ship = SHIPMENTS.filter(function (sh) { return sh.id.toLowerCase().indexOf(lv) !== -1; })[0];
    if (ship) { openShipment(ship.id); return; }
    if (/^rb-/i.test(v)) { go('escrow'); toast(v.toUpperCase() + ' is in Requests & Escrow'); return; }
    var biz = BUSINESSES.filter(function (b) { return b.name.toLowerCase().indexOf(lv) !== -1; })[0];
    if (biz) { openBiz(biz.name); return; }
    toast('No match in the demo data for "' + v + '"');
  });

  /* ---------------- Team ---------------- */
  el('invite-btn').addEventListener('click', function () {
    var tb = el('team-tbody');
    var tr = document.createElement('tr');
    tr.innerHTML = '<td><b>New invite</b></td><td>Support</td><td>Businesses, cases</td><td><span class="status st-amber">Invite sent</span></td><td><button class="btn btn-sm" data-team="revoke">Revoke invite</button></td>';
    tb.appendChild(tr);
    addAudit('Priya Nair', 'Invited a new employee (Support role)');
    toast('Employee invite sent');
  });
})();
