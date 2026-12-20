// 50 השלבים של קופאית 2000: חמישה אזורים, עשרה שלבים בכל אחד.
// d = [קושי בשלב הראשון של האזור, קושי באחרון]. כל אזור מתחיל קצת יותר קל ממה שהקודם נגמר.
const WORLDS = [
  { name: 'הסופר השכונתי', band: '#d9600f', wall: '#ffd65c', d: [1, 6], goods: [], bad: ['shoe', 'wrench'] },
  { name: 'מחלקת הירקות', band: '#3b8438', wall: '#d3e88f', d: [4, 9], goods: ['orange', 'carrot', 'eggplant', 'tomato', 'melon'], bad: ['sock', 'shoe'] },
  { name: 'מחלקת הקפואים', band: '#2475a6', wall: '#b9e2f3', d: [6, 10.5], goods: ['popsicle', 'icecream', 'pizza'], bad: ['bone', 'sock'] },
  { name: 'משמרת לילה', band: '#3f3880', wall: '#7f7cc0', d: [7.5, 11.5], goods: ['cola', 'cereal', 'pizza'], bad: ['spider', 'shoe'] },
  { name: 'ערב חג', band: '#a3234a', wall: '#ffc0ae', d: [9, 12.5], goods: ['grape', 'honey', 'challah', 'orange'], bad: ['sock', 'bone', 'spider'] },
];
const PER = 10, STAGES = WORLDS.length * PER;
const BASIC = ['milk', 'bread', 'cola', 'cereal', 'cheese', 'eggs', 'tuna', 'tomato', 'banana', 'melon', 'paper', 'soap'];
const ROUND = ['tomato', 'orange', 'melon'];

const base = d => ({
  customers: Math.min(8, 3 + Math.floor((d - 1) / 2)), min: Math.min(7, 3 + Math.floor(d / 3)), max: Math.min(10, 5 + Math.floor(d / 2)),
  junk: Math.min(.38, .15 + .019 * d), gap: Math.max(.25, .62 - .03 * d), travel: Math.max(1.5, 3.6 - .17 * d), slack: Math.max(.86, 1.66 - .068 * d),
  flip: d >= 3 ? Math.min(.3, .1 + .02 * d) : 0, fake: d >= 8 ? .12 : 0, amnon: d >= 5 ? .25 : 0,
  pool: BASIC, bad: ['shoe', 'wrench'], snacks: 1, wall: WORLDS[0].wall,
});
// בלי סוף: אותה נוסחה, כש-d עולה עם כל לקוח
const endlessLevel = served => base(1 + served / 2);
function stageLevel(k) {
  const w = Math.floor((k - 1) / PER), i = (k - 1) % PER, W = WORLDS[w], d = W.d[0] + (W.d[1] - W.d[0]) * i / (PER - 1), boss = i === PER - 1, L = base(d);
  Object.assign(L, {
    w, boss, wall: W.wall, bad: W.bad, pool: [...BASIC, ...W.goods, ...W.goods, ...W.goods],
    flip: k >= 3 ? .1 + .012 * d : 0, fake: k >= 8 ? .1 : 0, amnon: k >= 5 ? .25 : 0, snacks: k >= 45 ? 3 : 1,
    roll: w === 1 || w === 4 ? .7 : 0, six: k >= 15 ? .08 : 0, gold: k >= 25 ? .07 : 0, bag: k >= 35 ? .14 : 0,
    surge: w === 2 || w === 4 && i % 2 === 0, night: w === 3 || w === 4 && i % 2 === 1,
  });
  if (L.night) L.slack *= 1.08;
  if (boss) Object.assign(L, { customers: 1, min: 24 + w * 7, max: 24 + w * 7, snacks: 4 + w * 2 });
  return L;
}
// מה חדש בשלב: [משפט, ציורים]. הציורים הם שמות של מוצרים, או amnon
const NEWS = {
  1: ['לוחצים על מוצר כדי לסרוק אותו.', ['milk', 'bread', 'tomato']],
  3: ['חדש: מוצרים הפוכים. לחיצה אחת הופכת אותם, והשנייה סורקת.', ['^cola', '>', 'cola']],
  5: ['אמנון בתור! החטיף האדום שלו מהבית. לא לסרוק אותו.', ['amnon', 'snack']],
  8: ['חדש: מוצרים מתחזים. באמצע הדרך הם הופכים לגולגולת!', ['cheese', '>', 'skull']],
  10: ['אמנון קונה את כל הסופר לבד. עגלה אחת ענקית, עם הרבה חטיפים מהבית.', ['amnon']],
  11: ['תפוזים, עגבניות ואבטיחים מתגלגלים פתאום לצד השני של המסוע.', ['orange', 'tomato', 'melon']],
  15: ['חדש: שישיית מים. היא כבדה, אז צריך שלוש לחיצות.', ['six']],
  20: ['אמנון חזר, והעגלה שלו גדולה יותר.', ['amnon']],
  21: ['קר פה! המסוע קפוא, ומדי פעם הוא מחליק ומאיץ.', ['popsicle', 'icecream', 'pizza']],
  25: ['חדש: מוצר זהב נותן 3 שניות. תספיק לסרוק אותו לפני שהוא נעלם!', ['*cheese']],
  30: ['אמנון לקח את כל המקפיא.', ['amnon']],
  31: ['החשמל נופל מדי פעם. תזכור איפה הדברים האסורים!', ['spider', 'skull']],
  35: ['חדש: שקיות סגורות. לחיצה פותחת, ורק אז מחליטים אם לסרוק.', ['bagged', '>', 'skull']],
  40: ['אמנון בא באמצע הלילה, כשאין אף אחד.', ['amnon']],
  41: ['כל העיר קונה לחג. כל מה שלמדת, ביחד.', ['challah', 'honey', 'grape']],
  45: ['אמנון מביא עכשיו שלושה חטיפים בכל פעם.', ['snack', 'snack', 'snack']],
  50: ['השלב האחרון! אמנון, והעגלה הכי גדולה שהייתה פה.', ['amnon']],
};
