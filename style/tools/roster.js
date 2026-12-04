// The cast roster for model sheets and the lineup: every cast file, its characters, deduplicated by base name
// (variants such as "JAMES · AWAY" or "MAYA · SEATED" are the same character). Entries drawn by a custom draw()
// (animals) are listed for the lineup but have no model sheet (they use no house face).
export const CASTS = ['house', 'citylife', 'hug', 'birdtest', 'italy', 'japan', 'nepal', 'spring', 'summer', 'autumn', 'winter'];
export const characters = async (key, { animals = false } = {}) => {
  const mod = await import(`./casts/${key}.js`), list = mod[key.toUpperCase()], title = mod.TITLE || key.toUpperCase();
  const seen = new Set(), out = [];
  for (const o of list) {
    if (o.draw && !animals) continue;
    const base = (o.name || '').split(' · ')[0];
    if (seen.has(base)) continue;
    seen.add(base); out.push({ base, o, title, key });
  }
  return out;
};
