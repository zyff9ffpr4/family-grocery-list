const test = require('node:test');
const assert = require('node:assert');
const P = require('../public/parser.js');
const I = require('../public/i18n.js');
const names = (t, l) => P.parse(t, l).map(x => x.name);

test('Chinese sentence with quantities', () => {
  assert.deepStrictEqual(P.parse('帮我记一下两斤鸡蛋、一瓶酱油和葱', 'zh-CN'),
    [{ name: '鸡蛋', qty: '两斤' }, { name: '酱油', qty: '一瓶' }, { name: '葱', qty: '' }]);
  assert.deepStrictEqual(names('买牛奶 还有面包 再来三个苹果', 'zh-CN'), ['牛奶', '面包', '苹果']);
  assert.deepStrictEqual(names('葱 姜 蒜', 'zh-CN'), ['葱', '姜', '蒜']);
  assert.deepStrictEqual(names('和牛两斤和三文鱼', 'zh-CN'), ['和牛', '三文鱼']); // 和牛 is not split
});
test('Singapore/Malaysia mixed Chinese-English', () => {
  assert.deepStrictEqual(names('买 milk 和 bread, also 鸡蛋', 'zh-CN'), ['milk', 'bread', '鸡蛋']);
});
test('English', () => {
  assert.deepStrictEqual(P.parse('add milk, 2 loaves of bread and a dozen eggs', 'en'),
    [{ name: 'milk', qty: '' }, { name: 'bread', qty: '2 loaves' }, { name: 'eggs', qty: 'a dozen' }]);
  assert.deepStrictEqual(names('we need toilet paper and bananas please', 'en'), ['toilet paper', 'bananas']);
});
test('Malay and Indonesian', () => {
  assert.deepStrictEqual(P.parse('tolong beli sebotol susu, dua kilo ayam dan roti', 'ms'),
    [{ name: 'susu', qty: 'sebotol' }, { name: 'ayam', qty: 'dua kilo' }, { name: 'roti', qty: '' }]);
  assert.deepStrictEqual(names('susu dan telur', 'id'), ['susu', 'telur']);
});
test('other languages split on their own "and"', () => {
  const cases = {
    es: ['compra leche, dos botellas de agua y pan', ['leche', 'agua', 'pan']],
    fr: ['ajoute du lait et deux baguettes', ['lait', 'baguettes']],
    de: ['Milch, 10 Eier und Brot', ['Milch', 'Eier', 'Brot']],
    pt: ['leite e pão', ['leite', 'pão']],
    it: ['latte e due pacchi di pasta', ['latte', 'pasta']],
    ru: ['молоко, хлеб и яйца', ['молоко', 'хлеб', 'яйца']],
    tr: ['süt ve ekmek', ['süt', 'ekmek']],
    vi: ['mua sữa và hai ký gạo', ['sữa', 'gạo']],
    th: ['ซื้อนมและไข่', ['นม', 'ไข่']],
    ja: ['牛乳2本と卵とパン', ['牛乳', '卵', 'パン']],
    ko: ['우유하고 계란 그리고 빵', ['우유', '계란', '빵']],
    hi: ['दूध और अंडे और चावल', ['दूध', 'अंडे', 'चावल']],
    bn: ['দুধ আর ডিম', ['দুধ', 'ডিম']],
    ar: ['حليب وخبز وبيض', ['حليب', 'خبز', 'بيض']],
    ur: ['دودھ اور انڈے', ['دودھ', 'انڈے']]
  };
  for (const [lang, [text, want]] of Object.entries(cases)) assert.deepStrictEqual(names(text, lang), want, lang);
});
test('duplicates in one sentence are merged; empty input is safe', () => {
  assert.deepStrictEqual(names('milk and milk', 'en'), ['milk']);
  assert.deepStrictEqual(P.parse('', 'en'), []);
  assert.deepStrictEqual(P.parse('   ，，  ', 'zh-CN'), []);
});
test('categories', () => {
  const c = n => P.guessCategory(n);
  assert.strictEqual(c('鸡蛋'), 'dairy'); assert.strictEqual(c('牛奶'), 'dairy'); assert.strictEqual(c('番茄酱'), 'condiment');
  assert.strictEqual(c('水果'), 'fruit'); assert.strictEqual(c('玉米'), 'veg'); assert.strictEqual(c('牛肉'), 'meat');
  assert.strictEqual(c('toilet paper'), 'household'); assert.strictEqual(c('eggplant'), 'veg'); assert.strictEqual(c('ayam'), 'meat');
  assert.strictEqual(c('beras'), 'staple'); assert.strictEqual(c('xyz'), 'other');
});
test('every language has every interface text', () => {
  assert.strictEqual(I.LANGS.length, 20);
  for (const [code] of I.LANGS) {
    assert.strictEqual(I.T[code].length, I.KEYS.length, code);
    I.T[code].forEach((s, i) => assert.ok(s && s.length, code + ' ' + I.KEYS[i]));
  }
  assert.strictEqual(I.pick('zh-HK'), 'zh-TW'); assert.strictEqual(I.pick('ms-MY'), 'ms'); assert.strictEqual(I.pick('xx'), 'en');
  assert.strictEqual(I.t('en', 'added', { x: 'milk' }), 'Added: milk');
});
test('a sentence in another language than the phone setting is still split', () => {
  assert.deepStrictEqual(names('tolong beli sebotol susu dan roti canai', 'zh-CN'), ['susu', 'roti canai']);
  assert.deepStrictEqual(names('compra leche y pan', 'en'), ['leche', 'pan']);
  assert.deepStrictEqual(names('fish and chips', 'ms'), ['fish', 'chips']);
  assert.deepStrictEqual(names('roti canai', 'zh-CN'), ['roti canai']); // nothing to split
});
