/** Monday's date in the community timezone, independent of the visitor's locale. */
export function gifWeekKey(date = new Date(), timeZone = 'Asia/Yerevan'): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone, year: 'numeric', month: 'numeric', day: 'numeric',
  }).formatToParts(date);
  const value = (type: string) => Number(parts.find(part => part.type === type)!.value);
  const day = new Date(Date.UTC(value('year'), value('month') - 1, value('day')));
  day.setUTCDate(day.getUTCDate() - (day.getUTCDay() + 6) % 7);
  return day.toISOString().slice(0, 10);
}

// Change this value to reshuffle the weekly selections for everyone.
const rotationSeed = 'yerevan-fgc-rotation-2';

// Start the repeating schedule on a Monday. UTC represents calendar dates here,
// while gifWeekKey determines the actual week in the community timezone.
const rotationEpoch = Date.UTC(2026, 11, 7);
const weekMilliseconds = 7 * 86400000;

/** Shuffle once deterministically, then show every entry before repeating. */
export function pickGif<T>(gifs: readonly T[], date = new Date(), timeZone = 'Asia/Yerevan'): T | undefined {
  if (!gifs.length) return undefined;
  let seed = 2166136261;
  for (const character of rotationSeed) seed = Math.imul(seed ^ character.charCodeAt(0), 16777619);
  // Seeded xorshift32; selection is reproducible without storage or Math.random.
  seed = seed || 1;
  const shuffled = [...gifs];
  for (let i = shuffled.length - 1; i > 0; i--) {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    const j = Math.floor(((seed >>> 0) / 4294967296) * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  const week = Math.floor((Date.parse(`${gifWeekKey(date, timeZone)}T00:00:00Z`) - rotationEpoch) / weekMilliseconds);
  const index = ((week % shuffled.length) + shuffled.length) % shuffled.length;
  return shuffled[index];
}
