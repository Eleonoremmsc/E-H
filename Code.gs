// ================================================
// Éléonore & Hubert — RSVP Backend
// Google Apps Script Web App
//
// SETUP:
// 1. Open script.google.com → New project → paste this file
// 2. Set WEBSITE_URL below to your Netlify URL
// 3. Deploy → New deployment → Web App
//    Execute as: Me | Who has access: Anyone
// 4. Copy the deployment URL → paste into script.js RSVP_ENDPOINT
// 5. Share the Google Sheet with your Apps Script project's service
//    account email (shown in Deploy → Manage deployments)
// ================================================

const SHEET_ID       = '1DgTfgjqHhAbPp5FPUCfmVoiwKjCCI348BPl_iIcHhDk';
const SHEET_NAME     = 'RSVPs';
const GUESTS_NAME    = 'Guests';
const GUESTLIST_NAME = 'Invites';  // tab holding the invited guest list
const SONGS_NAME     = 'Songs';    // playlist suggestions from the welcome page
const WEBSITE_URL    = 'https://eleonorehubert2027.netlify.app';
const SENDER_NAME    = 'Éléonore & Hubert';

// ── Entry points ─────────────────────────────────

// doGet/doPost only ever receive an event object from a real web request.
// Running them by hand from the editor passes nothing, so guard the access
// and say so plainly rather than throwing a confusing TypeError.
function doGet(e) {
  if (!e) return jsonOut({ error: 'Run checkSetup() or testSearch() instead — ' +
                                  'doGet only works when called over the web.' });
  const token  = (e.parameter || {}).token;
  const result = token ? getByToken(token) : { error: 'No token' };
  return jsonOut(result);
}

function doPost(e) {
  if (!e) return jsonOut({ error: 'Run checkSetup() or testSearch() instead — ' +
                                  'doPost only works when called over the web.' });
  try {
    const data   = JSON.parse((e.postData || {}).contents || '{}');
    const action = data.action;
    let result;
    if      (action === 'submit')        result = handleSubmit(data);
    else if (action === 'update')        result = handleUpdate(data);
    else if (action === 'lookupByName')  result = lookupByName(data);
    else if (action === 'lookupByToken') result = lookupByToken(data);
    else if (action === 'addSong')       result = addSong(data);
    else if (action === 'listSongs')     result = listSongs();
    else if (action === 'listGifts')     result = listGifts();
    else if (action === 'addContribution') result = addContribution(data);
    else                                  result = { error: 'Unknown action' };
    return jsonOut(result);
  } catch (err) {
    return jsonOut({ error: err.message });
  }
}

// ── Handlers ──────────────────────────────────────

function handleSubmit(data) {
  const invalid = validateRSVP(data);
  if (invalid) return { error: invalid };

  const sheet = getSheet();
  const rows  = sheet.getDataRange().getValues();
  const email = data.email.trim().toLowerCase();
  const householdToken = (data.householdToken || '').trim();

  // Already on file — by recognized household, or by email as a safety
  // net — treat it as an edit to their existing response, not a duplicate.
  for (let i = 1; i < rows.length; i++) {
    const rowToken = (rows[i][9] || '').toString().trim();
    const rowEmail = (rows[i][2] || '').toString().trim().toLowerCase();
    if ((householdToken && rowToken === householdToken) || rowEmail === email) {
      return handleUpdate(Object.assign({}, data, { token: rows[i][7] }));
    }
  }

  const token   = generateToken();
  const id      = 'rsvp_' + Date.now();
  const now     = new Date().toISOString();
  const editUrl = `${WEBSITE_URL}?rsvp=${token}`;

  sheet.appendRow([
    id,
    now,
    data.email,
    data.lastName,
    data.firstName,
    data.address,
    JSON.stringify(data.attendees || []),
    token,
    now,  // updatedAt
    householdToken || 'Self-added',
    data.country || '',
  ]);

  // Captured straight after the append so the confirmation result lands on
  // the row we just wrote.
  const row = sheet.getLastRow();
  sheet.getRange(row, 13).setValue(data.phone || '');

  writeGuests(id, now, data);
  markHouseholdResponded(householdToken);

  // Recorded because the send is allowed to fail without failing the RSVP —
  // this column is the only way to see afterwards who never got their
  // confirmation and needs chasing by hand.
  const emailSent = trySendEmail(data, editUrl, false);
  sheet.getRange(row, 12).setValue(emailSent ? 'sent' : 'NOT SENT');

  return { success: true, token, editUrl, emailSent };
}

function handleUpdate(data) {
  const invalid = validateRSVP(data);
  if (invalid) return { error: invalid };
  if (!data.token) return { error: 'Missing edit token' };

  const sheet = getSheet();
  const rows  = sheet.getDataRange().getValues();
  const token = data.token;

  for (let i = 1; i < rows.length; i++) {
    if (rows[i][7] === token) {
      const row = i + 1;
      const id  = rows[i][0];
      const submitted = rows[i][1];
      const householdToken = (data.householdToken || rows[i][9] || '').toString().trim();

      sheet.getRange(row, 3).setValue(data.email);
      sheet.getRange(row, 4).setValue(data.lastName);
      sheet.getRange(row, 5).setValue(data.firstName);
      sheet.getRange(row, 6).setValue(data.address);
      sheet.getRange(row, 7).setValue(JSON.stringify(data.attendees || []));
      sheet.getRange(row, 9).setValue(new Date().toISOString());
      sheet.getRange(row, 10).setValue(householdToken || 'Self-added');
      sheet.getRange(row, 11).setValue(data.country || '');
      sheet.getRange(row, 13).setValue(data.phone || '');

      writeGuests(id, submitted, data, true);
      markHouseholdResponded(householdToken);

      const editUrl = `${WEBSITE_URL}?rsvp=${token}`;
      const emailSent = trySendEmail(data, editUrl, true);
      sheet.getRange(row, 12).setValue(emailSent ? 'sent' : 'NOT SENT');
      return { success: true, token, editUrl, emailSent };
    }
  }
  return { error: 'RSVP not found' };
}

// ── Validation ────────────────────────────────────
// Minimal shape checks — the site itself is password-gated, so this just
// guards against malformed/empty payloads reaching the sheet.

function validateRSVP(data) {
  if (!data) return 'Missing data';
  const email = (data.email || '').trim();
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return 'Invalid email';
  if (!(data.firstName || '').trim()) return 'Missing first name';
  if (!(data.lastName || '').trim()) return 'Missing last name';
  if (!Array.isArray(data.attendees) || data.attendees.length === 0) return 'At least one attendee is required';
  return null;
}

function getByToken(token) {
  const sheet = getSheet();
  const rows  = sheet.getDataRange().getValues();
  for (let i = 1; i < rows.length; i++) {
    if (rows[i][7] === token) {
      return {
        success: true,
        data: {
          email:          rows[i][2],
          phone:          rows[i][12] || '',
          lastName:       rows[i][3],
          firstName:      rows[i][4],
          address:        rows[i][5],
          country:        rows[i][10] || '',
          attendees:      JSON.parse(rows[i][6] || '[]'),
          householdToken: rows[i][9] || '',
        },
      };
    }
  }
  return { error: 'Not found' };
}

// ── Guest recognition (name lookup, no login) ─────
// Sheet1 holds ONE ROW PER GUEST. Everyone on the same invitation card
// shares a household_token, so matching any one person returns their whole
// household — one RSVP still covers the card. Matching is fuzzy (accent and
// typo tolerant) and always returns candidates for the guest to confirm; it
// never silently assumes a match.
//
// Sheet1 columns:
//   0 guest_id        3 household_id     6 side       9  phone
//   1 first_name      4 household_token  7 language   10 rsvp_status
//   2 last_name       5 party_size       8 email      11 note
//                                                     12 address
//                                                     13 country

function lookupByName(data) {
  const qTokens = tokenize(normalizeName(data && data.name));
  if (qTokens.length === 0) return { success: true, matches: [] };

  // Deliberately returns names only, never the address or country on file:
  // clicking "that's me" is not proof of identity, so a name search must not
  // be able to read back where somebody lives. Guests type their own address.
  //
  // Score every named guest, then keep each household's best-scoring member.
  // Remember which member that was: they are almost certainly the person
  // filling the form, so they should be offered as the contact.
  const best = {};
  const bestMember = {};
  getGuestListRows().forEach(function(g) {
    if (!g.token || !g.firstName) return;
    const r = scoreAgainst(qTokens, g.nameTokens);
    if (r.score < 0.55) return;
    const cur = best[g.token];
    if (!cur || r.matched > cur.matched ||
        (r.matched === cur.matched && r.score > cur.score)) {
      best[g.token] = r;
      bestMember[g.token] = g.guestId;
    }
  });

  const ranked = Object.keys(best)
    .map(function(tok) {
      return { token: tok, score: best[tok].score, matched: best[tok].matched };
    })
    .sort(function(a, b) { return (b.matched - a.matched) || (b.score - a.score); });

  // Once something matches more of the name than the rest, the rest are noise
  // rather than alternatives: someone who typed their full name should not
  // have to pick their own household out of every family sharing its surname,
  // nor out of everyone who happens to share their first name. Ties are still
  // all shown — a bare surname legitimately matches many households.
  const top = ranked[0];
  const households = groupHouseholds();
  const matches = (top ? ranked.filter(function(r) {
      return r.matched === top.matched && r.score >= top.score - MATCH_MARGIN;
    }) : [])
    .slice(0, 5)
    .map(function(x) {
      const members = households[x.token] || [];
      return {
        token:     x.token,
        label:     buildHouseholdLabel(members),
        partySize: members.length,
        guests:    orderGuests(members, bestMember[x.token]),
      };
    });

  return { success: true, matches: matches };
}

// One address per invitation: take the first one recorded against any member.
function householdField(members, key) {
  for (let i = 0; i < members.length; i++) {
    if (members[i][key]) return members[i][key];
  }
  return '';
}

// Household members as plain names for the form to pre-fill, with the
// person who matched the search first so they land in the contact fields.
function orderGuests(members, firstGuestId) {
  const head = [], tail = [];
  members.forEach(function(m) {
    const entry = { firstName: m.firstName, lastName: m.lastName };
    if (firstGuestId && m.guestId === firstGuestId) head.push(entry);
    else tail.push(entry);
  });
  return head.concat(tail);
}

function lookupByToken(data) {
  const token = ((data && data.householdToken) || '').trim();
  if (!token) return { error: 'Missing token' };

  const members = groupHouseholds()[token];
  if (!members || members.length === 0) return { error: 'Not found' };

  const sheet = getSheet();
  const rows  = sheet.getDataRange().getValues();
  for (let i = 1; i < rows.length; i++) {
    if ((rows[i][9] || '').toString().trim() === token) {
      return {
        success:   true,
        status:    'responded',
        label:     buildHouseholdLabel(members),
        editToken: rows[i][7],
        data: {
          email:     rows[i][2],
          phone:     rows[i][12] || '',
          lastName:  rows[i][3],
          firstName: rows[i][4],
          address:   rows[i][5],
          country:   rows[i][10] || '',
          attendees: JSON.parse(rows[i][6] || '[]'),
        },
      };
    }
  }

  return {
    success:   true,
    status:    'pending',
    label:     buildHouseholdLabel(members),
    partySize: members.length,
    guests:    orderGuests(members, null),
  };
}

function markHouseholdResponded(householdToken) {
  if (!householdToken || householdToken === 'Self-added') return;
  const sheet = getGuestListSheet();
  if (!sheet) return;
  const rows = sheet.getDataRange().getValues();
  // One row per guest now, so flag every member of the household.
  for (let i = 1; i < rows.length; i++) {
    if ((rows[i][4] || '').toString().trim() === householdToken) {
      sheet.getRange(i + 1, 11).setValue('Responded');
    }
  }
}

// "Barthold & Katrin Albrecht", or "Valérie Huyghues Despointes &
// Yves-Marie de Malleray" when a card carries two surnames. Unnamed seats
// are summarised rather than shown as blanks.
function buildHouseholdLabel(members) {
  const named   = members.filter(function(m) { return m.firstName; });
  const unnamed = members.length - named.length;

  let label;
  if (named.length === 0) {
    label = members.length ? (members[0].lastName || 'Guest') : 'Guest';
  } else {
    const surnames = named.map(function(m) { return m.lastName; });
    const oneSurname = surnames.every(function(sn) { return sn === surnames[0]; });
    if (oneSurname) {
      label = named.map(function(m) { return m.firstName; }).join(' & ');
      if (surnames[0]) label += ' ' + surnames[0];
    } else {
      label = named.map(function(m) {
        return (m.firstName + ' ' + m.lastName).trim();
      }).join(' & ');
    }
  }

  if (unnamed > 0) label += ' +' + unnamed + (unnamed === 1 ? ' guest' : ' guests');
  return label;
}

function groupHouseholds() {
  const out = {};
  getGuestListRows().forEach(function(g) {
    if (!g.token) return;
    if (!out[g.token]) out[g.token] = [];
    out[g.token].push(g);
  });
  return out;
}

function getGuestListRows() {
  const sheet = getGuestListSheet();
  if (!sheet) return [];
  const rows = sheet.getDataRange().getValues();
  const out = [];
  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    if (!r[0]) continue; // skip blank rows
    out.push({
      guestId:     r[0],
      firstName:   (r[1] || '').toString().trim(),
      lastName:    (r[2] || '').toString().trim(),
      householdId: r[3],
      token:       (r[4] || '').toString().trim(),
      partySize:   r[5],
      side:        r[6],
      language:    r[7],
      email:       r[8],
      phone:       r[9],
      rsvpStatus:  r[10],
      note:        r[11],
      address:     (r[12] || '').toString().trim(),
      country:     (r[13] || '').toString().trim(),
      nameTokens:  tokenize(normalizeName([r[1], r[2]].join(' '))),
    });
  }
  return out;
}

// ══════════════════════════════════════════════════
// COMPARING AN UPDATED CARTON LIST AGAINST THE LIVE ONE
//
// Set CARTONS_TAB to the tab holding the corrected invitation list in its
// original per-card form (Prénom / Nom / Supplément / Prénom Femme / Nb,
// with an "Invit" tag), then run compareGuestLists() from the editor. It
// expands those cards into individual people the same way the first import
// did and writes a report tab listing who to add and who to remove.
//
// It only ever reads. Nothing on Invites is changed.
// ══════════════════════════════════════════════════

// The NAME OF YOUR TAB goes inside the quotes below — "CARTONS_TAB" is this
// setting's name in the script, not a name to give the tab. If your tab is
// called something else, either rename it to match or change the quoted text.
// Failing that, any tab whose row 1 has Prénom / Nom / Nb is found anyway.
const CARTONS_TAB = 'Cartons';        // tab with the updated per-card list
const COMPARE_REPORT_TAB = 'List comparison';

// Finds the updated per-card list. Tries the configured name first, then
// falls back to recognising the tab by its headers, so the comparison does
// not depend on what the tab happens to be called.
function getCartonsSheet() {
  const ss = SpreadsheetApp.openById(SHEET_ID);
  const named = ss.getSheetByName(CARTONS_TAB);
  if (named) return named;

  const reserved = [SHEET_NAME, GUESTS_NAME, GUESTLIST_NAME, COMPARE_REPORT_TAB];
  const sheets = ss.getSheets();
  for (let i = 0; i < sheets.length; i++) {
    const sheet = sheets[i];
    if (reserved.indexOf(sheet.getName()) !== -1) continue;
    if (sheet.getLastRow() < 2 || sheet.getLastColumn() < 2) continue;
    const header = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0]
      .map(function(h) { return (h || '').toString().toLowerCase().trim(); });
    const hasFirst = header.indexOf('prénom') !== -1 || header.indexOf('prenom') !== -1;
    const hasLast  = header.indexOf('nom') !== -1;
    const hasCount = header.indexOf('nb') !== -1;
    if (hasFirst && hasLast && hasCount) return sheet;
  }
  return null;
}

function compareGuestLists() {
  const ss = SpreadsheetApp.openById(SHEET_ID);
  const cartons = getCartonsSheet();
  if (!cartons) {
    Logger.log('PROBLEM: could not find the updated card list.');
    Logger.log('Tabs present: ' + ss.getSheets().map(function(s) { return s.getName(); }).join(', '));
    Logger.log('CARTONS_TAB is a setting in this script, not the name of the tab. ' +
               'Either rename your tab to "' + CARTONS_TAB + '", or edit line ' +
               '`const CARTONS_TAB = \'' + CARTONS_TAB + '\';` so the quoted text ' +
               'matches your tab\'s real name.');
    Logger.log('The tab is also found automatically if row 1 contains the ' +
               'headers Prénom, Nom and Nb.');
    return;
  }
  Logger.log('Reading updated card list from tab "' + cartons.getName() + '".');

  const wanted  = expandCartons(cartons);            // from the updated list
  const current = getGuestListRows().filter(function(g) { return g.firstName || g.lastName; });

  if (wanted.length === 0) {
    Logger.log('PROBLEM: read 0 guests from "' + CARTONS_TAB + '". Expected columns ' +
               'Prénom / Nom / Supplément / Prénom Femme / Nb with an "Invit" tag.');
    return;
  }

  const key = function(o) { return normalizeName((o.firstName || '') + ' ' + (o.lastName || '')); };

  const currentByKey = {};
  current.forEach(function(g) {
    const k = key(g);
    if (!currentByKey[k]) currentByKey[k] = [];
    currentByKey[k].push(g);
  });
  const wantedByKey = {};
  wanted.forEach(function(g) {
    const k = key(g);
    if (!wantedByKey[k]) wantedByKey[k] = [];
    wantedByKey[k].push(g);
  });

  // Unnamed placeholder seats can't be compared by name; count them instead.
  const toAdd    = wanted.filter(function(g)  { return g.firstName && !currentByKey[key(g)]; });
  const toRemove = current.filter(function(g) { return g.firstName && !wantedByKey[key(g)]; });

  // A corrected spelling shows up as one removal plus one addition. Pair
  // those up so they aren't actioned as a delete and a re-add.
  // Anchor on the surname: same family plus a recognisably similar first
  // name is a corrected spelling, whereas two different people in one family
  // ("Marcus" vs "Anne-Françoise" Zuhorn) share a surname and nothing else.
  // A blended score over the whole name cannot separate those two cases.
  const renames = [];
  const addedUsed = {};
  toRemove.forEach(function(gone) {
    let best = null, bestScore = 0;
    toAdd.forEach(function(added, i) {
      if (addedUsed[i]) return;
      const surnameSim = nameRatio(normalizeName(gone.lastName),  normalizeName(added.lastName));
      const firstSim   = nameRatio(normalizeName(gone.firstName), normalizeName(added.firstName));
      if (surnameSim < 0.85 || firstSim < 0.5) return;
      const s = (surnameSim + firstSim) / 2;
      if (s > bestScore) { bestScore = s; best = { added: added, i: i }; }
    });
    if (best) {
      addedUsed[best.i] = true;
      renames.push({ from: gone, to: best.added, score: bestScore });
    }
  });
  const renamedFrom = {}, renamedTo = {};
  renames.forEach(function(r) { renamedFrom[key(r.from)] = true; renamedTo[key(r.to)] = true; });

  const realAdds    = toAdd.filter(function(g)    { return !renamedTo[key(g)]; });
  const realRemoves = toRemove.filter(function(g) { return !renamedFrom[key(g)]; });

  // ── write the report ──────────────────────────────
  let out = ss.getSheetByName(COMPARE_REPORT_TAB);
  if (out) out.clear(); else out = ss.insertSheet(COMPARE_REPORT_TAB);

  const rows = [['Action', 'First name', 'Last name', 'Household / context', 'Note']];
  realAdds.forEach(function(g) {
    rows.push(['ADD', g.firstName, g.lastName, g.card || '', 'in updated list, not on the site']);
  });
  realRemoves.forEach(function(g) {
    rows.push(['REMOVE', g.firstName, g.lastName, g.householdId || '',
               'on the site, not in the updated list']);
  });
  renames.forEach(function(r) {
    rows.push(['CHECK — renamed?', r.to.firstName, r.to.lastName, r.to.card || '',
               'was "' + r.from.firstName + ' ' + r.from.lastName + '" on the site']);
  });

  const wantedNamed  = wanted.filter(function(g) { return g.firstName; }).length;
  const currentNamed = current.filter(function(g) { return g.firstName; }).length;
  rows.push([]);
  rows.push(['SUMMARY', '', '', '',
             'updated list: ' + wanted.length + ' seats (' + wantedNamed + ' named) · ' +
             'site: ' + current.length + ' seats (' + currentNamed + ' named)']);

  out.getRange(1, 1, rows.length, 5).setValues(rows.map(function(r) {
    while (r.length < 5) r.push('');
    return r;
  }));
  out.setFrozenRows(1);

  Logger.log('To add: ' + realAdds.length + ' · to remove: ' + realRemoves.length +
             ' · possible renames: ' + renames.length);
  Logger.log('Updated list: ' + wanted.length + ' seats (' + wantedNamed + ' named). ' +
             'Site: ' + current.length + ' seats (' + currentNamed + ' named).');
  Logger.log('Full report written to the "' + COMPARE_REPORT_TAB + '" tab.');
}

// ── Carton parsing (mirrors the original import) ──

const CARTON_COUPLE_TITLES = ['mr et mme', 'm et mme', 'mr and mrs', 'herr und frau',
                              'monsieur et madame', 'mr & mme'];
const CARTON_SOLO_TITLES   = ['mademoiselle', 'monsieur', 'madame', 'melle', 'mlle', 'mrs',
                              'miss', 'herr', 'frau', 'mme', 'mr.', 'mr', 'ms', 'm.', 'dr'];
// French/English only: German "Frau Tina" is simply Ms Tina, not a husband's name.
const CARTON_WIFE_TITLES   = ['mme', 'madame', 'mrs'];
const CARTON_SEPARATORS    = /\s*(?:,|\+|\/|&|\bet\b|\band\b|\bund\b)\s*/i;
const CARTON_VAGUE         = /(et leurs enfants|and family|leurs enfants|^enfants\b|copine|\bamie?\b|xyz|nouvelle femme|soeur de pere)/i;

function cartonLeadingTitle(text) {
  const low = (text || '').toLowerCase().trim();
  for (let i = 0; i < CARTON_COUPLE_TITLES.length; i++) {
    if (low.indexOf(CARTON_COUPLE_TITLES[i]) === 0) return CARTON_COUPLE_TITLES[i];
  }
  for (let j = 0; j < CARTON_SOLO_TITLES.length; j++) {
    const t = CARTON_SOLO_TITLES[j];
    if (low.indexOf(t + ' ') === 0 || low === t) return t;
  }
  return '';
}

function cartonStripTitles(text) {
  let out = (text || '').trim();
  for (;;) {
    const t = cartonLeadingTitle(out);
    if (!t) return out.replace(/^[\s.,]+|[\s.,]+$/g, '');
    out = out.substring(t.length).replace(/^[\s.,]+/, '');
  }
}

function cartonSplitNames(text) {
  if (!text) return [];
  return text.split(CARTON_SEPARATORS)
    .map(function(p) { return cartonStripTitles(p); })
    .filter(function(n) { return n && !CARTON_VAGUE.test(n); });
}

function cartonHasCoupleTitle(text) {
  const low = (text || '').toLowerCase();
  for (let i = 0; i < CARTON_COUPLE_TITLES.length; i++) {
    if (low.indexOf(CARTON_COUPLE_TITLES[i]) !== -1) return true;
  }
  return false;
}

// Expand per-card rows into one entry per seat, matching the original import.
// Names a resolved column for the log, so a header that is read wrongly is
// visible in one line rather than inferred from the damage downstream.
function colName(header, i) {
  if (i === -1 || i === undefined) return '(none)';
  return '"' + (header[i] === undefined ? '?' : header[i]) + '"';
}

function expandCartons(sheet) {
  const rows = sheet.getDataRange().getValues();
  if (rows.length < 2) return [];

  // Locate columns by header name so a shifted layout still works.
  const header = rows[0].map(function(h) { return (h || '').toString().toLowerCase().trim(); });
  const taken = {};
  // Exact header matches first: "prénom" contains "nom", so a substring
  // search would resolve the surname column onto the first-name column.
  // Returns -1 when the column is genuinely not there; see below.
  const find = function(names) {
    for (let j = 0; j < names.length; j++) {
      for (let i = 0; i < header.length; i++) {
        if (!taken[i] && header[i] === names[j]) { taken[i] = true; return i; }
      }
    }
    for (let j = 0; j < names.length; j++) {
      for (let i = 0; i < header.length; i++) {
        if (!taken[i] && header[i].indexOf(names[j]) !== -1) { taken[i] = true; return i; }
      }
    }
    return -1;
  };
  let cTag   = find(['invite', 'invité']);
  let cFirst = find(['prénom', 'prenom', 'first name', 'first']);
  // The partner column has been called several things. "prénom partner" must
  // be tried before the bare "prénom" synonyms or it would never be reached,
  // and before "partner" so a column called only "Partner" still works.
  let cWife  = find(['prénom partner', 'prenom partner', 'prénom femme', 'prenom femme',
                     'prénom conjoint', 'prenom conjoint', 'partner', 'femme', 'épouse',
                     'epouse', 'conjoint', 'conjointe', 'spouse', 'wife']);
  let cLast  = find(['nom', 'last name', 'last', 'surname']);
  let cExtra = find(['supplément', 'supplement']);
  let cNb    = find(['nb', 'nombre', 'count']);

  // A column we cannot find by name is ABSENT, not at some guessed position.
  // These used to fall back to fixed indexes, so renaming "Prénom Femme" to
  // "Prénom Partner" silently resolved the partner onto "Enfants (sans diner)"
  // and every card with children produced a guest named "2" or "3".
  // The fixed positions are kept for a sheet whose header row says nothing at
  // all, which is the only case they were ever right for.
  if (cFirst === -1 || cLast === -1 || cNb === -1) {
    if (cTag   === -1) cTag   = 3;
    if (cFirst === -1) cFirst = 4;
    if (cWife  === -1) cWife  = 7;
    if (cLast  === -1) cLast  = 5;
    if (cExtra === -1) cExtra = 6;
    if (cNb    === -1) cNb    = 8;
  }
  Logger.log('Card columns read as — tag:' + colName(header, cTag) +
             ' first:' + colName(header, cFirst) + ' last:' + colName(header, cLast) +
             ' partner:' + colName(header, cWife) + ' extra:' + colName(header, cExtra) +
             ' nb:' + colName(header, cNb));

  const S = function(v) { return v === null || v === undefined ? '' : v.toString().trim(); };

  // Learn which given names this sheet uses after a masculine title, to
  // resolve "Mme <name> + <name>" single-seat cards.
  const masculine = {};
  rows.slice(1).forEach(function(r) {
    const f = S(r[cFirst]).toLowerCase();
    if (/^(mr |monsieur |herr |m\. )/.test(f) && !cartonHasCoupleTitle(f)) {
      // Only the name directly after the title belongs to the man. Cards
      // like "Mr Gabriel + Margot" list a partner too, and counting those
      // would mark plainly feminine names as masculine.
      const parts = cartonSplitNames(cartonStripTitles(S(r[cFirst])));
      if (parts.length) masculine[parts[0].toLowerCase()] = true;
    }
  });

  const out = [];
  let cardCounter = 0;
  rows.slice(1).forEach(function(r, idx) {
    const sheetRow = idx + 2;              // +1 for the header, +1 for 1-based rows
    if (S(r[cTag]) !== 'Invit') return;
    const first = S(r[cFirst]), extra = S(r[cExtra]), wife = S(r[cWife]);
    let last = S(r[cLast]);
    const nb = parseInt(S(r[cNb]), 10);
    if (!nb || nb < 1) return;

    let surnames = null;
    if (last.indexOf('/') !== -1) {
      const halves = last.split('/').map(function(h) { return h.trim(); }).filter(Boolean);
      if (halves.length === 2 && nb === 2) surnames = halves;
    }
    if (/\(/.test(last)) last = last.replace(/\s*\(.*?\)/g, '').trim();
    if (/^vient de se marier/i.test(last)) last = '';

    let names = [];
    if (nb === 1 && wife) {
      const t = cartonLeadingTitle(first);
      const titleName = cartonStripTitles(first);
      if (CARTON_WIFE_TITLES.indexOf(t) !== -1) {
        names = (masculine[wife.toLowerCase()] && !masculine[titleName.toLowerCase()])
          ? [titleName] : [wife];
      } else {
        names = cartonSplitNames(first);
      }
    } else {
      names = (surnames && first.indexOf('/') !== -1)
        ? first.split('/').map(function(h) { return cartonStripTitles(h); })
        : cartonSplitNames(first);
      if (wife && names.indexOf(wife) === -1) names = names.concat(cartonSplitNames(wife));
    }
    if (extra && !CARTON_VAGUE.test(extra)) names = names.concat(cartonSplitNames(extra));
    names = names.filter(Boolean);

    const cardLabel = (names[0] ? names[0] + ' ' : '') + last;
    cardCounter += 1;
    for (let seat = 0; seat < nb; seat++) {
      let fn = (names[seat] || '').replace(/[\s?]+$/, '').trim();
      let ln = surnames ? (surnames[Math.min(seat, surnames.length - 1)]) : last;
      if (fn && !ln && fn.indexOf(' ') !== -1) {
        const bits = fn.split(/\s+/);
        fn = bits[0];
        ln = bits.slice(1).join(' ');
      }
      // sheetRow lets the dashboard read other columns of the same card —
      // the Save the Date tick, for one — without re-deriving the expansion.
      out.push({ firstName: fn, lastName: ln, card: cardLabel.trim(),
                 cardIndex: cardCounter, partySize: nb, sheetRow: sheetRow });
    }
  });
  return out;
}

// ── Fuzzy matching helpers ────────────────────────

// How far below the best match a candidate may score and still be offered
// alongside it, once both have matched the same number of the query's words.
const MATCH_MARGIN = 0.15;

const NAME_STOPWORDS = ['mr', 'mrs', 'ms', 'mme', 'melle', 'mlle', 'herr', 'frau', 'and', 'und', 'et', 'the'];

function normalizeName(str) {
  return (str || '')
    .toString()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokenize(normalized) {
  return normalized.split(' ').filter(function(t) {
    return t.length >= 2 && NAME_STOPWORDS.indexOf(t) === -1;
  });
}

function levenshtein(a, b) {
  const m = a.length, n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  let prev = [], curr = [];
  for (let j = 0; j <= n; j++) prev[j] = j;
  for (let i = 1; i <= m; i++) {
    curr[0] = i;
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(curr[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost);
    }
    prev = curr.slice();
  }
  return prev[n];
}

// Plain edit-distance ratio with no cutoff, for judging how close two single
// names are. tokenSimilarity() zeroes anything under 0.72, which is right for
// search but hides the near-misses that a spelling correction produces.
function nameRatio(a, b) {
  a = (a || '').toLowerCase();
  b = (b || '').toLowerCase();
  if (!a || !b) return 0;
  if (a === b) return 1;
  return 1 - levenshtein(a, b) / Math.max(a.length, b.length);
}

function tokenSimilarity(a, b) {
  if (a === b) return 1;
  // Require both tokens to have some real length before granting credit for
  // one containing the other — otherwise short name particles ("von", "de",
  // "van") match as a substring of almost anything and cause false positives.
  const minLen = Math.min(a.length, b.length);
  if (minLen >= 4 && (a.indexOf(b) !== -1 || b.indexOf(a) !== -1)) return 0.85;
  const ratio = 1 - levenshtein(a, b) / Math.max(a.length, b.length);
  return ratio >= 0.72 ? ratio : 0;
}

// Returns both a similarity score and, separately, how many of the query's
// words actually landed. The count matters more than the average: searching
// "Delphine de Bokay" scores respectably against "Delphine Assier de
// Pompignan" too, because the first name and the particle both match — but
// only one of the two matches the surname, and that is the difference that
// should decide it.
function scoreAgainst(queryTokens, blobTokens) {
  if (queryTokens.length === 0 || blobTokens.length === 0) return { score: 0, matched: 0 };
  // Weight each query token's contribution by its length, so a matched
  // surname (usually longer, more identifying) outweighs a mismatched or
  // missing short first name rather than being diluted by a plain average.
  let weightedTotal = 0, weightSum = 0, matched = 0;
  queryTokens.forEach(function(qt) {
    let best = 0;
    blobTokens.forEach(function(bt) {
      const sim = tokenSimilarity(qt, bt);
      if (sim > best) best = sim;
    });
    if (best > 0) matched += 1;
    weightedTotal += best * qt.length;
    weightSum += qt.length;
  });
  return { score: weightSum === 0 ? 0 : weightedTotal / weightSum, matched: matched };
}

function scoreHousehold(queryTokens, blobTokens) {
  return scoreAgainst(queryTokens, blobTokens).score;
}

// ── Guests sheet ──────────────────────────────────
// One row per attendee — easy to filter/sort for headcount.
// Columns: RSVP ID | Submitted | First Name | Last Name | Saturday | Friday |
//          Household Email | Contact First | Contact Last | Relationship |
//          Allergies
//
// The tab is entirely derived from RSVPs, so it can always be thrown away and
// rebuilt — which is what happens when its header row is not the one below
// (an older layout, or a column added by hand). That is also why Friday can sit
// next to Saturday here, unlike columns on RSVPs, which must only be appended.

function guestRows(id, submitted, data) {
  const day = toDay(submitted);
  return (data.attendees || []).map(function(a) {
    a = a || {};
    // The form closes off Friday when Saturday is declined, but the sheet is
    // the record — normalise here too rather than trusting whatever arrived.
    const friday = a.status === 'no' && a.friday === 'yes' ? 'no' : (a.friday || '');
    return [
      id,
      day,
      a.firstName || '',
      a.lastName || '',
      a.status || '',
      friday,
      data.email || '',
      data.firstName || '',
      data.lastName || '',
      a.relationship || '',
      a.allergies || '',
    ];
  });
}

// A real date cell (so it sorts and filters), shown as 08/11/2026.
function toDay(v) {
  const d = v instanceof Date ? v : new Date(v);
  if (isNaN(d.getTime())) return v || '';
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function guestHeadersMatch(sheet) {
  if (sheet.getLastColumn() !== GUEST_HEADERS.length) return false;
  const current = sheet.getRange(1, 1, 1, GUEST_HEADERS.length).getValues()[0];
  return GUEST_HEADERS.every(function(h, i) { return (current[i] || '').toString().trim() === h; });
}

function appendGuestRows(sheet, rows) {
  if (!rows.length) return;
  const start = sheet.getLastRow() + 1;
  sheet.getRange(start, 1, rows.length, GUEST_HEADERS.length).setValues(rows);
  sheet.getRange(start, 2, rows.length, 1).setNumberFormat('dd/MM/yyyy');
}

function writeGuests(id, submitted, data, isUpdate) {
  const sheet = getGuestsSheet();

  // Old layout: rebuild everything from RSVPs, which already holds this
  // submission, so there is nothing left to append afterwards.
  if (!guestHeadersMatch(sheet)) {
    rebuildGuests();
    return;
  }

  if (isUpdate) {
    // Remove existing rows for this RSVP ID (iterate backwards to avoid index shift)
    const rows = sheet.getDataRange().getValues();
    for (let i = rows.length - 1; i >= 1; i--) {
      if (rows[i][0] === id) sheet.deleteRow(i + 1);
    }
  }

  appendGuestRows(sheet, guestRows(id, submitted, data));
}

// Run by hand from the Apps Script editor (or automatically, see above).
// Wipes the Guests tab and rewrites it from RSVPs: clean dates, Saturday and
// Friday side by side. Anything typed by hand into Guests is lost — keep notes
// on another tab.
function rebuildGuests() {
  const rsvps = getSheet().getDataRange().getValues();
  const out = [];
  for (let i = 1; i < rsvps.length; i++) {
    const r = rsvps[i];
    if (!r[0]) continue;
    let attendees = [];
    try { attendees = JSON.parse(r[6] || '[]'); } catch (e) {
      Logger.log('Row ' + (i + 1) + ': unreadable attendees JSON, skipped');
      continue;
    }
    guestRows(r[0], r[1], {
      email: r[2], lastName: r[3], firstName: r[4], attendees: attendees,
    }).forEach(function(row) { out.push(row); });
  }

  const sheet = getGuestsSheet();
  sheet.clear();
  sheet.getRange(1, 1, 1, GUEST_HEADERS.length).setValues([GUEST_HEADERS]);
  sheet.setFrozenRows(1);
  appendGuestRows(sheet, out);
  Logger.log('Guests rebuilt: ' + out.length + ' guest(s) from ' + (rsvps.length - 1) + ' RSVP(s)');
}

// ── Email quota ───────────────────────────────────
//
// A consumer Gmail account may send 100 emails a day; a Workspace account
// 1,500. Confirmations are the only thing this script sends, so the ceiling
// only bites if a great many households reply on the same day.
//
// Checking costs nothing — getRemainingDailyQuota() reads a counter, it does
// not send anything — so run checkEmailQuota() as often as you like.

function checkEmailQuota() {
  const left = MailApp.getRemainingDailyQuota();
  Logger.log('Confirmation emails still sendable today: ' + left);
  if (left === 0) {
    Logger.log('The daily limit is used up. RSVPs will still save correctly — ' +
               'guests simply will not get a confirmation until it resets ' +
               '(midnight Pacific time). Run listMissedConfirmations() to see who.');
  } else if (left < 25) {
    Logger.log('Running low. Anyone who replies past the limit still gets ' +
               'recorded; only their confirmation email is skipped.');
  }
  return left;
}

// Who replied but never got their confirmation, so you can follow up.
function listMissedConfirmations() {
  const rows = getSheet().getDataRange().getValues();
  const missed = [];
  for (let i = 1; i < rows.length; i++) {
    if (!rows[i][0]) continue;
    if ((rows[i][11] || '').toString().trim() === 'NOT SENT') {
      missed.push([rows[i][4], rows[i][3], rows[i][2]].join(' ').trim());
    }
  }
  if (missed.length === 0) {
    Logger.log('Every RSVP on file got its confirmation email.');
  } else {
    Logger.log(missed.length + ' guest(s) never got a confirmation:');
    missed.forEach(function(m) { Logger.log('  ' + m); });
    Logger.log('Their answers are saved — only the email was skipped.');
  }
  return missed;
}

// ── Email ─────────────────────────────────────────
// Wrapped so a mail-quota hiccup or bad address never masks a save that
// already succeeded — the RSVP is safe in the sheet either way.

function trySendEmail(data, editUrl, isUpdate) {
  try {
    sendEmail(data, editUrl, isUpdate);
    return true;
  } catch (err) {
    return false;
  }
}

// Confirmation emails go out in whichever language the guest filled the form
// in — `lang` is sent with the submission. Anything unrecognised falls back
// to English rather than failing.
const EMAIL_TEXT = {
  en: {
    status:   { yes: 'With joy, I will be there',
                maybe: 'I hope to attend',
                no: 'Regretfully, I will not be able to join' },
    friday:   { yes: 'Friday cocktail: yes', no: 'Friday cocktail: no' },
    subject:  { create: "Your RSVP to Éléonore & Hubert's wedding",
                update: "Your updated RSVP – Éléonore & Hubert's wedding" },
    greeting: function(n) { return 'Thank you, ' + n + '.'; },
    intro:    function(u) {
      return 'You have successfully ' + (u ? 'updated your RSVP' : "RSVP'd") +
             " to Éléonore & Hubert's wedding on 26 June 2027 in Crillon-le-Brave, Provence.";
    },
    response: 'Your response:',
    editNote: 'Need to make a change? Use your personal edit link:',
    signoff:  'With warmth,\nÉléonore & Hubert',
  },
  fr: {
    status:   { yes: 'Avec joie, je serai présent(e)',
                maybe: "J'espère pouvoir venir",
                no: 'À mon grand regret, je ne pourrai pas être présent(e)' },
    friday:   { yes: 'Soirée de vendredi : oui', no: 'Soirée de vendredi : non' },
    subject:  { create: "Votre réponse au mariage d'Éléonore & Hubert",
                update: "Votre réponse modifiée – mariage d'Éléonore & Hubert" },
    greeting: function(n) { return 'Merci, ' + n + '.'; },
    intro:    function(u) {
      return 'Nous avons bien enregistré ' + (u ? 'la modification de votre réponse' : 'votre réponse') +
             " pour le mariage d'Éléonore & Hubert, le 26 juin 2027 à Crillon-le-Brave, en Provence.";
    },
    response: 'Votre réponse :',
    editNote: 'Besoin de faire un changement ? Utilisez votre lien personnel :',
    signoff:  'Avec toute notre affection,\nÉléonore & Hubert',
  },
  de: {
    status:   { yes: 'Mit Freude, ich werde da sein',
                maybe: 'Ich hoffe, dabei sein zu können',
                no: 'Leider kann ich nicht teilnehmen' },
    friday:   { yes: 'Freitagabend: ja', no: 'Freitagabend: nein' },
    subject:  { create: 'Eure Zusage zur Hochzeit von Éléonore & Hubert',
                update: 'Eure geänderte Antwort – Hochzeit von Éléonore & Hubert' },
    greeting: function(n) { return 'Vielen Dank, ' + n + '.'; },
    intro:    function(u) {
      return 'Wir haben ' + (u ? 'eure geänderte Antwort' : 'eure Antwort') +
             ' zur Hochzeit von Éléonore & Hubert am 26. Juni 2027 in Crillon-le-Brave, Provence, erhalten.';
    },
    response: 'Eure Antwort:',
    editNote: 'Möchtet ihr etwas ändern? Nutzt euren persönlichen Link:',
    signoff:  'Herzliche Grüße,\nÉléonore & Hubert',
  },
};

function sendEmail(data, editUrl, isUpdate) {
  const t = EMAIL_TEXT[(data.lang || 'en').toLowerCase()] || EMAIL_TEXT.en;

  const lines = (data.attendees || [])
    .map(function(a) {
      let line = '  • ' + a.firstName + ' ' + a.lastName + ' — ' +
                 (t.status[a.status] || a.status);
      if (a.friday) line += ' · ' + (t.friday[a.friday] || a.friday);
      return line;
    })
    .join('\n');

  const subject = isUpdate ? t.subject.update : t.subject.create;

  const body = t.greeting((data.firstName + ' ' + data.lastName).trim()) + '\n\n' +
               t.intro(isUpdate) + '\n\n' +
               t.response + '\n' + lines + '\n\n' +
               t.editNote + '\n' + editUrl + '\n\n' +
               t.signoff;

  MailApp.sendEmail({ to: data.email, subject: subject, body: body, name: SENDER_NAME });
}

// ── Helpers ───────────────────────────────────────

// Country is appended rather than slotted in next to Address on purpose:
// inserting a column mid-row would shift Edit Token and Household Token,
// which are read by index and already hold live values.
const RSVP_HEADERS = [
  'ID', 'Submitted', 'Email', 'Last Name', 'First Name(s)',
  'Address', 'Attendees (JSON)', 'Edit Token', 'Updated', 'Household Token',
  'Country', 'Confirmation email', 'Phone',
];
// Guests is rebuilt from RSVPs whenever this layout changes (rebuildGuests),
// so unlike RSVP_HEADERS its columns may be reordered.
const GUEST_HEADERS = [
  'RSVP ID', 'Submitted', 'First Name', 'Last Name', 'Saturday', 'Friday',
  'Household Email', 'Contact First', 'Contact Last', 'Relationship', 'Allergies',
];

// Headers used to be written only when a tab was first created, so tabs that
// already existed never picked up columns added later (Household Token,
// Relationship). Top them up in place without touching any guest data.
function ensureHeaders(sheet, headers) {
  const width = sheet.getLastColumn();
  const current = width > 0
    ? sheet.getRange(1, 1, 1, width).getValues()[0]
    : [];
  let changed = false;
  for (let i = 0; i < headers.length; i++) {
    if ((current[i] || '').toString().trim() !== headers[i]) {
      current[i] = headers[i];
      changed = true;
    }
  }
  if (changed) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.setFrozenRows(1);
  }
}

function getSheet() {
  const ss = SpreadsheetApp.openById(SHEET_ID);
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    sheet.appendRow(RSVP_HEADERS);
    sheet.setFrozenRows(1);
  } else {
    ensureHeaders(sheet, RSVP_HEADERS);
  }
  return sheet;
}

// The guest-list tab is read-only input that a human maintains, so it is
// never auto-created — if it is missing or renamed we must fail loudly
// rather than silently behave as though nobody was invited.
const GUESTLIST_FALLBACK_NAMES = ['Invites', 'people', 'Sheet1', 'GuestList', 'Guest List'];

function getGuestListSheet() {
  const ss = SpreadsheetApp.openById(SHEET_ID);
  const names = [GUESTLIST_NAME].concat(GUESTLIST_FALLBACK_NAMES);
  for (let i = 0; i < names.length; i++) {
    const sheet = ss.getSheetByName(names[i]);
    if (sheet) return sheet;
  }
  return null;
}

// Call this from the Apps Script editor after pasting the guest list to
// confirm the backend can actually see it. Logs a one-line summary.
function checkSetup() {
  const ss    = SpreadsheetApp.openById(SHEET_ID);
  const tabs  = ss.getSheets().map(function(s) { return s.getName(); });
  const sheet = getGuestListSheet();
  if (!sheet) {
    Logger.log('PROBLEM: no guest-list tab found. Tabs present: ' + tabs.join(', ') +
               '. Set GUESTLIST_NAME to whichever holds the guest list.');
    return;
  }
  const rows       = getGuestListRows();
  const households = Object.keys(groupHouseholds()).length;
  const named      = rows.filter(function(r) { return r.firstName; }).length;
  const noToken    = rows.filter(function(r) { return !r.token; }).length;
  Logger.log('Guest list tab "' + sheet.getName() + '": ' + rows.length + ' guests, ' +
             households + ' households, ' + named + ' named, ' +
             noToken + ' rows missing a household_token.');
  Logger.log('Tabs present: ' + tabs.join(', '));

  if (rows.length === 0) {
    Logger.log('PROBLEM: the tab was found but no guest rows were read. Check that ' +
               'row 1 is the header and that column A holds guest_id (G001...).');
    return;
  }
  const sample = rows[0];
  Logger.log('First data row reads as: first_name="' + sample.firstName +
             '", last_name="' + sample.lastName + '", household_token="' +
             sample.token + '". If those look shifted, the columns are out of order.');
}

// ══════════════════════════════════════════════════
// FILLING IN NEW GUESTS
//
// Add new people to the Invites tab typing ONLY first_name and last_name.
// To put several people on one invitation, write the same short label in
// household_id for each of them — anything at all ("new1", "Dupont", "a").
// Leave household_id blank and the person becomes their own household.
//
// Then run fillNewGuests(). It assigns the next guest_id (G609, G610…), the
// next household_id (H370…), one shared household_token per invitation,
// party_size, and rsvp_status = Pending. Rows that already have a token are
// never touched, so it is safe to run repeatedly.
// ══════════════════════════════════════════════════

function fillNewGuests() {
  const sheet = getGuestListSheet();
  if (!sheet) { Logger.log('PROBLEM: no guest-list tab found.'); return; }

  const rows = sheet.getDataRange().getValues();
  const S = function(v) { return v === null || v === undefined ? '' : v.toString().trim(); };

  // Continue the existing numbering rather than restarting it.
  let maxG = 0, maxH = 0;
  const usedTokens = {};
  rows.slice(1).forEach(function(r) {
    const g = S(r[0]).match(/^G(\d+)$/i);
    if (g) maxG = Math.max(maxG, parseInt(g[1], 10));
    const h = S(r[3]).match(/^H(\d+)$/i);
    if (h) maxH = Math.max(maxH, parseInt(h[1], 10));
    if (S(r[4])) usedTokens[S(r[4])] = true;
  });

  // Group the new rows by whatever label was typed in household_id.
  const groups = {};
  const order = [];
  let loose = 0;
  rows.forEach(function(r, i) {
    if (i === 0) return;                              // header
    if (S(r[4])) return;                              // already has a token
    if (!S(r[1]) && !S(r[2])) return;                 // blank row
    const label = S(r[3]) || ('__own_' + (loose++));  // blank = its own household
    if (!groups[label]) { groups[label] = []; order.push(label); }
    groups[label].push(i);                            // 0-based row index
  });

  if (order.length === 0) {
    Logger.log('Nothing to do — every named row already has a household_token.');
    return;
  }

  const summary = [];
  order.forEach(function(label) {
    const idxs = groups[label];
    maxH += 1;
    const householdId = 'H' + ('00' + maxH).slice(-3);

    let token;
    do { token = generateToken(); } while (usedTokens[token]);
    usedTokens[token] = true;

    idxs.forEach(function(rowIdx) {
      maxG += 1;
      const guestId = 'G' + ('00' + maxG).slice(-3);
      const r = rowIdx + 1;                            // 1-based for getRange
      sheet.getRange(r, 1).setValue(guestId);          // guest_id
      sheet.getRange(r, 4).setValue(householdId);      // household_id
      sheet.getRange(r, 5).setValue(token);            // household_token
      sheet.getRange(r, 6).setValue(idxs.length);      // party_size
      if (!S(rows[rowIdx][10])) sheet.getRange(r, 11).setValue('Pending');
    });

    const names = idxs.map(function(i) {
      return (S(rows[i][1]) + ' ' + S(rows[i][2])).trim();
    }).join(' & ');
    summary.push(householdId + ' (' + idxs.length + '): ' + names);
  });

  Logger.log('Filled ' + order.length + ' new household(s):');
  summary.forEach(function(line) { Logger.log('  ' + line); });
  Logger.log('Now run checkInvites() to confirm the list is still consistent.');
}

// ══════════════════════════════════════════════════
// APPLYING THE COMPARISON REPORT TO THE GUEST LIST
//
// Run compareGuestLists() first, read the report, then:
//
//   previewGuestListChanges()  — says exactly what it would do, writes nothing
//   applyGuestListChanges()    — does it
//
// The report's Action column drives everything, so you control it by editing
// that tab: blank an Action, or write SKIP, and that row is left alone. A
// "CHECK — renamed?" row is applied as a rename, keeping the person's guest_id
// and household_token so anyone already recognised on their phone stays
// recognised. Change it to SKIP if it is really two different people.
//
// Anything ambiguous — a removal whose name is on the list twice, a rename
// whose old name cannot be found — is reported and skipped rather than
// guessed at.
// ══════════════════════════════════════════════════

function previewGuestListChanges() { runGuestListChanges(false); }
function applyGuestListChanges()   { runGuestListChanges(true); }

function runGuestListChanges(apply) {
  const ss     = SpreadsheetApp.openById(SHEET_ID);
  const report = ss.getSheetByName(COMPARE_REPORT_TAB);
  const sheet  = getGuestListSheet();
  if (!sheet)  { Logger.log('PROBLEM: no guest-list tab found.'); return; }
  if (!report) {
    Logger.log('PROBLEM: no "' + COMPARE_REPORT_TAB + '" tab found. ' +
               'Run compareGuestLists() first.');
    return;
  }

  const S = function(v) { return v === null || v === undefined ? '' : v.toString().trim(); };
  const rep = report.getDataRange().getValues();
  const inv = sheet.getDataRange().getValues();

  // Index the guest list by normalised name. A name two people share is left
  // alone rather than guessed at — deleting the wrong Anne is not recoverable.
  const byName = {};
  for (let i = 1; i < inv.length; i++) {
    const k = normalizeName(S(inv[i][1]) + ' ' + S(inv[i][2]));
    if (!k) continue;
    if (!byName[k]) byName[k] = [];
    byName[k].push(i);
  }

  const adds = [], removes = [], renames = [], skipped = [], ambiguous = [];

  for (let i = 1; i < rep.length; i++) {
    const action = S(rep[i][0]).toUpperCase();
    const first  = S(rep[i][1]);
    const last   = S(rep[i][2]);
    const ctx    = S(rep[i][3]);
    const note   = S(rep[i][4]);
    if (!action || action === 'SUMMARY') continue;
    if (!first && !last) continue;

    if (action.indexOf('ADD') === 0) {
      adds.push({ first: first, last: last, card: ctx });

    } else if (action.indexOf('REMOVE') === 0) {
      const hits = byName[normalizeName(first + ' ' + last)] || [];
      if (hits.length === 1) removes.push({ row: hits[0], name: first + ' ' + last });
      else ambiguous.push('REMOVE ' + first + ' ' + last + ' — ' + (hits.length === 0
        ? 'not found on the guest list' : hits.length + ' people share that name'));

    } else if (action.indexOf('CHECK') === 0 || action.indexOf('RENAME') === 0) {
      const m = note.match(/was\s+"([^"]+)"/i);
      if (!m) {
        skipped.push(first + ' ' + last + ' — could not read the previous name from the note');
        continue;
      }
      const hits = byName[normalizeName(m[1])] || [];
      if (hits.length === 1) {
        renames.push({ row: hits[0], from: m[1], first: first, last: last });
      } else {
        ambiguous.push('RENAME ' + m[1] + ' -> ' + first + ' ' + last + ' — ' +
          (hits.length === 0 ? 'previous name not found' : hits.length + ' share the previous name'));
      }

    } else {
      skipped.push(action + '  ' + first + ' ' + last);
    }
  }

  // Work out, for each addition, whether it joins an invitation that already
  // exists. The report's "Household / context" column holds the card label,
  // which is the FIRST name on the invitation — for a couple's card that is
  // usually the husband, and he is usually already on the guest list. So an
  // addition carrying his name is his wife joining HIS household, not a new
  // household of her own. Resolving it here rather than at write time means
  // the preview says exactly what the apply will do.
  //
  // The lookup runs against a projection of the list as it will be once the
  // renames and removals above have been made, so a card led by someone who
  // is being renamed still resolves, and one led by someone being removed
  // correctly does not.
  const removedRow = {}, renamedRow = {};
  removes.forEach(function(r) { removedRow[r.row] = true; });
  renames.forEach(function(r) { renamedRow[r.row] = r; });

  const projected = {};
  for (let i = 1; i < inv.length; i++) {
    if (removedRow[i]) continue;
    const ren = renamedRow[i];
    const k = normalizeName(ren ? (ren.first + ' ' + ren.last)
                                : (S(inv[i][1]) + ' ' + S(inv[i][2])));
    if (!k) continue;
    if (!projected[k]) projected[k] = [];
    projected[k].push(i);
  }

  // The first import created one row per SEAT on the card, so a couple invited
  // as two people already has a second row — with a household and a token, but
  // nobody's name on it. That empty seat is the one being filled in; appending
  // instead would put a third person on a two-person invitation.
  const vacantSeats = {};                 // token -> [row indices]
  for (let i = 1; i < inv.length; i++) {
    if (removedRow[i] || renamedRow[i]) continue;
    const t = S(inv[i][4]);
    if (!t || S(inv[i][1])) continue;     // no token, or the seat is taken
    if (!vacantSeats[t]) vacantSeats[t] = [];
    vacantSeats[t].push(i);
  }

  adds.forEach(function(a) {
    const hits = a.card ? (projected[normalizeName(a.card)] || []) : [];
    if (hits.length > 1) {
      ambiguous.push('ADD ' + a.first + ' ' + a.last + ' — the card "' + a.card +
        '" matches ' + hits.length + ' people, so this one gets a household of ' +
        'their own. Merge it by hand if they belong with someone.');
      return;
    }
    if (hits.length === 0) return;
    const host = inv[hits[0]];
    if (!S(host[4])) return;            // host has no token yet: group by label
    a.host = { householdId: S(host[3]), token: S(host[4]),
               side: S(host[6]), language: S(host[7]), name: a.card };

    // Claim an empty seat on that invitation, matching on surname first so a
    // couple who kept different names still lands on the right row. Any seat
    // will do as a last resort — it is a seat on their own invitation, and
    // both names are written, so the row ends up correct either way.
    const seats = vacantSeats[a.host.token] || [];
    let pick = -1;
    for (let j = 0; j < seats.length && pick === -1; j++) {
      if (normalizeName(S(inv[seats[j]][2])) === normalizeName(a.last)) pick = j;
    }
    for (let j = 0; j < seats.length && pick === -1; j++) {
      if (!S(inv[seats[j]][2])) pick = j;
    }
    if (pick === -1 && seats.length) pick = 0;
    if (pick !== -1) a.seatRow = seats.splice(pick, 1)[0];   // one add per seat
  });

  // ── report ────────────────────────────────────────
  Logger.log((apply ? 'Applying' : 'PREVIEW — nothing will be written') + ':');
  Logger.log('  rename ' + renames.length + ' · remove ' + removes.length +
             ' · add ' + adds.length);
  renames.forEach(function(r) { Logger.log('    RENAME  ' + r.from + '  ->  ' + r.first + ' ' + r.last); });
  removes.forEach(function(r) { Logger.log('    REMOVE  ' + r.name); });
  adds.forEach(function(a)    {
    let where;
    if (a.seatRow !== undefined) {
      where = '   fills the empty seat on ' + a.host.name + '  (' + a.host.householdId + ')';
    } else if (a.host) {
      where = '   joins ' + a.host.name + '  (' + a.host.householdId + ') as an extra seat';
    } else {
      where = '   new invitation' + (a.card ? '   (card: ' + a.card + ')' : '');
    }
    Logger.log('    ADD     ' + a.first + ' ' + a.last + where);
  });
  if (skipped.length) {
    Logger.log('  left alone (' + skipped.length + '):');
    skipped.forEach(function(s) { Logger.log('    ' + s); });
  }
  if (ambiguous.length) {
    Logger.log('  NEEDS YOUR EYES — skipped (' + ambiguous.length + '):');
    ambiguous.forEach(function(s) { Logger.log('    ' + s); });
  }

  if (!apply) {
    Logger.log('Run applyGuestListChanges() to make these changes.');
    return;
  }

  // ── apply ─────────────────────────────────────────
  // Renames first, while the row numbers still match what was indexed.
  renames.forEach(function(r) {
    sheet.getRange(r.row + 1, 2).setValue(r.first);
    sheet.getRange(r.row + 1, 3).setValue(r.last);
  });

  // Seat fills are edits to rows that already exist, so they belong here too,
  // before any deletion moves the row numbers.
  const seated = [];
  adds.forEach(function(a) {
    if (a.seatRow === undefined) return;
    sheet.getRange(a.seatRow + 1, 2).setValue(a.first);
    sheet.getRange(a.seatRow + 1, 3).setValue(a.last);
    if (!S(inv[a.seatRow][10])) sheet.getRange(a.seatRow + 1, 11).setValue('Pending');
    seated.push(a.first + ' ' + a.last + '  ->  ' + a.host.name +
                '  (' + a.host.householdId + ')');
  });

  // Then removals, bottom-up so earlier deletions do not shift later rows.
  removes.map(function(r) { return r.row; })
    .sort(function(a, b) { return b - a; })
    .forEach(function(rowIdx) { sheet.deleteRow(rowIdx + 1); });

  // Then additions, using the household resolved above.
  const joined = [], fresh = [];
  if (adds.length) {
    // Re-read only to continue the guest_id numbering: renames and removals
    // have moved rows, but the resolved host values were read by value.
    let maxG = 0;
    sheet.getDataRange().getValues().slice(1).forEach(function(r) {
      const g = S(r[0]).match(/^G(\d+)$/i);
      if (g) maxG = Math.max(maxG, parseInt(g[1], 10));
    });

    adds.forEach(function(a) {
      if (a.seatRow !== undefined) return;   // already written into its seat
      const row = new Array(14).fill('');
      row[1] = a.first;
      row[2] = a.last;
      if (a.host) {
        // Same invitation: the same household id and, crucially, the same
        // token, so either of them searching their name reaches the one RSVP.
        maxG += 1;
        row[0]  = 'G' + ('00' + maxG).slice(-3);
        row[3]  = a.host.householdId;
        row[4]  = a.host.token;
        row[6]  = a.host.side;          // side and language belong to the
        row[7]  = a.host.language;      // invitation, not the individual
        row[10] = 'Pending';
        joined.push(a.first + ' ' + a.last + '  ->  ' + a.host.name +
                    '  (' + a.host.householdId + ')');
      } else {
        // Nobody on the list to join: fillNewGuests() groups by this label, so
        // two new people on one card still end up on one invitation together.
        row[3] = a.card;
        fresh.push(a.first + ' ' + a.last + (a.card ? '   (card: ' + a.card + ')' : ''));
      }
      sheet.appendRow(row);
    });
    if (fresh.length) fillNewGuests();
  }

  // Anyone who lost or gained a housemate needs their seat count corrected.
  const fixed = recomputePartySizes(sheet);

  Logger.log('Done. Renamed ' + renames.length + ', removed ' + removes.length +
             ', added ' + adds.length + ', party sizes corrected on ' + fixed + ' row(s).');
  if (seated.length) {
    Logger.log('  filled an empty seat already on the invitation (' + seated.length + '):');
    seated.forEach(function(s) { Logger.log('    ' + s); });
  }
  if (joined.length) {
    Logger.log('  added as an extra seat on an existing invitation (' + joined.length + '):');
    joined.forEach(function(s) { Logger.log('    ' + s); });
  }
  if (fresh.length) {
    Logger.log('  new invitation of their own (' + fresh.length + '):');
    fresh.forEach(function(s) { Logger.log('    ' + s); });
  }
  if (ambiguous.length) {
    Logger.log('  NEEDS YOUR EYES (' + ambiguous.length + '):');
    ambiguous.forEach(function(s) { Logger.log('    ' + s); });
  }
  Logger.log('Run checkInvites() to confirm the list is still consistent.');
}

// party_size is the number of seats on the invitation, which is simply how
// many rows share the household token — so it can be recomputed rather than
// tracked through every edit.
function recomputePartySizes(sheet) {
  const rows = sheet.getDataRange().getValues();
  const count = {};
  for (let i = 1; i < rows.length; i++) {
    const t = (rows[i][4] || '').toString().trim();
    if (t) count[t] = (count[t] || 0) + 1;
  }
  let fixed = 0;
  for (let i = 1; i < rows.length; i++) {
    const t = (rows[i][4] || '').toString().trim();
    if (!t) continue;
    if (parseInt(rows[i][5], 10) !== count[t]) {
      sheet.getRange(i + 1, 6).setValue(count[t]);
      fixed += 1;
    }
  }
  return fixed;
}

// ══════════════════════════════════════════════════
// REPAIRING INVITATIONS THAT WERE SPLIT IN TWO
//
// An earlier applyGuestListChanges() gave people added from a couple's card
// a household of their own instead of joining the one their partner was
// already on — so a couple ended up with two invitations and two tokens.
// That is fixed for future runs; this puts right the ones already split.
//
//   previewSplitHouseholds()  — lists every card whose people are spread
//                               across more than one invitation. Writes nothing.
//   repairSplitHouseholds()   — merges them onto one household.
//
// It reads the card list (the same tab compareGuestLists() uses) to know who
// belongs together, and keeps whichever household holds the most of that
// card's people — on a tie, the lowest H number, which is the original. A
// household whose token already appears on a submitted RSVP is never merged
// away, because that RSVP is found by token; those are reported instead.
// ══════════════════════════════════════════════════

function previewSplitHouseholds() { runSplitHouseholdRepair(false); }
function repairSplitHouseholds()  { runSplitHouseholdRepair(true); }

function runSplitHouseholdRepair(apply) {
  const ss      = SpreadsheetApp.openById(SHEET_ID);
  const cartons = getCartonsSheet();
  const sheet   = getGuestListSheet();
  if (!sheet)   { Logger.log('PROBLEM: no guest-list tab found.'); return; }
  if (!cartons) { Logger.log('PROBLEM: could not find the card list tab.'); return; }

  const S = function(v) { return v === null || v === undefined ? '' : v.toString().trim(); };
  const rows = sheet.getDataRange().getValues();

  // Tokens that already carry a submitted RSVP must not be merged away.
  const rsvpTokens = {};
  const rsvpSheet = ss.getSheetByName(SHEET_NAME);
  if (rsvpSheet && rsvpSheet.getLastRow() > 1) {
    rsvpSheet.getDataRange().getValues().slice(1).forEach(function(r) {
      const t = S(r[9]);                       // Household Token
      if (t) rsvpTokens[t] = true;
    });
  }

  const byName = {};
  for (let i = 1; i < rows.length; i++) {
    const k = normalizeName(S(rows[i][1]) + ' ' + S(rows[i][2]));
    if (!k) continue;
    if (!byName[k]) byName[k] = [];
    byName[k].push(i);
  }

  // Group the card list back into invitations.
  const cards = {};
  expandCartons(cartons).forEach(function(g) {
    if (!cards[g.cardIndex]) {
      cards[g.cardIndex] = { label: g.card, people: [], seats: g.partySize };
    }
    if (!g.firstName) return;                  // unnamed placeholder seat
    cards[g.cardIndex].people.push(g);
  });

  const merges = [], blocked = [], unmatched = [];
  const seatsWanted = {};                      // kept token -> seats on the card

  Object.keys(cards).forEach(function(idx) {
    const card = cards[idx];
    if (card.people.length < 2) return;        // one seat cannot be split

    // Which household does each person of this card sit in?
    const groups = {};                         // token -> {householdId, rows, names}
    let missing = 0;
    card.people.forEach(function(p) {
      const hits = byName[normalizeName(p.firstName + ' ' + p.lastName)] || [];
      if (hits.length !== 1) { missing += 1; return; }
      const r = rows[hits[0]];
      const t = S(r[4]);
      if (!t) { missing += 1; return; }
      if (!groups[t]) groups[t] = { householdId: S(r[3]), rows: [], names: [] };
      groups[t].rows.push(hits[0]);
      groups[t].names.push(p.firstName + ' ' + p.lastName);
    });

    const tokens = Object.keys(groups);
    if (tokens.length < 2) {
      if (missing && tokens.length) unmatched.push(card.label + ' — ' + missing +
        ' of its ' + card.people.length + ' people could not be matched on the guest list');
      return;
    }

    // Keep the household holding the most of this card's people; on a tie the
    // lowest H number, which is the one that existed before the split.
    const hNum = function(t) {
      const m = S(groups[t].householdId).match(/^H(\d+)$/i);
      return m ? parseInt(m[1], 10) : Number.MAX_SAFE_INTEGER;
    };
    tokens.sort(function(a, b) {
      return (groups[b].rows.length - groups[a].rows.length) || (hNum(a) - hNum(b));
    });
    const keep = tokens[0];
    const drop = tokens.slice(1);

    // Merging rewrites the token on the rows being moved, so any RSVP filed
    // under one of those tokens would no longer be reachable.
    const withRsvp = drop.filter(function(t) { return rsvpTokens[t]; });
    if (withRsvp.length) {
      blocked.push(card.label + ' — ' + groups[withRsvp[0]].names.join(' & ') +
        ' already sent an RSVP under their own invitation. Merge by hand once ' +
        'you have decided which answer to keep.');
      return;
    }

    drop.forEach(function(t) {
      merges.push({
        label: card.label,
        keepId: groups[keep].householdId, keepToken: keep,
        names: groups[t].names, fromId: groups[t].householdId,
        rows: groups[t].rows,
      });
    });
    seatsWanted[keep] = card.seats;
  });

  // A merge can leave the invitation with more rows than the card has seats:
  // the stray was created as an extra row while the seat they should have
  // taken is still sitting there with nobody's name on it. Drop the surplus.
  const effToken = {};
  for (let i = 1; i < rows.length; i++) effToken[i] = S(rows[i][4]);
  merges.forEach(function(m) {
    m.rows.forEach(function(i) { effToken[i] = m.keepToken; });
  });

  const dropRows = [];
  Object.keys(seatsWanted).forEach(function(token) {
    const mine = [];
    for (let i = 1; i < rows.length; i++) if (effToken[i] === token) mine.push(i);
    const surplus = mine.length - seatsWanted[token];
    if (surplus <= 0) return;
    mine.filter(function(i) { return !S(rows[i][1]); })   // empty seats only
        .slice(0, surplus)
        .forEach(function(i) { dropRows.push(i); });
  });

  Logger.log((apply ? 'Repairing' : 'PREVIEW — nothing will be written') + ':');
  if (!merges.length) {
    Logger.log(blocked.length ? '  nothing that can be merged automatically.'
                              : '  no split invitations found.');
  }
  merges.forEach(function(m) {
    Logger.log('    ' + m.names.join(' & ') + '  (' + m.fromId + ')  ->  ' +
               m.label + '  (' + m.keepId + ')');
  });
  if (dropRows.length) {
    Logger.log('  empty seats left over, to be deleted (' + dropRows.length + '):');
    dropRows.forEach(function(i) {
      Logger.log('    row ' + (i + 1) + '  ' + (S(rows[i][0]) || '(no id)') + '  ' +
                 (S(rows[i][2]) || '(no name)') + '  ' + S(rows[i][3]));
    });
  }
  if (unmatched.length) {
    Logger.log('  could not check (' + unmatched.length + '):');
    unmatched.forEach(function(s) { Logger.log('    ' + s); });
  }
  if (blocked.length) {
    Logger.log('  NEEDS YOUR EYES — left alone (' + blocked.length + '):');
    blocked.forEach(function(s) { Logger.log('    ' + s); });
  }

  if (!apply) {
    Logger.log('Run repairSplitHouseholds() to merge them.');
    return;
  }

  merges.forEach(function(m) {
    m.rows.forEach(function(i) {
      sheet.getRange(i + 1, 4).setValue(m.keepId);      // household_id
      sheet.getRange(i + 1, 5).setValue(m.keepToken);   // household_token
    });
  });
  // Bottom-up, so an earlier deletion does not shift the rows below it.
  dropRows.sort(function(a, b) { return b - a; })
          .forEach(function(i) { sheet.deleteRow(i + 1); });

  const fixed = recomputePartySizes(sheet);
  Logger.log('Done. Merged ' + merges.length + ' stray household(s), deleted ' +
             dropRows.length + ' leftover empty seat(s), party sizes corrected on ' +
             fixed + ' row(s).');
  Logger.log('Run checkInvites() to confirm the list is still consistent.');
}

// ══════════════════════════════════════════════════
// IMPORTING ADDRESSES FROM A SEPARATE PER-HOUSEHOLD LIST
//
// Paste the other address list into its own tab (call it "Addresses"), one
// row per household, with a header row. Column names are read rather than
// assumed, so any reasonable spelling works:
//
//   name      — nom / last name / famille / household   (and prénom / first)
//   address   — adresse / address / rue / street
//   postcode  — code postal / cp / postal / zip
//   city      — ville / city / town
//   country   — pays / country                          (optional)
//
// Address, postcode and city are joined into the single address cell; a
// country column feeds the country cell.
//
// Run previewAddressImport() FIRST. It writes a report and changes nothing.
// Run importAddresses() once the report looks right.
// ══════════════════════════════════════════════════

const ADDRESS_TAB        = 'Addresses';
const ADDRESS_REPORT_TAB = 'Address import report';

// A row is only written without anyone confirming it, so the bar is higher
// than the interactive search: a good score AND a clear gap to the runner-up.
const ADDR_MIN_SCORE = 0.62;
const ADDR_MIN_GAP   = 0.08;

function getAddressSheet() {
  const ss = SpreadsheetApp.openById(SHEET_ID);
  const named = ss.getSheetByName(ADDRESS_TAB);
  if (named) return named;

  // Otherwise: any non-reserved tab whose header row names both somebody
  // and somewhere.
  const reserved = [SHEET_NAME, GUESTS_NAME, GUESTLIST_NAME, SONGS_NAME,
                    CARTONS_TAB, COMPARE_REPORT_TAB, ADDRESS_REPORT_TAB];
  const sheets = ss.getSheets();
  for (let i = 0; i < sheets.length; i++) {
    const sheet = sheets[i];
    if (reserved.indexOf(sheet.getName()) !== -1) continue;
    if (sheet.getLastRow() < 2 || sheet.getLastColumn() < 2) continue;
    const cols = mapAddressColumns(readHeader(sheet));
    if (cols.name.length && cols.address.length) return sheet;
  }
  return null;
}

function readHeader(sheet) {
  return sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0]
    .map(function(h) { return (h || '').toString().toLowerCase().trim(); });
}

// Which columns hold what. Exact matches are claimed first so that "prénom",
// which contains "nom", cannot steal the surname column from it.
function mapAddressColumns(header) {
  const taken = {};
  const cols  = { name: [], address: [], country: -1 };

  const GROUPS = [
    { key: 'first',    exact: ['prénom', 'prenom', 'first name', 'firstname'],
                       fuzzy: ['prénom', 'prenom', 'first'] },
    { key: 'last',     exact: ['nom', 'last name', 'lastname', 'surname', 'famille',
                               'nom de famille', 'household', 'foyer'],
                       fuzzy: ['last name', 'surname', 'famille', 'household'] },
    { key: 'address',  exact: ['adresse', 'address', 'rue', 'street', 'adresse 1',
                               'address 1', 'address line 1', 'ligne 1'],
                       fuzzy: ['adresse', 'address', 'rue', 'street', 'ligne'] },
    { key: 'postcode', exact: ['code postal', 'cp', 'postal code', 'postcode', 'zip',
                               'zip code'],
                       fuzzy: ['code postal', 'postal', 'postcode', 'zip'] },
    { key: 'city',     exact: ['ville', 'city', 'town', 'commune'],
                       fuzzy: ['ville', 'city', 'town', 'commune'] },
    { key: 'country',  exact: ['pays', 'country'],
                       fuzzy: ['pays', 'country'] },
  ];
  const found = {};
  GROUPS.forEach(function(g) { found[g.key] = []; });

  // Two passes: exact header names win, then looser contains-matching picks
  // up anything left over.
  [true, false].forEach(function(exactPass) {
    GROUPS.forEach(function(g) {
      const needles = exactPass ? g.exact : g.fuzzy;
      for (let i = 0; i < header.length; i++) {
        if (taken[i] || !header[i]) continue;
        const hit = exactPass
          ? needles.indexOf(header[i]) !== -1
          : needles.some(function(n) { return header[i].indexOf(n) !== -1; });
        if (hit) { taken[i] = true; found[g.key].push(i); }
      }
    });
  });

  // Everything naming a person feeds the search; everything naming a place,
  // in reading order, is joined into the one address cell.
  cols.name    = found.first.concat(found.last);
  cols.address = found.address.concat(found.postcode, found.city);
  cols.country = found.country.length ? found.country[0] : -1;
  return cols;
}

function previewAddressImport() { runAddressImport(false); }
function importAddresses()      { runAddressImport(true); }

function runAddressImport(apply) {
  const ss    = SpreadsheetApp.openById(SHEET_ID);
  const src   = getAddressSheet();
  const sheet = getGuestListSheet();
  if (!sheet) { Logger.log('PROBLEM: no guest-list tab found.'); return; }
  if (!src) {
    Logger.log('PROBLEM: could not find the address list.');
    Logger.log('Tabs present: ' + ss.getSheets().map(function(s) { return s.getName(); }).join(', '));
    Logger.log('Paste it into a tab named "' + ADDRESS_TAB + '" with a header row. ' +
               'It is also found automatically if row 1 names a person (Nom / Prénom / ' +
               'Last name) and a place (Adresse / Address / Rue).');
    return;
  }

  const header = readHeader(src);
  const cols   = mapAddressColumns(header);
  if (!cols.name.length || !cols.address.length) {
    Logger.log('PROBLEM: tab "' + src.getName() + '" has headers: ' + header.join(' | '));
    Logger.log('Could not tell which column is the name and which is the address. ' +
               'Rename them to Nom / Prénom and Adresse (plus Code postal, Ville, Pays).');
    return;
  }
  Logger.log('Reading addresses from tab "' + src.getName() + '".');
  Logger.log('Name column(s): ' + cols.name.map(function(i) { return header[i]; }).join(', ') +
             '  |  Address column(s): ' + cols.address.map(function(i) { return header[i]; }).join(', ') +
             (cols.country >= 0 ? '  |  Country: ' + header[cols.country] : '  |  no country column'));

  // Current guest list, indexed for matching and for writing back.
  const guests     = getGuestListRows();
  const households = groupHouseholds();
  const invRows    = sheet.getDataRange().getValues();

  const srcRows = src.getDataRange().getValues();
  const report  = [['source row', 'name in list', 'address in list', 'result',
                    'matched household', 'score']];
  let filled = 0, already = 0, conflict = 0, unmatched = 0, ambiguous = 0;

  for (let r = 1; r < srcRows.length; r++) {
    const row  = srcRows[r];
    const name = cols.name.map(function(i) { return (row[i] || '').toString().trim(); })
                          .filter(Boolean).join(' ');
    const addr = cols.address.map(function(i) { return (row[i] || '').toString().trim(); })
                             .filter(Boolean).join(', ');
    const country = cols.country >= 0 ? (row[cols.country] || '').toString().trim() : '';
    if (!name && !addr) continue;

    if (!name || !addr) {
      report.push([r + 1, name, addr, name ? 'no address in this row' : 'no name in this row', '', '']);
      unmatched += 1;
      continue;
    }

    // Best-scoring household, and how far ahead of the next one it is.
    const qTokens = tokenize(normalizeName(name));
    const best = {};
    guests.forEach(function(g) {
      if (!g.token || !g.firstName) return;
      const score = scoreHousehold(qTokens, g.nameTokens);
      if (!best[g.token] || score > best[g.token]) best[g.token] = score;
    });
    const ranked = Object.keys(best)
      .map(function(t) { return { token: t, score: best[t] }; })
      .sort(function(a, b) { return b.score - a.score; });

    const top  = ranked[0];
    const gap  = top && ranked[1] ? top.score - ranked[1].score : 1;
    const label = top ? buildHouseholdLabel(households[top.token] || []) : '';

    if (!top || top.score < ADDR_MIN_SCORE) {
      report.push([r + 1, name, addr, 'no match on the guest list', '',
                   top ? top.score.toFixed(2) : '']);
      unmatched += 1;
      continue;
    }
    if (gap < ADDR_MIN_GAP) {
      report.push([r + 1, name, addr, 'AMBIGUOUS — matches more than one household equally well, skipped',
                   label + '  /  ' + buildHouseholdLabel(households[ranked[1].token] || []),
                   top.score.toFixed(2)]);
      ambiguous += 1;
      continue;
    }

    // What the guest list already holds for this household.
    const existing = householdField(households[top.token] || [], 'address');
    if (existing && normalizeName(existing) === normalizeName(addr)) {
      report.push([r + 1, name, addr, 'already on the guest list', label, top.score.toFixed(2)]);
      already += 1;
      continue;
    }
    if (existing) {
      // Never silently replace an address that is already recorded — the
      // existing one may be the more recent of the two.
      report.push([r + 1, name, addr,
                   'CONFLICT — guest list already has "' + existing + '", left unchanged',
                   label, top.score.toFixed(2)]);
      conflict += 1;
      continue;
    }

    if (apply) {
      for (let i = 1; i < invRows.length; i++) {
        if ((invRows[i][4] || '').toString().trim() !== top.token) continue;
        sheet.getRange(i + 1, 13).setValue(addr);
        if (country) sheet.getRange(i + 1, 14).setValue(country);
      }
    }
    report.push([r + 1, name, addr, apply ? 'filled in' : 'would be filled in',
                 label, top.score.toFixed(2)]);
    filled += 1;
  }

  let out = ss.getSheetByName(ADDRESS_REPORT_TAB);
  if (!out) out = ss.insertSheet(ADDRESS_REPORT_TAB);
  out.clear();
  out.getRange(1, 1, report.length, report[0].length).setValues(report);
  out.setFrozenRows(1);

  Logger.log((apply ? 'Imported.' : 'PREVIEW ONLY — nothing was written.') +
             ' ' + filled + (apply ? ' filled in' : ' would be filled in') +
             ', ' + already + ' already correct, ' + conflict + ' conflicts left alone, ' +
             ambiguous + ' ambiguous, ' + unmatched + ' unmatched.');
  Logger.log('Row-by-row detail is in the "' + ADDRESS_REPORT_TAB + '" tab.');
  if (!apply) Logger.log('Run importAddresses() to write these in.');
}

// ══════════════════════════════════════════════════
// REBUILDING THE GUEST LIST FROM THE CARD LIST
//
// Treats the carton tab as the single source of truth and regenerates
// Invites from it. Tokens are preserved for every household that still has
// a member in common with the old list, so nobody who has already been
// recognised loses that. Any email, phone or rsvp_status already recorded
// against a person is carried across by name.
//
// This REPLACES the Invites tab. Run compareGuestLists() first to see what
// will change, and duplicate the tab if you want a manual backup.
// ══════════════════════════════════════════════════

// If any member of a rebuilt household already had an address or country
// recorded, reuse it for the whole household rather than losing it.
function householdKnownField(members, perPerson, key) {
  for (let i = 0; i < members.length; i++) {
    if (!members[i].firstName) continue;
    const k = normalizeName(members[i].firstName + ' ' + members[i].lastName);
    const known = k && perPerson[k];
    if (known && known[key]) return known[key];
  }
  return '';
}

function rebuildInvitesFromCartons() {
  const cartons = getCartonsSheet();
  if (!cartons) { Logger.log('PROBLEM: could not find the updated card list.'); return; }
  const sheet = getGuestListSheet();
  if (!sheet) { Logger.log('PROBLEM: no guest-list tab found.'); return; }

  const people = expandCartons(cartons);
  if (people.length === 0) {
    Logger.log('PROBLEM: read 0 guests from "' + cartons.getName() + '". Nothing written.');
    return;
  }

  // What we already know, keyed by person and by household.
  // Keyed on named people only. An unnamed placeholder normalises to just a
  // surname, which several households share — matching on that would hand one
  // family's token to another and silently merge them. Names that map to more
  // than one household are dropped for the same reason.
  const existing = getGuestListRows();
  const perPerson = {};
  const tokenByName = {};
  const ambiguous = {};
  existing.forEach(function(g) {
    if (!g.firstName) return;
    const k = normalizeName(g.firstName + ' ' + g.lastName);
    if (!k) return;
    perPerson[k] = { email: g.email, phone: g.phone, rsvpStatus: g.rsvpStatus,
                     side: g.side, language: g.language, address: g.address,
                     country: g.country };
    if (!g.token) return;
    if (tokenByName[k] && tokenByName[k] !== g.token) ambiguous[k] = true;
    else tokenByName[k] = g.token;
  });
  Object.keys(ambiguous).forEach(function(k) { delete tokenByName[k]; });
  const usedTokens = {};
  existing.forEach(function(g) { if (g.token) usedTokens[g.token] = true; });

  // Group the freshly parsed people into households.
  const cards = {};
  const cardOrder = [];
  people.forEach(function(p) {
    if (!cards[p.cardIndex]) { cards[p.cardIndex] = []; cardOrder.push(p.cardIndex); }
    cards[p.cardIndex].push(p);
  });

  const out = [[
    'guest_id', 'first_name', 'last_name', 'household_id', 'household_token',
    'party_size', 'side', 'language', 'email', 'phone', 'rsvp_status', 'note',
    'address', 'country',
  ]];
  let gid = 0, hid = 0, reused = 0, fresh = 0;

  cardOrder.forEach(function(ci) {
    const members = cards[ci];
    hid += 1;

    // Reuse the token of any household that still shares a member, so
    // recognition survives edits elsewhere on the card.
    let token = '';
    for (let i = 0; i < members.length && !token; i++) {
      if (!members[i].firstName) continue;   // placeholders identify nobody
      const k = normalizeName(members[i].firstName + ' ' + members[i].lastName);
      if (k && tokenByName[k]) token = tokenByName[k];
    }
    if (token) { reused += 1; }
    else {
      do { token = generateToken(); } while (usedTokens[token]);
      fresh += 1;
    }
    usedTokens[token] = true;

    members.forEach(function(m) {
      gid += 1;
      const k = normalizeName(m.firstName + ' ' + m.lastName);
      const known = (k && perPerson[k]) || {};
      out.push([
        'G' + ('00' + gid).slice(-3),
        m.firstName,
        m.lastName,
        'H' + ('00' + hid).slice(-3),
        token,
        members.length,
        known.side || '',
        known.language || '',
        known.email || '',
        known.phone || '',
        known.rsvpStatus || 'Pending',
        m.firstName ? '' : 'name not in source',
        known.address || householdKnownField(members, perPerson, 'address'),
        known.country || householdKnownField(members, perPerson, 'country'),
      ]);
    });
  });

  sheet.clear();
  sheet.getRange(1, 1, out.length, out[0].length).setValues(out);
  sheet.setFrozenRows(1);

  Logger.log('Rebuilt "' + sheet.getName() + '": ' + (out.length - 1) + ' guests across ' +
             hid + ' households.');
  Logger.log('Tokens reused: ' + reused + ' household(s) · newly generated: ' + fresh + '.');
  Logger.log('Carried over email/phone/status for ' + Object.keys(perPerson).length +
             ' previously-known people where the name still matches.');
  Logger.log('Side, language and address are not in the card list; existing values were kept.');
  Logger.log('Run checkInvites() to confirm.');
}

// Sanity check for the guest list — run after any manual editing.
function checkInvites() {
  const sheet = getGuestListSheet();
  if (!sheet) { Logger.log('PROBLEM: no guest-list tab found.'); return; }

  const rows = sheet.getDataRange().getValues();
  const S = function(v) { return v === null || v === undefined ? '' : v.toString().trim(); };
  const problems = [];
  const seenGuestIds = {};
  const households = {};
  // "side" breaks nothing if it is empty — nothing reads it but the exports —
  // so these are reported apart from the problems, and the "no problems" line
  // keeps meaning what it says. They are still worth knowing about: nothing
  // writes that column after the first import, so blanks accumulate unseen.
  const sideBlank = [];

  rows.forEach(function(r, i) {
    if (i === 0) return;
    const line = i + 1;
    const named = S(r[1]) || S(r[2]);
    const id = S(r[0]), token = S(r[4]);

    if (!named && !id && !token) return;               // genuinely blank row

    if (!id)          problems.push('Row ' + line + ': no guest_id — this row is ignored by the site.');
    else if (seenGuestIds[id]) problems.push('Row ' + line + ': duplicate guest_id "' + id + '".');
    seenGuestIds[id] = true;

    if (!token)       problems.push('Row ' + line + ': no household_token — this person cannot be found by search.');
    if (!named)       problems.push('Row ' + line + ': has an id but no name.');

    // An unnamed placeholder seat is not somebody whose side is missing.
    if (named && !S(r[6])) sideBlank.push({ line: line, who: (S(r[1]) + ' ' + S(r[2])).trim() });

    if (token) {
      if (!households[token]) households[token] = { rows: [], sizes: {}, sides: {} };
      households[token].rows.push(line);
      households[token].sizes[S(r[5])] = true;
      // Only a filled cell can disagree with another; an empty one is already
      // counted above and would otherwise be reported twice.
      if (named && S(r[6])) households[token].sides[S(r[6])] = true;
    }
  });

  const sideSplit = [];
  Object.keys(households).forEach(function(tok) {
    const h = households[tok];
    const sizes = Object.keys(h.sizes);
    if (sizes.length > 1) {
      problems.push('Token …' + tok.slice(-6) + ' (rows ' + h.rows.join(', ') +
                    '): party_size disagrees between members (' + sizes.join(' vs ') + ').');
    } else if (sizes[0] && parseInt(sizes[0], 10) !== h.rows.length) {
      problems.push('Token …' + tok.slice(-6) + ': party_size says ' + sizes[0] +
                    ' but ' + h.rows.length + ' row(s) carry that token (rows ' + h.rows.join(', ') + ').');
    }
    // One invitation, two sides. Harmless to the site, but one of them is
    // wrong and only you can say which.
    const sides = Object.keys(h.sides);
    if (sides.length > 1) {
      sideSplit.push('rows ' + h.rows.join(', ') + ' share one invitation but ' +
                     'are marked ' + sides.join(' and ') + '.');
    }
  });

  const guests = getGuestListRows();
  Logger.log(guests.length + ' guests · ' + Object.keys(households).length + ' households · ' +
             guests.filter(function(g) { return g.firstName; }).length + ' named.');
  if (problems.length === 0) {
    Logger.log('No problems found.');
  } else {
    Logger.log(problems.length + ' problem(s):');
    problems.forEach(function(p) { Logger.log('  ' + p); });
  }

  // ── The "side" column, reported apart because nothing here breaks ──
  if (sideBlank.length || sideSplit.length) {
    Logger.log('');
    Logger.log('Nothing above depends on this, but worth filling in:');
  }
  if (sideBlank.length) {
    Logger.log('  ' + sideBlank.length + ' named row(s) have no "side". Nothing writes ' +
               'that column after the first import — fillNewGuests() does not, and ' +
               'applyGuestListChanges() only passes it on to somebody joining an ' +
               'existing household — so anyone invited on a new card starts blank.');
    // The row numbers, in short lines, so they can be worked through in the
    // sheet. The names would run to one line each and bury everything else.
    const nums = sideBlank.map(function(s) { return s.line; });
    for (let i = 0; i < nums.length; i += 15) {
      Logger.log('      rows ' + nums.slice(i, i + 15).join(', '));
    }
    Logger.log('      first one: row ' + sideBlank[0].line + ', ' + sideBlank[0].who);
  }
  if (sideSplit.length) {
    Logger.log('  ' + sideSplit.length + ' invitation(s) whose members disagree on "side":');
    sideSplit.forEach(function(s) { Logger.log('      ' + s); });
  }
}

// Runs the real search inside the editor, with no website and no deployment
// involved. If this finds names but the site does not, the problem is the
// deployment URL — not the data and not the matching.
function testSearch() {
  ['Albrecht', 'de Reynal', 'Fabre'].forEach(function(q) {
    const res = lookupByName({ name: q });
    const matches = res.matches || [];
    Logger.log('"' + q + '" -> ' + matches.length + ' match(es)' +
               (matches.length ? ': ' + matches.map(function(m) { return m.label; }).join(' | ') : ''));
  });
}

function getGuestsSheet() {
  const ss = SpreadsheetApp.openById(SHEET_ID);
  let sheet = ss.getSheetByName(GUESTS_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(GUESTS_NAME);
    sheet.appendRow(GUEST_HEADERS);
    sheet.setFrozenRows(1);
  }
  // No ensureHeaders() here: relabelling a Guests tab in an older layout would
  // put the wrong names over its data. writeGuests() rebuilds it instead.
  return sheet;
}

// ── Song suggestions ──────────────────────────────
//
// Anyone on the site can suggest a track from the welcome page. The name is
// whatever the recogniser already knows about them; unrecognised visitors
// suggest anonymously, which is fine — we only ever display the list.
//
// Songs columns:
//   0 Submitted   1 Title   2 Suggested By   3 Household Token

const SONG_HEADERS = ['Submitted', 'Song', 'Suggested By', 'Household Token'];

const SONG_MAX_LEN   = 160;  // long enough for "Artist — Title (Live at …)"
const SONG_LIST_MAX  = 200;  // most recent suggestions returned to the page

function getSongsSheet() {
  const ss = SpreadsheetApp.openById(SHEET_ID);
  let sheet = ss.getSheetByName(SONGS_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SONGS_NAME);
    sheet.appendRow(SONG_HEADERS);
    sheet.setFrozenRows(1);
  } else {
    ensureHeaders(sheet, SONG_HEADERS);
  }
  return sheet;
}

// Trim, collapse whitespace and cap the length so one guest cannot paste an
// essay into the sheet or the popup.
function cleanSongText(v, max) {
  return (v || '').toString().replace(/\s+/g, ' ').trim().slice(0, max);
}

function songKey(title) {
  return normalizeName(title).replace(/[^a-z0-9]+/g, '');
}

function addSong(data) {
  const title = cleanSongText(data.song, SONG_MAX_LEN);
  if (!title) return { error: 'Empty song' };

  const sheet = getSongsSheet();
  const rows  = sheet.getDataRange().getValues();
  const key   = songKey(title);

  // Two people asking for the same track is common; keep the first entry so
  // the list stays a list of songs rather than a tally.
  for (let i = 1; i < rows.length; i++) {
    if (songKey(rows[i][1]) === key) {
      return { success: true, duplicate: true, songs: readSongs(rows) };
    }
  }

  const row = [
    new Date(),
    title,
    cleanSongText(data.name, 80),
    (data.householdToken || '').toString().trim(),
  ];
  sheet.appendRow(row);
  rows.push(row);
  return { success: true, songs: readSongs(rows) };
}

function listSongs() {
  return { success: true, songs: readSongs(getSongsSheet().getDataRange().getValues()) };
}

// Newest first, titles only. The suggester's name and household token are
// recorded in the sheet for the couple, but the playlist is anonymous to
// guests, so neither is ever sent to the page.
function readSongs(rows) {
  const out = [];
  for (let i = 1; i < rows.length; i++) {
    const title = cleanSongText(rows[i][1], SONG_MAX_LEN);
    if (title) out.push({ song: title });
  }
  return out.reverse().slice(0, SONG_LIST_MAX);
}

function generateToken() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
  let t = '';
  for (let i = 0; i < 24; i++) t += chars[Math.floor(Math.random() * chars.length)];
  return t;
}

function jsonOut(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}


// ══════════════════════════════════════════════════
// DASHBOARD — who was invited, who was told, who answered
//
// Run buildDashboard() from the editor. It only ever reads; it writes one
// tab, "Dashboard", and nothing else is touched.
//
// It answers four questions in order, because each one only makes sense
// against the one before it:
//   1. how many invitations are there, and how many people do they seat
//   2. how many of those have been sent a Save the Date
//   3. of the ones told, how many have answered
//   4. of the answers, how many people are actually expected
//
// Expected numbers are counted PER PERSON, not per household: a yes is 1,
// a maybe is 0.5, a no is 0. A couple where one says yes and the other
// maybe therefore counts 1.5, which a per-household rule could not express.
// ══════════════════════════════════════════════════

const DASHBOARD_TAB = 'Dashboard';

// The tick column on Cartons. Any of these header names is recognised, so
// the column can be called whatever reads best in the sheet. Add to the list
// rather than renaming the column if neither fits.
const STD_HEADERS = ['save the date', 'save-the-date', 'std', 'sdt', 'envoyé',
                     'envoye', 'sent', 'faire-part', 'invitation envoyée'];

// The young children who come to the wedding but sit at a kids' table rather
// than at dinner. They are NOT part of "Nb Invit", which counts seats, so a
// card for two parents with two small children reads Nb 2 and Enfants 2 — a
// family of four, seating two. Replies, on the other hand, list everybody who
// is coming, children included, so the headcount drawn from them is larger
// than the number of dinner seats. The dashboard says so rather than letting
// the two quietly add up.
const KIDS_HEADERS = ['enfants (sans diner)', 'enfants (sans dîner)',
                      'enfants sans diner', 'enfants sans dîner',
                      'enfants', 'kids', 'children'];

// A tick is whatever a person would naturally type: a cross, a check, a
// word, a date, TRUE. Only genuinely empty means "not sent".
function isTicked(v) {
  if (v === true) return true;
  if (v === false || v === null || v === undefined) return false;
  if (Object.prototype.toString.call(v) === '[object Date]') return true;
  const s = v.toString().trim().toLowerCase();
  if (!s) return false;
  return ['0', 'no', 'non', 'nein', 'false', '-', 'n'].indexOf(s) === -1;
}

function buildDashboard() {
  const ss = SpreadsheetApp.openById(SHEET_ID);
  const cartons = getCartonsSheet();
  if (!cartons) { Logger.log('PROBLEM: could not find the card list.'); return; }

  const S = function(v) { return v === null || v === undefined ? '' : v.toString().trim(); };
  const cRows  = cartons.getDataRange().getValues();
  const cHead  = cRows[0].map(function(h) { return S(h).toLowerCase(); });

  // Find the Save the Date column. Its absence is not an error — it just
  // means that half of the picture is not being tracked yet, and the sheet
  // says so rather than quietly reporting zero.
  let cStd = -1;
  for (let i = 0; i < cHead.length && cStd === -1; i++) {
    if (STD_HEADERS.indexOf(cHead[i]) !== -1) cStd = i;
  }

  // The kids'-table column, found the same way and equally optional.
  let cKids = -1;
  for (let i = 0; i < cHead.length && cKids === -1; i++) {
    if (KIDS_HEADERS.indexOf(cHead[i]) !== -1) cKids = i;
  }

  // ── Cards, one entry per invitation ──
  const people = expandCartons(cartons);
  const cards = {};
  const cardOrder = [];
  people.forEach(function(p) {
    if (!cards[p.cardIndex]) {
      cards[p.cardIndex] = {
        label: p.card, seats: p.partySize, row: p.sheetRow,
        std: cStd === -1 ? false : isTicked(cRows[p.sheetRow - 1][cStd]),
        kids: cKids === -1 ? 0 : (parseInt(S(cRows[p.sheetRow - 1][cKids]), 10) || 0),
        names: [], token: '', answered: false,
        yes: 0, maybe: 0, no: 0, fridayYes: 0, kidsAnswered: 0,
      };
      cardOrder.push(p.cardIndex);
    }
    if (p.firstName || p.lastName) cards[p.cardIndex].names.push(p);
  });

  // ── Guest list: name -> household token ──
  const tokenByName = {};
  getGuestListRows().forEach(function(g) {
    if (!g.token) return;
    const k = normalizeName(g.firstName + ' ' + g.lastName);
    if (k && !tokenByName[k]) tokenByName[k] = g.token;
  });

  // ── Replies, keyed by household token ──
  const sheet = getSheet();
  const rRows = sheet.getDataRange().getValues();
  const rHead = rRows[0].map(function(h) { return S(h).toLowerCase(); });
  const cAtt  = rHead.indexOf('attendees (json)');
  const cTok  = rHead.indexOf('household token');
  const cName = rHead.indexOf('first name(s)');
  const cSurn = rHead.indexOf('last name');

  const replyByToken = {};
  const loose = [];                     // replies that belong to no card
  for (let i = 1; i < rRows.length; i++) {
    const raw = S(rRows[i][cAtt]);
    if (!raw) continue;
    let att;
    try { att = JSON.parse(raw); } catch (e) { continue; }
    if (!att || !att.length) continue;
    const tok = S(rRows[i][cTok]);
    const entry = { attendees: att, who: S(rRows[i][cName]) + ' ' + S(rRows[i][cSurn]) };
    // "Self-added" is what the form writes when the recogniser did not find
    // the guest: a real reply that cannot be attributed to a card.
    if (!tok || tok === 'Self-added') loose.push(entry);
    else if (!replyByToken[tok]) replyByToken[tok] = entry;
  }

  // ── Join the three together ──
  const seen = {};
  cardOrder.forEach(function(ci) {
    const c = cards[ci];
    for (let i = 0; i < c.names.length && !c.token; i++) {
      const k = normalizeName(c.names[i].firstName + ' ' + c.names[i].lastName);
      if (k && tokenByName[k]) c.token = tokenByName[k];
    }
    const r = c.token && replyByToken[c.token];
    if (!r) return;
    // One reply answers for one invitation. Where two cards resolve to the
    // same household — somebody given a card of their own who also appears on
    // their family's — the reply belongs to the first card that claimed it,
    // and the second is still waiting to be answered. Counting it twice used
    // to double that household's people and its answered cards.
    if (seen[c.token]) return;
    seen[c.token] = true;
    c.answered = true;
    let notNo = 0;
    r.attendees.forEach(function(a) {
      const st = S(a.status).toLowerCase();
      if (st === 'yes') c.yes++;
      else if (st === 'maybe') c.maybe++;
      else if (st === 'no') c.no++;
      if (st !== 'no') notNo++;
      if (st !== 'no' && S(a.friday).toLowerCase() === 'yes') c.fridayYes++;
    });
    // Children are not named as such on a reply, so they are identified the
    // only way the sheet allows: by the reply running past the seats on the
    // card. The excess is children, up to however many the card records —
    // never more, so a guest bringing a plus-one is not mistaken for a child.
    c.kidsAnswered = Math.min(Math.max(0, notNo - c.seats), c.kids);
  });

  // Replies whose token matched no card still count — they are guests too.
  Object.keys(replyByToken).forEach(function(tok) {
    if (!seen[tok]) loose.push(replyByToken[tok]);
  });

  // ── Totals ──
  const t = { cards: 0, seats: 0, stdCards: 0, stdSeats: 0,
              answered: 0, answeredStd: 0, yes: 0, maybe: 0, no: 0, fridayYes: 0,
              kids: 0, kidsAnswered: 0 };
  cardOrder.forEach(function(ci) {
    const c = cards[ci];
    t.cards++; t.seats += c.seats; t.kids += c.kids;
    if (c.std) { t.stdCards++; t.stdSeats += c.seats; }
    if (c.answered) {
      t.answered++;
      if (c.std) t.answeredStd++;
      t.kidsAnswered += c.kidsAnswered;
      t.yes += c.yes; t.maybe += c.maybe; t.no += c.no; t.fridayYes += c.fridayYes;
    }
  });
  // Seats still to hear from, counted CARD BY CARD. Summing the two totals
  // and subtracting would let a card answered for more people than it seats
  // — a guest bringing someone — cancel out a card nobody has answered.
  let silentAll = 0, silentTold = 0;
  cardOrder.forEach(function(ci) {
    const c = cards[ci];
    const got = c.yes + c.maybe + c.no;
    const gap = Math.max(0, c.seats - got);
    silentAll += gap;
    if (c.std) silentTold += gap;
  });

  const looseStats = { people: 0, yes: 0, maybe: 0, no: 0, fridayYes: 0 };
  loose.forEach(function(r) {
    r.attendees.forEach(function(a) {
      const st = S(a.status).toLowerCase();
      looseStats.people++;
      if (st === 'yes') looseStats.yes++;
      else if (st === 'maybe') looseStats.maybe++;
      else if (st === 'no') looseStats.no++;
      if (st !== 'no' && S(a.friday).toLowerCase() === 'yes') looseStats.fridayYes++;
    });
  });

  const allYes   = t.yes + looseStats.yes;
  const allMaybe = t.maybe + looseStats.maybe;
  const allNo    = t.no + looseStats.no;
  const answeredPeople = allYes + allMaybe + allNo;
  const expected = allYes + 0.5 * allMaybe;
  const pct = function(a, b) { return b ? Math.round(1000 * a / b) / 10 + '%' : '—'; };

  // ── Write the tab ──
  let out = ss.getSheetByName(DASHBOARD_TAB);
  if (!out) out = ss.insertSheet(DASHBOARD_TAB);
  out.clear();

  const rowsOut = [];
  const head = function(s) { rowsOut.push(['', '', '']); rowsOut.push([s, '', '']); };
  const line = function(a, b, c) { rowsOut.push([a, b, c === undefined ? '' : c]); };

  rowsOut.push(['Éléonore & Hubert — guest list at a glance', '', '']);
  line('Last rebuilt', new Date(), '');

  head('INVITATIONS');
  line('Cards on the list', t.cards);
  line('People they seat', t.seats);
  if (cKids === -1) {
    line('No "Enfants (sans diner)" column found on "' + cartons.getName() + '".', '',
         'the headcount below therefore mixes dinner guests and kids’-table children');
  } else {
    line('Children at the kids’ table', t.kids,
         'from "Enfants (sans diner)" — not part of the seats above');
  }

  head('SAVE THE DATE');
  if (cStd === -1) {
    line('No tick column found on "' + cartons.getName() + '".', '', '');
    line('Add a column headed "Save the Date" and tick the cards you have sent.', '', '');
  } else {
    line('Cards sent', t.stdCards, pct(t.stdCards, t.cards) + ' of cards');
    line('Cards not sent yet', t.cards - t.stdCards);
    line('People reached', t.stdSeats, pct(t.stdSeats, t.seats) + ' of people');
  }

  head('REPLIES');
  line('Cards that have answered', t.answered, pct(t.answered, t.cards) + ' of all cards');
  if (cStd !== -1) {
    line('  of the cards sent a Save the Date', t.answeredStd,
         pct(t.answeredStd, t.stdCards) + ' of those sent');
    line('  sent, still silent', t.stdCards - t.answeredStd);
  }
  line('Cards still to answer', t.cards - t.answered);
  if (loose.length) {
    line('Replies not matched to a card', loose.length,
         'people who were not on the list, or whose name did not match');
  }

  head('WHO IS COMING');
  line('People who have answered', answeredPeople);
  line('Yes', allYes, pct(allYes, answeredPeople) + ' of answers');
  line('Maybe', allMaybe, pct(allMaybe, answeredPeople) + ' of answers');
  line('No', allNo, pct(allNo, answeredPeople) + ' of answers');
  line('', '', '');
  line('Expected to come', expected, 'yes + half of each maybe');
  if (cKids !== -1) {
    // Replies count everybody who is coming; the seats on a card do not count
    // the young children. So the figure above is people in the room, and the
    // number of dinner places is smaller by the children among them.
    line('  of which children at the kids’ table', t.kidsAnswered,
         'in the room, but not at a dinner seat');
    line('  so, expected at dinner', expected - t.kidsAnswered,
         'what to count places and plates for');
  }
  line('Still unanswered, people', silentAll,
       'seats on cards nobody has answered for');
  line('Best case', expected + silentAll,
       'if every remaining person said yes');

  head('FRIDAY COCKTAIL');
  line('Coming on the Friday', t.fridayYes + looseStats.fridayYes,
       'among those not saying no to the Saturday');

  // ── Forecast ──
  // Kept apart from the numbers above on purpose. Everything above is
  // counted; everything here is inferred from a rate, and a rate taken this
  // early leans high — the certain reply first, the unsure and the regrets
  // last. Read it as a direction, not a headcount.
  const rate = answeredPeople ? expected / answeredPeople : 0;
  const round1 = function(n) { return Math.round(n * 10) / 10; };

  head('FORECAST — inferred, not counted');
  if (!answeredPeople) {
    line('Nothing to project from yet.', '', '');
  } else {
    if (cStd !== -1) {
      // Seats answered for, against seats sent to — capped card by card, like
      // the silent seats above. Counting every name on a reply instead let a
      // card answered for more people than it seats (children, a plus-one)
      // push this past 100%.
      line('Answer rate', pct(t.stdSeats - silentTold, t.stdSeats),
           'of the people sent a Save the Date');
    }
    line('Yes rate', pct(allYes, answeredPeople), 'of people who answered');
    line('Maybe rate', pct(allMaybe, answeredPeople));
    line('No rate', pct(allNo, answeredPeople));
    line('Worth per person answering', Math.round(rate * 100) / 100,
         'yes counts 1, maybe 0.5, no 0');
    line('', '', '');
    if (cStd !== -1) {
      line('Projected — those already told', round1(expected + rate * silentTold),
           'counted ' + round1(expected) + ' + the ' + silentTold + ' sent but silent at that rate');
    }
    line('Projected — whole list', round1(expected + rate * silentAll),
         'counted ' + round1(expected) + ' + the ' + silentAll + ' still to answer at that rate');
    line('Early replies lean yes, so both of these read high.', '', '');
  }

  // ── Card by card, so the silent ones can be chased ──
  rowsOut.push(['', '', '']);
  rowsOut.push(['', '', '']);
  const detailStart = rowsOut.length + 1;
  rowsOut.push(['Card', 'Seats', 'Save the Date', 'Answered', 'Yes', 'Maybe', 'No', 'Expected', 'On the list?']);
  cardOrder.forEach(function(ci) {
    const c = cards[ci];
    rowsOut.push([
      c.label, c.seats,
      cStd === -1 ? '' : (c.std ? 'sent' : ''),
      c.answered ? 'yes' : '',
      c.answered ? c.yes : '', c.answered ? c.maybe : '', c.answered ? c.no : '',
      c.answered ? c.yes + 0.5 * c.maybe : '',
      c.token ? '' : 'not found on Invites',
    ]);
  });
  if (loose.length) {
    rowsOut.push(['', '', '']);
    rowsOut.push(['Replies that match no card', '', '', '', '', '', '', '', '']);
    loose.forEach(function(r) {
      let y = 0, m = 0, n = 0;
      r.attendees.forEach(function(a) {
        const st = S(a.status).toLowerCase();
        if (st === 'yes') y++; else if (st === 'maybe') m++; else if (st === 'no') n++;
      });
      rowsOut.push([r.who.trim(), r.attendees.length, '', 'yes', y, m, n, y + 0.5 * m, 'self-added']);
    });
  }

  const width = rowsOut.reduce(function(w, r) { return Math.max(w, r.length); }, 3);
  const padded = rowsOut.map(function(r) {
    const copy = r.slice();
    while (copy.length < width) copy.push('');
    return copy;
  });
  out.getRange(1, 1, padded.length, width).setValues(padded);

  // Light formatting: the title, the section headings and the table header.
  out.getRange(1, 1, 1, width).setFontWeight('bold').setFontSize(13);
  padded.forEach(function(r, i) {
    const label = S(r[0]);
    if (label && label === label.toUpperCase() && !S(r[1]) && label.length > 2) {
      out.getRange(i + 1, 1, 1, width).setFontWeight('bold');
    }
  });
  out.getRange(detailStart, 1, 1, width).setFontWeight('bold');
  out.setFrozenRows(1);
  for (let c = 1; c <= width; c++) out.autoResizeColumn(c);

  Logger.log('Dashboard rebuilt. ' + t.cards + ' cards, ' + t.seats + ' seats, ' +
             t.answered + ' answered, expected ' + expected + '.');
  if (cStd === -1) {
    Logger.log('No Save the Date column found — add one headed "Save the Date" on "' +
               cartons.getName() + '" and run this again.');
  }
  if (loose.length) {
    Logger.log(loose.length + ' repl(y/ies) could not be matched to a card; ' +
               'they are listed at the foot of the tab.');
  }
}


// ══════════════════════════════════════════════════
// BOTH ANSWERS, SIDE BY SIDE, ON Invites
//
// People reply wherever the invitation reached them: on the website, or on
// the party list kept elsewhere. Neither sheet alone says who is coming.
// tagReplies() writes two columns on Invites — "Rep FB" and "Rep Website" —
// each holding yes, maybe, no, or blank for no answer yet.
//
// They go on Invites, not Cartons, because Invites has ONE ROW PER PERSON
// and the answers are per person: there are couples here where one says yes
// and the other maybe, which a single cell on a shared card could not hold.
// Not on Guests either — that tab is wiped and rebuilt from RSVPs, so
// anything written there is lost.
//
// To use it: paste the party-list export into a tab called "FB" (a name
// column and a status column, with a header row), then run tagReplies().
// It rewrites both columns from scratch each run and touches nothing else.
// ══════════════════════════════════════════════════

const FB_TAB    = 'FB';
const COL_FB    = 'Rep FB';
const COL_WEB   = 'Rep Website';

// What the two lists call an answer. Anything not listed is treated as no
// answer yet — "Invited" on the party export means exactly that, not a no.
const FB_YES   = ['going', 'yes', 'oui', 'ja', 'attending'];
const FB_MAYBE = ['maybe', 'peut-etre', 'peut-être', 'vielleicht', 'interested'];
const FB_NO    = ['no', 'non', 'nein', 'not going', "can't go", 'cant go', 'declined'];

// The young children at the kids' table have no row on Invites — they are
// counted per card in "Enfants (sans diner)" instead — so their answers can
// never be placed on a person, and saying so every run alongside the real
// failures buries those. What the guest wrote in "relationship" is the only
// statement of who the person is, and it is theirs, so it is what is read.
//
// A possessive or article is stripped and the rest must match a whole entry:
// "son" on its own is a child, while "son mari" — her husband — is not, and a
// loose word search would have read it as one.
const CHILD_RELATIONS = ['enfant', 'enfants', 'fille', 'filles', 'fils',
                         'son', 'sons', 'daughter', 'daughters',
                         'child', 'children', 'kid', 'kids',
                         'bébé', 'bebe', 'baby', 'babies',
                         'sohn', 'tochter', 'kind', 'kinder'];

function isChildRelation(v) {
  const s = (v === null || v === undefined ? '' : v.toString())
    .trim().toLowerCase()
    .replace(/^(notre|nos|leur|leurs|mon|ma|mes|our|my|their|unser|unsere)\s+/, '')
    .replace(/[.!]+$/, '');
  return CHILD_RELATIONS.indexOf(s) !== -1;
}

// Names that differ between the two lists, because people appear on one
// under a married name, a maiden name or a shortened contact name. The key
// is what the export says; the value is the name on Invites. Add to this
// rather than editing either list — neither of them is wrong.
const FB_ALIASES = {
  'coralie assier de pompignan': 'Coralie Dabas',
  'guilherme fabre':             'Guillaume Fabre',
  'jean christophe rey':         'Jean-Christophe de Reynal de Saint-Michel',
  'marion assier de pompignan':  'Marion de Curieres de Castelnau',
  'maud grand':                  'Maud Arminjon',
  'victoria frey':               'Victoria Mattei',
  'gwendoline fabre':            'Gwendoline Lafosse-Marin',
  'anne isabelle deebee':        'Anne-Isabelle de Bokay',
  'laetitia djhm':               'Laeticia de Jaham',
  'pierre mlr':                  'Pierre Muller',
  'guillaume trrnr gr':          'Guillaume Gouyer',
  'l barth fbr':                 'Louis Barthelemy Fabre',
  'louis lm':                    'Louis Lafosse-Marin',
  'philippe lm':                 'Philippe Lafosse-Marin',
  'tonie jneid':                 'Antoinette Jneid',
};

// Particles carry no weight in a surname comparison: "de Ligny" on one list
// is "de Ligny Tandefelt" on the other, and only "ligny" tells them apart.
const FB_PARTICLES = ['de','du','des','da','di','del','la','le','von','van',
                      'der','den','zu','of','freiin','et','and','und'];

function fbSurnameTokens(s) {
  return normalizeName(s).split(' ').filter(function(t) {
    return t && FB_PARTICLES.indexOf(t) === -1;
  });
}

function fbStatus(raw) {
  const s = (raw || '').toString().trim().toLowerCase();
  if (FB_YES.indexOf(s)   !== -1) return 'yes';
  if (FB_MAYBE.indexOf(s) !== -1) return 'maybe';
  if (FB_NO.indexOf(s)    !== -1) return 'no';
  return '';
}

// Every way a written name could divide into given name and surname. Given
// names here run to two words — Jean-Christophe, Louis Barthélémy — and the
// export sometimes puts the surname first ("Huyghues Despointes Dimitri").
function fbSplits(name) {
  const t = normalizeName(name).split(' ').filter(Boolean);
  if (t.length < 2) return [{ first: t.join(' '), surn: [] }];
  const out = [];
  const keep = function(a) {
    return a.filter(function(x) { return FB_PARTICLES.indexOf(x) === -1; });
  };
  // Longest given name first. "Anne-Isabelle de Bokay" must be tried as
  // Anne-Isabelle before it is tried as Anne, or it matches the Anne on a
  // different invitation — there is one — and marks the wrong person.
  for (let k = t.length - 1; k >= 1; k--) out.push({ first: t.slice(0, k).join(' '), surn: keep(t.slice(k)) });
  for (let k = t.length - 1; k >= 1; k--) out.push({ first: t.slice(-k).join(' '),  surn: keep(t.slice(0, -k)) });
  return out;
}

// Finds or appends a column by its header, so nothing already on the sheet
// moves and running this twice does not add a second copy.
function columnByHeader(sheet, title) {
  const width = Math.max(1, sheet.getLastColumn());
  const head = sheet.getRange(1, 1, 1, width).getValues()[0]
    .map(function(h) { return (h === null || h === undefined ? '' : h.toString().trim().toLowerCase()); });
  const at = head.indexOf(title.toLowerCase());
  if (at !== -1) return at + 1;
  const col = width + 1;
  sheet.getRange(1, col).setValue(title);
  return col;
}

function tagReplies() {
  const ss = SpreadsheetApp.openById(SHEET_ID);
  const invites = getGuestListSheet();
  if (!invites) { Logger.log('PROBLEM: no guest-list tab found.'); return; }

  const S = function(v) { return v === null || v === undefined ? '' : v.toString().trim(); };
  const rows = invites.getDataRange().getValues();

  // One entry per person on the guest list, carrying the row to write back to.
  const people = [];
  for (let i = 1; i < rows.length; i++) {
    const first = S(rows[i][1]), last = S(rows[i][2]);
    if (!first && !last) continue;
    people.push({ row: i + 1, first: first, last: last, token: S(rows[i][4]),
                  fn: normalizeName(first), surn: fbSurnameTokens(last),
                  fb: '', web: '' });
  }
  if (!people.length) { Logger.log('PROBLEM: no named rows on the guest list.'); return; }

  // ── The party list ───────────────────────────────
  let fbSeen = 0;
  const fbMissed = [];
  const fb = ss.getSheetByName(FB_TAB);
  if (!fb) {
    Logger.log('No "' + FB_TAB + '" tab, so "' + COL_FB + '" is left empty. ' +
               'Paste the export into one to fill it.');
  } else {
    const fbRows = fb.getDataRange().getValues();
    const fbHead = (fbRows[0] || []).map(function(h) { return S(h).toLowerCase(); });
    let cName = fbHead.indexOf('name');   if (cName === -1) cName = 0;
    let cStat = fbHead.indexOf('status'); if (cStat === -1) cStat = 1;

    for (let i = 1; i < fbRows.length; i++) {
      const name = S(fbRows[i][cName]);
      const answer = fbStatus(fbRows[i][cStat]);
      if (!name || !answer) continue;              // "Invited" is not an answer
      fbSeen++;
      const target = FB_ALIASES[normalizeName(name)] || name;
      const tries = fbSplits(target);
      let hit = null;
      for (let t = 0; t < tries.length && !hit; t++) {
        if (!tries[t].surn.length) continue;
        for (let j = 0; j < people.length && !hit; j++) {
          if (people[j].fn !== tries[t].first) continue;
          for (let k = 0; k < tries[t].surn.length; k++) {
            if (people[j].surn.indexOf(tries[t].surn[k]) !== -1) { hit = people[j]; break; }
          }
        }
      }
      if (hit) hit.fb = answer;
      else fbMissed.push(name + ' (' + answer + ')');
    }
  }

  // ── The website ──────────────────────────────────
  // Replies are keyed by household token; within a household the attendees
  // are matched to people by given name, which is how the form collected them.
  const byToken = {};
  people.forEach(function(p) {
    if (!p.token) return;
    (byToken[p.token] = byToken[p.token] || []).push(p);
  });

  const rsvps = getSheet().getDataRange().getValues();
  const rHead = (rsvps[0] || []).map(function(h) { return S(h).toLowerCase(); });
  const cAtt = rHead.indexOf('attendees (json)');
  const cTok = rHead.indexOf('household token');
  let webSeen = 0;
  const webMissed = [];                  // could not be placed — needs eyes
  const webKids   = [];                  // expected to have no row at all

  for (let i = 1; i < rsvps.length; i++) {
    const raw = S(rsvps[i][cAtt]);
    if (!raw) continue;
    let attendees;
    try { attendees = JSON.parse(raw); } catch (e) { continue; }
    const token = S(rsvps[i][cTok]);
    const household = byToken[token] || [];
    (attendees || []).forEach(function(a) {
      const answer = S(a.status).toLowerCase();
      if (['yes', 'maybe', 'no'].indexOf(answer) === -1) return;
      webSeen++;
      const want = normalizeName(a.firstName);
      let hit = null;
      for (let j = 0; j < household.length && !hit; j++) {
        if (household[j].fn === want) hit = household[j];
      }
      // A household of one that answered for one person needs no name match.
      if (!hit && household.length === 1 && (attendees || []).length === 1) hit = household[0];
      if (hit) { hit.web = answer; return; }
      const who = S(a.firstName) + ' ' + S(a.lastName) + ' (' + answer + ')';
      // A child named as one on a reply that does belong to an invitation is
      // where it should be; there is simply no row to carry the answer. One
      // on a self-added reply still needs looking at, because the reply
      // itself has not been attached to anybody.
      if (isChildRelation(a.relationship) && token && token !== 'Self-added') {
        webKids.push(who + ' — ' + S(a.relationship));
      } else {
        webMissed.push(who + (token && token !== 'Self-added' ? '' : ' — self-added'));
      }
    });
  }

  // ── Write both columns ───────────────────────────
  const colFb  = columnByHeader(invites, COL_FB);
  const colWeb = columnByHeader(invites, COL_WEB);
  const lastRow = people[people.length - 1].row;
  const outFb = [], outWeb = [];
  const byRow = {};
  people.forEach(function(p) { byRow[p.row] = p; });
  for (let r = 2; r <= lastRow; r++) {
    outFb.push([byRow[r] ? byRow[r].fb : '']);
    outWeb.push([byRow[r] ? byRow[r].web : '']);
  }
  invites.getRange(2, colFb,  outFb.length,  1).setValues(outFb);
  invites.getRange(2, colWeb, outWeb.length, 1).setValues(outWeb);

  const count = function(key, val) {
    return people.filter(function(p) { return p[key] === val; }).length;
  };
  Logger.log('"' + COL_FB + '" in column ' + colFb + ', "' + COL_WEB + '" in column ' + colWeb + '.');
  Logger.log('  party list : ' + fbSeen + ' answers read — yes ' + count('fb', 'yes') +
             ', maybe ' + count('fb', 'maybe') + ', no ' + count('fb', 'no'));
  Logger.log('  website    : ' + webSeen + ' answers read — yes ' + count('web', 'yes') +
             ', maybe ' + count('web', 'maybe') + ', no ' + count('web', 'no'));
  if (fbMissed.length) {
    Logger.log('  party-list names not on the guest list (' + fbMissed.length + ') — ' +
               'add them to FB_ALIASES if they are there under another name:');
    fbMissed.forEach(function(m) { Logger.log('    ' + m); });
  }
  if (webKids.length) {
    Logger.log('  children at the kids’ table, so no guest-list row to put an ' +
               'answer on (' + webKids.length + ') — nothing to fix, they are ' +
               'counted per card in "Enfants (sans diner)":');
    webKids.forEach(function(m) { Logger.log('    ' + m); });
  }
  if (webMissed.length) {
    Logger.log('  website answers not placed on a person (' + webMissed.length + '):');
    webMissed.forEach(function(m) { Logger.log('    ' + m); });
  }
}


// ══════════════════════════════════════════════════
// CONTACT DETAILS FROM THE REPLIES
//
// A guest typing their address into the RSVP is the only place some of those
// addresses exist — the name search deliberately never sends an address to
// the browser, so what they type is their own, not a confirmation of yours.
// importRsvpContacts() copies those details onto Invites.
//
// Run previewRsvpContacts() first. Both write a report tab; only the second
// one touches Invites, and it FILLS EMPTY CELLS ONLY. Where the guest list
// already holds something different it reports a conflict and leaves the
// existing value alone, because yours may well be the better of the two.
//
// Phone travels with the email: both belong to the person who filled the
// form in, not to the whole invitation.
// ══════════════════════════════════════════════════

const CONTACT_REPORT_TAB = 'Contact import';

function previewRsvpContacts() { runRsvpContactImport(false); }
function importRsvpContacts()  { runRsvpContactImport(true); }

function runRsvpContactImport(apply) {
  const ss     = SpreadsheetApp.openById(SHEET_ID);
  const sheet  = getGuestListSheet();
  if (!sheet) { Logger.log('PROBLEM: no guest-list tab found.'); return; }

  const S = function(v) { return v === null || v === undefined ? '' : v.toString().trim(); };
  const invRows = sheet.getDataRange().getValues();

  // Guest-list rows grouped by the invitation they belong to.
  const byToken = {};
  for (let i = 1; i < invRows.length; i++) {
    const tok = S(invRows[i][4]);
    if (!tok) continue;
    (byToken[tok] = byToken[tok] || []).push({
      row: i + 1, first: S(invRows[i][1]), last: S(invRows[i][2]),
      email: S(invRows[i][8]), phone: S(invRows[i][9]),
      address: S(invRows[i][12]), country: S(invRows[i][13]),
    });
  }

  // One reply per invitation: the most recently updated, if there are two.
  const rsvps = getSheet().getDataRange().getValues();
  const rHead = (rsvps[0] || []).map(function(h) { return S(h).toLowerCase(); });
  const cEmail = rHead.indexOf('email'), cLast = rHead.indexOf('last name');
  const cFirst = rHead.indexOf('first name(s)'), cAddr = rHead.indexOf('address');
  const cTok = rHead.indexOf('household token'), cCountry = rHead.indexOf('country');
  const cUpd = rHead.indexOf('updated'), cSub = rHead.indexOf('submitted');
  const cPhone = rHead.indexOf('phone');

  const latest = {};
  for (let i = 1; i < rsvps.length; i++) {
    const tok = S(rsvps[i][cTok]);
    if (!tok || tok === 'Self-added' || !byToken[tok]) continue;
    const when = S(rsvps[i][cUpd]) || S(rsvps[i][cSub]);
    if (!latest[tok] || when > latest[tok].when) {
      latest[tok] = { when: when, row: i + 1,
                      email: S(rsvps[i][cEmail]), address: S(rsvps[i][cAddr]),
                      country: S(rsvps[i][cCountry]),
                      phone: cPhone === -1 ? '' : S(rsvps[i][cPhone]),
                      first: S(rsvps[i][cFirst]), last: S(rsvps[i][cLast]) };
    }
  }

  const report = [['Invitation', 'Field', 'From the reply', 'Result', 'Guest-list row']];
  let filled = 0, conflict = 0, already = 0;

  const place = function(target, col, field, value, label) {
    if (!value) return;
    const have = field === 'email' ? target.email
               : field === 'phone' ? target.phone
               : field === 'address' ? target.address : target.country;
    if (have && normalizeName(have) === normalizeName(value)) {
      report.push([label, field, value, 'already the same', target.row]); already++; return;
    }
    if (have) {
      report.push([label, field, value,
                   'CONFLICT — guest list has "' + have + '", left unchanged', target.row]);
      conflict++; return;
    }
    if (apply) sheet.getRange(target.row, col).setValue(value);
    report.push([label, field, value, apply ? 'filled in' : 'would be filled in', target.row]);
    filled++;
  };

  Object.keys(latest).forEach(function(tok) {
    const r = latest[tok];
    const members = byToken[tok];
    const label = buildHouseholdLabel(members.map(function(m) {
      return { firstName: m.first, lastName: m.last };
    })) || members[0].first + ' ' + members[0].last;

    // The address belongs to the invitation, so it goes on every member.
    members.forEach(function(m) {
      place(m, 13, 'address', r.address, label);
      place(m, 14, 'country', r.country, label);
    });

    // The email belongs to ONE person — whoever filled the form in. Writing
    // it onto the whole household would claim a wife's address is her
    // husband's. Match by name; if the name does not match anyone, say so
    // rather than guessing a row.
    const want = normalizeName(r.first + ' ' + r.last);
    let who = null;
    members.forEach(function(m) {
      if (!who && normalizeName(m.first + ' ' + m.last) === want) who = m;
    });
    if (!who) {
      members.forEach(function(m) {
        if (!who && normalizeName(m.first) === normalizeName(r.first)) who = m;
      });
    }
    if (who) {
      place(who, 9, 'email', r.email, label);
      place(who, 10, 'phone', r.phone, label);
    }
    else if (r.email) {
      report.push([label, 'email', r.email,
                   'NOT PLACED — "' + r.first + ' ' + r.last + '" matches nobody on this invitation', '']);
    }
  });

  let out = ss.getSheetByName(CONTACT_REPORT_TAB);
  if (!out) out = ss.insertSheet(CONTACT_REPORT_TAB);
  out.clear();
  out.getRange(1, 1, report.length, report[0].length).setValues(report);
  out.getRange(1, 1, 1, report[0].length).setFontWeight('bold');
  out.setFrozenRows(1);

  Logger.log((apply ? 'Contacts imported. ' : 'PREVIEW — nothing written. ') +
             'filled ' + filled + ' · already the same ' + already + ' · conflicts ' + conflict);
  Logger.log('Full report on the "' + CONTACT_REPORT_TAB + '" tab.');
  if (!apply) Logger.log('Run importRsvpContacts() to apply.');
}

// ══════════════════════════════════════════════════
// THE GIFT LIST
//
// Three tabs, all created by setupGiftList():
//
//   Cadeaux        one row per gift. You edit this.
//   Contributions  one row per contribution. Written by the site; the only
//                  column you touch is Statut.
//   Config         the bank details. They live here and NOT in the
//                  repository, which is public and whose history keeps a
//                  file long after it is deleted.
//
// Money is never taken by this site and no card details pass through it. A
// guest is shown where to send a transfer and told the reference to quote;
// everything after that happens in your bank, not here.
//
// The endpoint accepts unauthenticated posts, so two rules hold:
//   · the price is read from Cadeaux, never from the request. A posted
//     price would be a price anyone could choose.
//   · "Reçu" is never set from the web. The site can only ever record
//     "Annoncé"; money is confirmed by you, against your statement.
// ══════════════════════════════════════════════════

// The gift list is its own spreadsheet, not a tab of the wedding one.
// Contributions and Config live in it too, so the whole list is one file you
// can open, sort and edit without the RSVP data in the way.
const GIFTS_SHEET_ID = '1qBz4I3SWY2aWxj9_hPsNwqemiCFA6OQ2itip8OFu_M4';

const GIFTS_NAME   = 'Cadeaux';
const CONTRIB_NAME = 'Contributions';
const CONFIG_NAME  = 'Config';

const GIFT_HEADERS    = ['id', 'nom', 'description', 'categorie', 'prix',
                         'image_url', 'montant_recu', 'statut'];
const CONTRIB_HEADERS = ['Référence', 'Reçu le', 'Cadeau (ID)', 'Cadeau', 'Montant', 'Statut',
                         'Nom', 'Email', 'Message', 'Moyen', 'Household', 'Note'];

function setupGiftList() {
  const ss = SpreadsheetApp.openById(GIFTS_SHEET_ID);

  let g = ss.getSheetByName(GIFTS_NAME);
  if (!g) {
    g = ss.insertSheet(GIFTS_NAME);
    g.appendRow(GIFT_HEADERS);
    g.appendRow(['G01', 'Un dîner chez un vigneron',
                 'Une longue table, du Gigondas, et personne pour nous presser.',
                 'Voyage de noces', 180, '', 0, '']);
    g.appendRow(['LIBRE', 'Cagnotte libre',
                 'Si rien ne vous parle dans la liste, ceci rejoint le pot commun.',
                 '', 0, '', 0, '']);
    g.setFrozenRows(1);
  }

  let c = ss.getSheetByName(CONTRIB_NAME);
  if (!c) {
    c = ss.insertSheet(CONTRIB_NAME);
    c.appendRow(CONTRIB_HEADERS);
    c.setFrozenRows(1);
  }

  let cfg = ss.getSheetByName(CONFIG_NAME);
  if (!cfg) {
    cfg = ss.insertSheet(CONFIG_NAME);
    cfg.appendRow(['clé', 'valeur']);
    [['beneficiaire', 'Éléonore & Hubert'],
     ['iban', ''], ['bic', ''], ['wero', ''], ['paypal', ''],
     ['bcc', '']].forEach(function (r) { cfg.appendRow(r); });
    cfg.setFrozenRows(1);
  }

  Logger.log('Ready. Fill in Config (iban, wero, bcc), then add your gifts to "' +
             GIFTS_NAME + '". Nothing here is public until you deploy.');
}

function giftConfig() {
  const sh = SpreadsheetApp.openById(GIFTS_SHEET_ID).getSheetByName(CONFIG_NAME);
  const out = {};
  if (!sh) return out;
  sh.getDataRange().getValues().slice(1).forEach(function (r) {
    const k = (r[0] || '').toString().trim().toLowerCase();
    if (k) out[k] = (r[1] == null ? '' : r[1]).toString().trim();
  });
  return out;
}

// The amount a gift has actually been promised, summed here from the
// Contributions tab rather than kept as a running total on Cadeaux: a
// running total drifts the moment a row is edited or deleted by hand.
function giftTotals() {
  // GIFTS_SHEET_ID, not SHEET_ID: Contributions is a tab of the gift book.
  // Opening the RSVP book instead found no tab, returned {}, and showed
  // every gift as 0 € raised however much had come in.
  const sh = SpreadsheetApp.openById(GIFTS_SHEET_ID).getSheetByName(CONTRIB_NAME);
  const out = {};
  if (!sh || sh.getLastRow() < 2) return out;
  const rows = sh.getDataRange().getValues();
  const head = rows[0].map(function (h) { return (h || '').toString().trim(); });
  const cGift = head.indexOf('Cadeau (ID)'), cAmt = head.indexOf('Montant'),
        cSt   = head.indexOf('Statut');
  rows.slice(1).forEach(function (r) {
    const id = (r[cGift] || '').toString().trim();
    const st = (r[cSt] || '').toString().trim().toLowerCase();
    if (!id || st === 'annulé' || st === 'annule') return;   // a cancelled row counts for nothing
    out[id] = (out[id] || 0) + (Number(r[cAmt]) || 0);
  });
  return out;
}

// Column names, as the sheet may reasonably spell them. Each entry is tried
// in order; the first that matches a header wins. Add a spelling here rather
// than renaming a column, which is the same rule the card list follows.
const GIFT_COLS = {
  id:           ['id', 'réf', 'ref'],
  nom:          ['cadeau', 'nom', 'gift', 'name'],
  description:  ['description', 'détail', 'detail'],
  categorie:    ['catégorie', 'categorie', 'category'],
  prix:         ['prix (€)', 'prix', 'price', 'montant'],
  image_url:    ['image (url)', 'image_url', 'image', 'photo'],
  marque:       ['marque', 'brand'],
  publier:      ['publier', 'publié', 'publie', 'publish', 'en ligne']
  // "Lien produit" is deliberately absent. It is the shopping reference and
  // must never reach the page: these are contributions, not purchases, and a
  // link to buy is how you end up with boxes to carry home.
};

// Twenty-three categories is too many to put in front of a guest, so they
// are gathered into six families and the page filters on those. A category
// that is not in this map becomes a family of its own rather than
// disappearing — inventing a new category in the sheet must never silently
// hide its gifts.
const GIFT_FAMILIES = {
  'mobilier': 'maison', 'luminaires': 'maison', 'décoration': 'maison',
  'decoration': 'maison', 'objets de la maison': 'maison', 'maison': 'maison',
  'extérieur': 'maison', 'exterieur': 'maison', 'vases': 'maison',

  'argenterie': 'table', 'vaisselle du quotidien': 'table',
  'vaisselle de fête': 'table', 'vaisselle de fete': 'table',
  'couverts': 'table', 'verres': 'table', 'linge de table': 'table',
  'bougeoirs & bougies': 'table',

  'linge de maison': 'linge', 'coussins & plaids': 'linge',

  'cuisine': 'cuisine', 'bar & champagne': 'cuisine',

  'expériences': 'experiences', 'experiences': 'experiences',
  'voyages': 'experiences', 'golf': 'experiences', 'ski': 'experiences',

  'livres & jeux': 'livres'
};

function giftFamily(categorie) {
  const k = (categorie || '').toString().trim().toLowerCase();
  return GIFT_FAMILIES[k] || k;
}

function giftColumn(head, key) {
  const names = GIFT_COLS[key] || [];
  for (let i = 0; i < names.length; i++) {
    const at = head.indexOf(names[i]);
    if (at !== -1) return at;
  }
  return -1;
}

function listGifts() {
  // By name, not by position: the tab order is hers to rearrange, and a
  // first tab that happened to be Config would publish nothing at all.
  const ss = SpreadsheetApp.openById(GIFTS_SHEET_ID);
  const sh = ss.getSheetByName(GIFTS_NAME) || ss.getSheets()[0];
  if (!sh) return { error: 'No gift tab found in the gift spreadsheet.' };
  const rows = sh.getDataRange().getValues();
  const head = rows[0].map(function (h) { return (h || '').toString().trim().toLowerCase(); });
  const col  = function (n) { return giftColumn(head, n); };
  const totals = giftTotals();

  const cadeaux = [];
  let held = 0;
  rows.slice(1).forEach(function (r) {
    const idc = col('id');
    const id = (idc === -1 ? '' : (r[idc] || '')).toString().trim();
    if (!id) return;
    const at = function (k) { const i = col(k); return i === -1 ? '' : (r[i] || ''); };
    // Only ticked rows go on the website. The rest stay in the sheet as the
    // planning list, which is most of what these 352 rows currently are.
    // With no Publier column at all nothing is held back, so the list keeps
    // working for a sheet that predates the column.
    if (col('publier') !== -1 && !isTicked(at('publier'))) { held++; return; }
    const prix = Number(at('prix')) || 0;
    const recu = totals[id] || 0;
    cadeaux.push({
      id: id,
      nom:          at('nom').toString(),
      description:  at('description').toString(),
      categorie:    at('categorie').toString(),
      famille:      giftFamily(at('categorie')),
      marque:       at('marque').toString(),
      prix:         prix,
      image_url:    at('image_url').toString(),
      montant_recu: recu,
      statut:       prix === 0 ? 'libre' : (recu >= prix ? 'finance' : (recu > 0 ? 'partiel' : 'disponible'))
    });
  });

  Logger.log(cadeaux.length + ' gift(s) published, ' + held + ' held back.');

  const cfg = giftConfig();
  return {
    // Only what a guest needs in order to pay. The bcc address is ours and
    // is deliberately not among them.
    paiement: { beneficiaire: cfg.beneficiaire || SENDER_NAME, iban: cfg.iban || '',
                bic: cfg.bic || '', wero: cfg.wero || '', paypal: cfg.paypal || '' },
    cadeaux: cadeaux
  };
}

function giftReferenceCode() {
  const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';   // no O/0, no I/1: these get read aloud
  let s = '';
  for (let i = 0; i < 4; i++) s += A.charAt(Math.floor(Math.random() * A.length));
  return 'EH-' + s;
}

function addContribution(data) {
  const amount = Math.round(Number(data && data.amount) || 0);
  const giftId = (data && data.giftId || '').toString().trim();
  const name   = (data && data.name   || '').toString().trim();
  const email  = (data && data.email  || '').toString().trim();
  if (!giftId)                return { error: 'No gift' };
  if (!(amount > 0))          return { error: 'No amount' };
  if (!name)                  return { error: 'No name' };
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { error: 'Bad email' };

  const ss = SpreadsheetApp.openById(GIFTS_SHEET_ID);
  const gs = ss.getSheetByName(GIFTS_NAME) || ss.getSheets()[0];
  if (!gs) return { error: 'No gift list' };

  // The gift is looked up here, and its name and price come from the sheet —
  // never from the request, which anyone can write.
  const rows = gs.getDataRange().getValues();
  const head = rows[0].map(function (h) { return (h || '').toString().trim().toLowerCase(); });
  const gc = function (k) { return giftColumn(head, k); };
  let gift = null;
  rows.slice(1).forEach(function (r) {
    if ((gc('id') === -1 ? '' : (r[gc('id')] || '')).toString().trim() === giftId) {
      gift = { nom: (gc('nom') === -1 ? '' : (r[gc('nom')] || '')).toString(),
               prix: Number(gc('prix') === -1 ? 0 : r[gc('prix')]) || 0 };
    }
  });
  if (!gift) return { error: 'Unknown gift' };

  const cs = ss.getSheetByName(CONTRIB_NAME);
  if (!cs) return { error: 'No contributions tab. Run setupGiftList().' };
  ensureHeaders(cs, CONTRIB_HEADERS);

  const ref = giftReferenceCode();
  cs.appendRow([ref, new Date(), giftId, gift.nom, amount, 'Annoncé', name, email,
                (data.message || '').toString(), (data.method || '').toString(),
                (data.household || '').toString(), '']);

  const cfg = giftConfig();
  try { sendGiftEmail(data, gift, amount, ref, cfg); }
  catch (e) { /* a mail that will not send must not lose the contribution */ }

  return { success: true, reference: ref };
}

// A receipt, not a thank-you: the thank-you is written by hand and posted.
// So there is no sign-off from Eléonore and Hubert here — a receipt does not
// come from a person — and the only "thank you" left is the functional one
// asking for the reference.
//
// The bank details are repeated in the email on purpose. Someone who means
// to pay later then has the IBAN and their own reference in their inbox
// rather than on a page they have closed, which is the single thing most
// likely to make a transfer arrive, and arrive matchable.
const GIFT_EMAIL = {
  en: {
    subject: 'Your contribution – Éléonore & Hubert\u2019s gift list',
    hello:   function (n) { return 'Hello ' + n + ','; },
    intro:   'We have recorded your contribution to Éléonore & Hubert\u2019s gift list.',
    yours:   'Your contribution:',
    bank:    'Bank details for the transfer:',
    lGift: 'Gift', lAmount: 'Amount', lRef: 'Reference', lDate: 'Date',
    lName: 'Account name', lIban: 'IBAN', lBic: 'BIC', lWero: 'Wero',
    close:   function (r) {
      return 'Please quote the reference ' + r + ' with your transfer: it is what lets us ' +
             'match your contribution to the payment received.';
    },
    foot:    'Gift list · eleonorehubert2027.netlify.app'
  },
  fr: {
    subject: 'Votre participation – Liste de mariage d\u2019Éléonore & Hubert',
    hello:   function (n) { return 'Bonjour ' + n + ','; },
    intro:   'Nous avons bien enregistré votre participation à la liste de mariage d\u2019Éléonore & Hubert.',
    yours:   'Votre participation :',
    bank:    'Coordonnées pour le virement :',
    lGift: 'Cadeau', lAmount: 'Montant', lRef: 'Référence', lDate: 'Date',
    lName: 'Bénéficiaire', lIban: 'IBAN', lBic: 'BIC', lWero: 'Wero',
    close:   function (r) {
      return 'Merci d\u2019indiquer la référence ' + r + ' lors du virement : c\u2019est elle qui nous ' +
             'permet de rapprocher votre participation du paiement reçu.';
    },
    foot:    'Liste de mariage · eleonorehubert2027.netlify.app'
  },
  // du, not ihr: this names one person, the same case as the "is this you?"
  // step. German would normally reach for Sie here, but the site has none.
  de: {
    subject: 'Dein Beitrag – Hochzeitsliste von Éléonore & Hubert',
    hello:   function (n) { return 'Hallo ' + n + ','; },
    intro:   'wir haben deinen Beitrag zur Hochzeitsliste von Éléonore & Hubert erfasst.',
    yours:   'Dein Beitrag:',
    bank:    'Bankverbindung für die Überweisung:',
    lGift: 'Geschenk', lAmount: 'Betrag', lRef: 'Verwendungszweck', lDate: 'Datum',
    lName: 'Empfänger', lIban: 'IBAN', lBic: 'BIC', lWero: 'Wero',
    close:   function (r) {
      return 'Bitte gib ' + r + ' als Verwendungszweck an: daran ordnen wir deinen Beitrag ' +
             'der eingegangenen Zahlung zu.';
    },
    foot:    'Hochzeitsliste · eleonorehubert2027.netlify.app'
  }
};

function sendGiftEmail(data, gift, amount, ref, cfg) {
  const t = GIFT_EMAIL[(data.lang || 'en').toLowerCase()] || GIFT_EMAIL.en;
  const tz = Session.getScriptTimeZone();
  const pad = function (k, v) { return '  \u2022 ' + k + ' — ' + v; };

  const lines = [
    pad(t.lGift,   gift.nom),
    pad(t.lAmount, amount + ' \u20ac'),
    pad(t.lRef,    ref),
    pad(t.lDate,   Utilities.formatDate(new Date(), tz, 'dd/MM/yyyy'))
  ];

  const bank = [pad(t.lName, cfg.beneficiaire || SENDER_NAME)];
  if (cfg.iban) bank.push(pad(t.lIban, cfg.iban));
  if (cfg.bic)  bank.push(pad(t.lBic,  cfg.bic));
  if (cfg.wero) bank.push(pad(t.lWero, cfg.wero));
  bank.push(pad(t.lRef, ref));

  const body = t.hello(data.name) + '\n\n' + t.intro + '\n\n' +
               t.yours + '\n' + lines.join('\n') + '\n\n' +
               t.bank  + '\n' + bank.join('\n')  + '\n\n' +
               t.close(ref) + '\n\n—\n' + t.foot;

  const opts = { to: data.email, subject: t.subject, body: body, name: SENDER_NAME };
  if (cfg.bcc) opts.bcc = cfg.bcc;     // the chase list
  MailApp.sendEmail(opts);
}
