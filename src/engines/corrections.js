// Kalıcı anahtarlar kaynakları ayırır. İlk deneme ve rozet günlüklerine yazılmaz.
export const activityKey = uid => 'activity/' + uid;
export const workshopKey = (kind, id) => 'workshop/' + kind + '/' + id;
export const labKey = id => 'lab/' + id;
export const oralKey = (id, stage) => 'oral/' + id + '/' + stage;

function trackReview(map, key, correct, response, at) {
  let card = map.get(key);
  const value = typeof response === 'string' ? response.slice(0, 1800) : null;
  if (correct) {
    if (!card || card.fixedAt) return card;
    card.fixedAt = card.previousFix = card.at = at;
    card.fixedResponse = value;
    card.fixes++;
  } else {
    if (!card) {
      card = {key, firstAt:at, firstResponse:value, previousFix:null, fixes:0, misses:0};
      map.set(key, card);
    }
    card.at = at;
    card.wrongResponse = value;
    card.fixedAt = card.fixedResponse = null;
    card.misses++;
  }
  return card;
}

// Older versions stored first answers only. Rebuild once in saved order within
// each source. Their IDs are disjoint, so interleaving timestamps is unnecessary.
export function ensureNotebook(profile) {
  if (profile.correctionBook) return profile.correctionBook;
  const map = new Map();
  for (const e of profile.events) {
    if (e.kind === 'digital') trackReview(map, activityKey(e.activityId), e.correct, e.response, e.at);
  }
  for (const a of profile.workshopProgress?.attempts || []) {
    trackReview(map, workshopKey(a.workshop, a.id), a.correct, a.response, a.at);
  }
  for (const a of profile.readingLab?.attempts || []) {
    trackReview(map, labKey(a.id), a.correct, a.response, a.at);
  }
  for (const a of profile.readingLab?.observations || []) recordOralCard(map, a);
  return profile.correctionBook = {version:1, cards:[...map.values()]};
}

export function noteAnswer(profile, key, correct, response, at = new Date().toISOString()) {
  const book = ensureNotebook(profile);
  const existing = book.cards.find(c => c.key === key);
  const card = trackReview(new Map(existing ? [[key,existing]] : []), key, correct, response, at);
  if (card && !existing) book.cards.push(card);
  return card;
}

function recordOralCard(map, entry) {
  if(entry.stage==='outside')return;
  const key = oralKey(entry.id, entry.stage);
  // A correction observed live includes a prior error. No spoken word is inferred.
  if (entry.outcome !== 'first') trackReview(map, key, false, null, entry.at);
  if (entry.outcome !== 'pending' && entry.outcome !== 'ack') trackReview(map, key, true, null, entry.at);
}
export function noteOral(profile, entry) {
  const book = ensureNotebook(profile);
  const map = new Map(book.cards.map(c => [c.key,c]));
  recordOralCard(map, entry);
  book.cards = [...map.values()];
}
export function sortedCards(profile, fixed) {
  return ensureNotebook(profile).cards.filter(c => !!c.fixedAt === fixed)
    .sort((a,b) => Date.parse(b.at) - Date.parse(a.at));
}

export function validNotebook(book) {
  const validDate = s => typeof s === 'string' && Number.isFinite(Date.parse(s));
  const optionalDate = s => s === null || validDate(s);
  const response = s => s === null || (typeof s === 'string' && s.length <= 1800);
  const unique = new Set();
  return book?.version === 1 && Array.isArray(book.cards) && book.cards.length <= 111000 &&
    book.cards.every(c => {
      if (!c || typeof c.key !== 'string' || c.key.length > 300 || unique.has(c.key) ||
          !/^(activity|workshop|lab|oral)\/[A-Za-z0-9._/-]+$/.test(c.key)) return false;
      unique.add(c.key);
      return validDate(c.firstAt) && validDate(c.at) && optionalDate(c.fixedAt) &&
        optionalDate(c.previousFix) && Number.isSafeInteger(c.misses) && c.misses > 0 &&
        Number.isSafeInteger(c.fixes) && c.fixes >= 0 && c.fixes <= c.misses &&
        !!c.previousFix === (c.fixes > 0) && (!c.fixedAt || c.previousFix === c.fixedAt) &&
        [c.firstResponse,c.wrongResponse,c.fixedResponse].every(response);
    });
}
