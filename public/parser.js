/*
 * parser.js — turn one spoken or typed sentence into shopping-list items.
 *   "帮我记一下两斤鸡蛋、一瓶酱油和葱"  -> [{name:"鸡蛋",qty:"两斤"},{name:"酱油",qty:"一瓶"},{name:"葱",qty:""}]
 *   "add milk, 2 loaves of bread and eggs" -> milk / bread (2 loaves) / eggs
 * Works in the browser (window.GroceryParser) and in Node (module.exports).
 * MIT licence (see LICENSE). No external code.
 */
(function (root) {
  'use strict';

  // ---- words said before/after the items that are not items ----------------
  var LEAD = {
    zh: ['帮我记一下', '帮我记下', '帮我加上', '帮我加', '帮我买', '帮我', '请帮我', '记一下', '记得买', '记得', '麻烦', '请', '要买', '还要买', '还要', '再买', '再加', '再来', '买点', '买些', '买一点', '加上', '添加', '加', '买', '要', '我们需要', '需要', '家里没有', '没有了', '没了'],
    en: ['please', 'can you', 'could you', 'add', 'buy', 'get', 'grab', 'pick up', 'we need', 'i need', 'we are out of', "we're out of", 'also', 'some', 'put'],
    ms: ['tolong', 'tambah', 'beli', 'kita perlu', 'saya perlu', 'perlu', 'nak beli', 'nak', 'juga', 'sikit'],
    id: ['tolong', 'tambahkan', 'tambah', 'beli', 'kita butuh', 'butuh', 'perlu', 'juga'],
    es: ['por favor', 'unos', 'unas', 'añade', 'agrega', 'compra', 'comprar', 'necesitamos', 'necesito', 'también', 'apunta'],
    fr: ["s'il te plaît", 'du', 'de la', 'des', 'ajoute', 'achète', 'acheter', 'il faut', 'il nous faut', 'on a besoin de', 'aussi', 'note'],
    de: ['bitte', 'füge', 'kauf', 'kaufe', 'kaufen', 'wir brauchen', 'ich brauche', 'noch', 'auch', 'schreib'],
    pt: ['por favor', 'adiciona', 'adicione', 'compra', 'comprar', 'precisamos de', 'preciso de', 'também', 'anota'],
    it: ['per favore', 'aggiungi', 'compra', 'comprare', 'ci serve', 'ci servono', 'mi serve', 'anche'],
    ru: ['пожалуйста', 'добавь', 'купи', 'купить', 'нужно', 'нужен', 'нужна', 'нужны', 'ещё', 'еще', 'запиши'],
    tr: ['lütfen', 'ekle', 'al', 'satın al', 'lazım', 'gerek', 'de', 'da'],
    vi: ['làm ơn', 'thêm', 'mua', 'cần mua', 'cần', 'nhớ mua', 'nữa'],
    th: ['ช่วย', 'เพิ่ม', 'ซื้อ', 'ต้องการ', 'ต้องซื้อ', 'ด้วย'],
    ja: ['お願い', '追加して', '追加', '買って', '買う', '買い物リストに'],
    ko: ['추가해 줘', '추가해줘', '추가', '사 와', '사와', '사야 해', '필요해'],
    hi: ['कृपया', 'जोड़ो', 'जोड़ें', 'खरीदो', 'लाना', 'चाहिए'],
    bn: ['দয়া করে', 'যোগ করো', 'কিনতে হবে', 'কেনো', 'লাগবে'],
    ar: ['من فضلك', 'أضف', 'اشتر', 'اشتري', 'نحتاج', 'نحتاج إلى'],
    ur: ['براہ کرم', 'شامل کرو', 'خریدو', 'لانا', 'چاہیے']
  };
  var TRAIL = {
    zh: ['到清单里', '到清单', '到购物清单', '进清单', '加到清单', '吧', '呀', '啊', '哦', '呢', '了', '谢谢'],
    en: ['to the list', 'to my list', 'to the shopping list', 'to my shopping list', 'please', 'thanks', 'thank you'],
    ms: ['dalam senarai', 'ke senarai', 'ya', 'terima kasih'],
    id: ['ke daftar', 'ya', 'terima kasih'],
    es: ['a la lista', 'por favor', 'gracias'],
    fr: ['à la liste', "s'il te plaît", 'merci'],
    de: ['zur liste', 'auf die liste', 'hinzu', 'bitte', 'danke'],
    pt: ['à lista', 'na lista', 'por favor', 'obrigado', 'obrigada'],
    it: ['alla lista', 'per favore', 'grazie'],
    ru: ['в список', 'пожалуйста', 'спасибо'],
    tr: ['listeye', 'lütfen', 'teşekkürler'],
    vi: ['vào danh sách', 'nhé', 'nha', 'cảm ơn'],
    th: ['ในรายการ', 'ด้วย', 'ครับ', 'ค่ะ', 'คะ', 'นะ'],
    ja: ['をリストに追加して', 'をリストに', 'を追加して', 'を買って', 'ください', 'を'],
    ko: ['목록에 추가해 줘', '목록에', '좀', '주세요', '요'],
    hi: ['सूची में', 'लिस्ट में', 'धन्यवाद'],
    bn: ['তালিকায়', 'ধন্যবাদ'],
    ar: ['إلى القائمة', 'شكرا'],
    ur: ['فہرست میں', 'شکریہ']
  };

  // ---- connectors between items ("and") -----------------------------------
  // Whole-word connectors (need spaces around them).
  var AND_WORDS = {
    en: ['and', 'plus', 'also', 'and also', 'as well as'],
    ms: ['dan', 'serta', 'dengan', 'lagi'],
    id: ['dan', 'serta', 'dengan'],
    es: ['y', 'e', 'más'],
    fr: ['et', 'plus'],
    de: ['und', 'sowie', 'plus'],
    pt: ['e', 'mais'],
    it: ['e', 'ed', 'più'],
    ru: ['и', 'а также', 'плюс'],
    tr: ['ve', 'ile'],
    vi: ['và', 'với', 'thêm'],
    hi: ['और', 'तथा'],
    bn: ['আর', 'এবং'],
    ar: ['و'],
    ur: ['اور']
  };
  // Connectors that need no spaces (CJK, Thai).
  var AND_GLUED = {
    zh: ['还有', '以及', '还要', '再加', '再来', '然后'],
    th: ['และ', 'กับ'],
    ko: ['그리고']
  };
  // Never split these words even though they contain a connector.
  var PROTECT = ['和牛', '和果子', '和风', '跟班', 'とうもろこし', 'ところてん'];

  // ---- quantities -----------------------------------------------------------
  var ZH_NUM = '零一二两三四五六七八九十百半几';
  var ZH_UNIT = '个斤公斤千克克两瓶盒包袋箱把根颗粒条块罐桶打升毫升听支棵头只片串排板份捆扎提件卷碗杯斗担对双张';
  var EN_NUM = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, twelve: 12, dozen: 12, half: 0.5, couple: 2 };
  var UNITS_LATIN = [
    // en
    'kg', 'kgs', 'kilo', 'kilos', 'g', 'grams', 'gram', 'lb', 'lbs', 'pound', 'pounds', 'l', 'litre', 'litres', 'liter', 'liters', 'ml',
    'bottle', 'bottles', 'pack', 'packs', 'packet', 'packets', 'box', 'boxes', 'bag', 'bags', 'can', 'cans', 'tin', 'tins', 'carton', 'cartons',
    'loaf', 'loaves', 'bunch', 'bunches', 'dozen', 'jar', 'jars', 'piece', 'pieces', 'tray', 'trays', 'head', 'heads', 'roll', 'rolls', 'cup', 'cups',
    // ms / id
    'botol', 'paket', 'bungkus', 'kotak', 'beg', 'kantong', 'tin', 'kaleng', 'ikat', 'biji', 'buah', 'keping', 'papan', 'liter', 'kilo', 'gram', 'pek', 'tandan', 'sikat',
    // es / pt / it / fr
    'botella', 'botellas', 'paquete', 'paquetes', 'caja', 'cajas', 'bolsa', 'bolsas', 'lata', 'latas', 'docena', 'kilos', 'barra', 'barras',
    'garrafa', 'garrafas', 'pacote', 'pacotes', 'caixa', 'caixas', 'saco', 'dúzia',
    'bottiglia', 'bottiglie', 'pacco', 'pacchi', 'scatola', 'scatole', 'confezione', 'confezioni',
    'bouteille', 'bouteilles', 'paquet', 'paquets', 'boîte', 'boîtes', 'sac', 'sachet', 'douzaine', 'pot', 'pots', 'brique', 'briques',
    // de
    'flasche', 'flaschen', 'packung', 'packungen', 'packerl', 'dose', 'dosen', 'beutel', 'tüte', 'tüten', 'stück', 'bund', 'glas', 'gläser', 'kiste',
    // ru / tr / vi
    'бутылка', 'бутылки', 'бутылок', 'пачка', 'пачки', 'пачек', 'кг', 'г', 'л', 'банка', 'банки', 'штука', 'штуки', 'штук', 'десяток',
    'şişe', 'paket', 'kutu', 'kilo', 'tane', 'adet', 'düzine',
    'chai', 'gói', 'hộp', 'túi', 'lon', 'ký', 'cân', 'quả', 'trái', 'bó', 'vỉ'
  ];
  var WORD_NUM = {
    ms: { satu: 1, dua: 2, tiga: 3, empat: 4, lima: 5, enam: 6, tujuh: 7, lapan: 8, sembilan: 9, sepuluh: 10, se: 1, setengah: 0.5 },
    id: { satu: 1, dua: 2, tiga: 3, empat: 4, lima: 5, enam: 6, tujuh: 7, delapan: 8, sembilan: 9, sepuluh: 10, setengah: 0.5 },
    es: { un: 1, una: 1, uno: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, media: 0.5, medio: 0.5 },
    pt: { um: 1, uma: 1, dois: 2, duas: 2, três: 3, quatro: 4, cinco: 5, seis: 6, sete: 7, oito: 8, nove: 9, dez: 10, meia: 0.5, meio: 0.5 },
    it: { un: 1, uno: 1, una: 1, due: 2, tre: 3, quattro: 4, cinque: 5, sei: 6, sette: 7, otto: 8, nove: 9, dieci: 10, mezzo: 0.5 },
    fr: { un: 1, une: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8, neuf: 9, dix: 10, demi: 0.5 },
    de: { ein: 1, eine: 1, einen: 1, zwei: 2, drei: 3, vier: 4, fünf: 5, sechs: 6, sieben: 7, acht: 8, neun: 9, zehn: 10, halb: 0.5, halbe: 0.5 },
    ru: { один: 1, одна: 1, одну: 1, два: 2, две: 2, три: 3, четыре: 4, пять: 5, шесть: 6, десять: 10 },
    tr: { bir: 1, iki: 2, üç: 3, dört: 4, beş: 5, altı: 6, yedi: 7, sekiz: 8, dokuz: 9, on: 10, yarım: 0.5 },
    vi: { một: 1, hai: 2, ba: 3, bốn: 4, năm: 5, sáu: 6, bảy: 7, tám: 8, chín: 9, mười: 10, nửa: 0.5 }
  };
  var LINK_WORDS = ['of', 'de', 'di', 'du', 'des', "d'", 'da', 'do', 'von'];

  function escapeRe(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  function baseLang(lang) {
    if (!lang) return 'en';
    lang = String(lang).toLowerCase();
    if (lang.indexOf('zh') === 0) return 'zh';
    return lang.split('-')[0];
  }
  function uniq(a) { var o = [], s = {}; a.forEach(function (x) { if (!s[x]) { s[x] = 1; o.push(x); } }); return o; }
  function langsFor(lang) {
    // Always understand English and Chinese too (e.g. Singapore/Malaysia mixed speech).
    return uniq([baseLang(lang), 'en', 'zh']);
  }
  function byLengthDesc(a, b) { return b.length - a.length; }

  function stripEdges(s, langs) {
    var changed = true, guard = 0;
    while (changed && guard++ < 8) {
      changed = false;
      s = s.replace(/^[\s,.;:!?，。；：！？、]+|[\s,.;:!?，。；：！？、]+$/g, '');
      langs.forEach(function (l) {
        (LEAD[l] || []).slice().sort(byLengthDesc).forEach(function (w) {
          var lw = s.toLowerCase();
          if (lw.indexOf(w) === 0) {
            var rest = s.slice(w.length);
            var cjk = /[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af\u0e00-\u0e7f]/.test(w);
            if (rest.length && (cjk || /^[\s,，]/.test(rest))) { s = rest; changed = true; }
          }
        });
        (TRAIL[l] || []).slice().sort(byLengthDesc).forEach(function (w) {
          var lw = s.toLowerCase();
          if (lw.length > w.length && lw.slice(-w.length) === w) {
            var before = s.slice(0, s.length - w.length);
            var cjk = /[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af\u0e00-\u0e7f]/.test(w);
            if (cjk || /[\s,，]$/.test(before)) { s = before; changed = true; }
          }
        });
      });
    }
    return s.trim();
  }

  function splitItems(text, lang) {
    var langs = langsFor(lang);
    var s = ' ' + text + ' ';
    var SEP = '\u0001';
    // protect words
    var prot = [];
    PROTECT.forEach(function (p, i) {
      if (s.indexOf(p) >= 0) { s = s.split(p).join('\u0002' + i + '\u0003'); prot.push(i); }
    });
    // punctuation separators
    s = s.replace(/[,，、;；\n\/|·•]+|\s+[-–—]\s+|。|！|？|!|\?|\.\s/g, SEP);
    // spaced connectors
    langs.forEach(function (l) {
      (AND_WORDS[l] || []).slice().sort(byLengthDesc).forEach(function (w) {
        var re = new RegExp('(^|\\s)' + escapeRe(w) + '(?=\\s)', 'gi');
        s = s.replace(re, SEP);
      });
      (AND_GLUED[l] || []).forEach(function (w) { s = s.split(w).join(SEP); });
    });
    // Arabic "و" glued to the next word: "حليب وخبز"
    if (langs.indexOf('ar') >= 0) s = s.replace(/\s\u0648(?=[\u0621-\u064a]{2,})/g, SEP);
    // 和 / 跟 written between spaces (mixed Chinese-English: "milk 和 bread")
    s = s.replace(/\s[和跟及与]\s/g, SEP);
    // a space between two CJK characters separates items ("葱 姜 蒜")
    s = s.replace(/([\u3400-\u9fff\u3040-\u30ff])\s+(?=[\u3400-\u9fff\u3040-\u30ff])/g, '$1' + SEP);
    // Chinese 和 / 跟 / 及 between two CJK characters
    s = s.replace(/([\u3400-\u9fff])[和跟及与](?=[\u3400-\u9fff\d一二两三四五六七八九十半])/g, '$1' + SEP);
    // Japanese と / や when a neighbour is not hiragana
    if (langs.indexOf('ja') >= 0) {
      s = s.replace(/([^\s\u3040-\u309f\u0001])[とや](?=\S)/g, '$1' + SEP)
           .replace(/([\u3040-\u309f])[とや](?=[^\s\u3040-\u309f\u0001])/g, '$1' + SEP);
    }
    // Korean particles 하고 / 이랑 / 랑 / 와 / 과 followed by a space
    if (langs.indexOf('ko') >= 0) s = s.replace(/(하고|이랑|랑|와|과)\s+/g, SEP);
    // restore protected words
    prot.forEach(function (i) { s = s.split('\u0002' + i + '\u0003').join(PROTECT[i]); });
    return s.split(SEP).map(function (x) { return stripEdges(x, langs); }).filter(function (x) { return x.length > 0; });
  }

  function parseQty(part, lang) {
    var s = part.trim(), m;
    // Chinese: 两斤鸡蛋 / 3盒牛奶 / 一瓶的酱油 / 鸡蛋两盒 / 鸡蛋x2
    var zhQty = '(?:[\\d.]+|[' + ZH_NUM + ']+)\\s*[' + ZH_UNIT + ']?';
    m = s.match(new RegExp('^(' + zhQty + ')(?:的)?\\s*([\\u3400-\\u9fff].*)$'));
    if (m && m[2] && /[\d一二两三四五六七八九十半几]/.test(m[1]) && !/^(一下|一点|一些)/.test(m[1] + m[2])) {
      // only treat as qty if a unit was used or the number is not part of a word like 三文鱼
      var hasUnit = new RegExp('[' + ZH_UNIT + ']$').test(m[1]);
      var isDigit = /^[\d.]+$/.test(m[1].trim());
      if (hasUnit || isDigit) return { name: m[2].trim(), qty: m[1].trim() };
    }
    m = s.match(new RegExp('^([\\u3400-\\u9fff].*?)\\s*(' + zhQty + ')$'));
    if (m && /[\d一二两三四五六七八九十半]/.test(m[2]) && new RegExp('[' + ZH_UNIT + ']$|^[\\d.]+$').test(m[2].trim())) {
      return { name: m[1].trim(), qty: m[2].trim() };
    }
    // "x2", "×3", "*2" at either end
    m = s.match(/^(.*?)\s*[x×*]\s*(\d+(?:[.,]\d+)?)$/i);
    if (m && m[1]) return { name: m[1].trim(), qty: '×' + m[2] };
    m = s.match(/^(\d+(?:[.,]\d+)?)\s*[x×*]\s+(.+)$/i);
    if (m) return { name: m[2].trim(), qty: '×' + m[1] };

    // Latin/Cyrillic: [number or number-word] [unit]? [of]? name
    var words = s.split(/\s+/);
    if (words.length >= 2) {
      var w0 = words[0].toLowerCase(), numWords = Object.assign({}, EN_NUM, WORD_NUM[baseLang(lang)] || {});
      var isNum = /^\d+(?:[.,]\d+)?(?:kg|g|l|ml|lb)?$/i.test(w0) || numWords.hasOwnProperty(w0);
      if (w0 === 'a' && words[1] && /^(dozen|couple|bit)$/i.test(words[1])) isNum = true;
      if (isNum) {
        var i = 1;
        if (/^(dozen|couple)$/i.test(words[1] || '') && i < words.length - 1) i = 2;
        if (words[i] && UNITS_LATIN.indexOf(words[i].toLowerCase()) >= 0 && i < words.length - 1) i++;
        if (words[i] && LINK_WORDS.indexOf(words[i].toLowerCase()) >= 0 && i < words.length - 1) i++;
        var name = words.slice(i).join(' ');
        // "an apple" -> name "apple", qty "" (a/an alone is not worth showing)
        var qEnd = i;
        if (LINK_WORDS.indexOf((words[qEnd - 1] || '').toLowerCase()) >= 0) qEnd--;
        var qty = words.slice(0, qEnd).join(' ');
        if (qEnd === 1 && /^(a|an|un|une|una|uno|ein|eine|einen|um|uma)$/i.test(w0)) qty = '';
        if (name) return { name: name, qty: qty };
      }
      // Malay/Indonesian "sebotol susu", "sekilo ayam"
      m = s.match(/^se(botol|kilo|paket|bungkus|kotak|tin|ikat|biji|papan|tandan|sikat|pek|dozen|liter)\s+(.+)$/i);
      if (m) return { name: m[2], qty: 'se' + m[1] };
      // trailing number: "milk 2", "Eier 10"
      m = s.match(/^(.+?)\s+(\d+(?:[.,]\d+)?\s*(?:kg|g|l|ml|lb|pcs)?)$/i);
      if (m) return { name: m[1], qty: m[2] };
    }
    // CJK number with Japanese/Korean counters: 牛乳2本, 우유 2개
    m = s.match(/^(.+?)\s*(\d+\s*(?:本|個|パック|袋|箱|枚|개|병|봉지|팩|상자|kg|g))$/);
    if (m) return { name: m[1].trim(), qty: m[2].trim() };
    return { name: s, qty: '' };
  }

  // Families mix languages (Malaysia, Singapore...). If the phone is set to one language
  // but the sentence is clearly in another, use the language whose own words appear most.
  function detectLang(text, lang) {
    var low = ' ' + String(text).toLowerCase() + ' ', best = null, bestScore = 0;
    Object.keys(AND_WORDS).forEach(function (l) {
      var score = 0;
      AND_WORDS[l].forEach(function (w) { if (low.indexOf(' ' + w + ' ') >= 0) score += 1; });
      (LEAD[l] || []).forEach(function (w) { if (low.indexOf(' ' + w + ' ') === 0) score += 2; });
      if (score > bestScore) { bestScore = score; best = l; }
    });
    return bestScore >= 2 ? best : lang;
  }

  function parse(text, lang) {
    if (!text) return [];
    var parts = splitItems(String(text), lang);
    if (parts.length === 1 && /\s/.test(parts[0])) {
      var other = detectLang(text, lang);
      if (other !== lang && baseLang(other) !== baseLang(lang)) { lang = other; parts = splitItems(String(text), lang); }
    }
    var out = [], seen = {};
    parts.forEach(function (p) {
      var r = parseQty(p, lang);
      r.name = stripEdges(r.name, langsFor(lang)).replace(/\s{2,}/g, ' ');
      if (!r.name || r.name.length > 120) return;
      var key = r.name.toLowerCase();
      if (seen[key]) return;
      seen[key] = 1;
      out.push(r);
    });
    return out;
  }

  // ---- categories (keyword based; users can change any item by hand) -------
  var CATS = ['veg', 'fruit', 'meat', 'dairy', 'staple', 'drink', 'snack', 'condiment', 'household', 'other'];
  var CAT_WORDS = {
    veg: ['菜', '葱', '姜', '蒜', '萝卜', '土豆', '马铃薯', '番茄', '西红柿', '黄瓜', '茄子', '辣椒', '青椒', '豆芽', '菠菜', '白菜', '生菜', '芹菜', '韭菜', '洋葱', '南瓜', '冬瓜', '丝瓜', '苦瓜', '玉米', '蘑菇', '香菇', '木耳', '豆腐', '藕', '山药', '芋头', '红薯', '西兰花', '花菜', '包菜',
      'vegetable', 'veggie', 'onion', 'garlic', 'ginger', 'potato', 'tomato', 'cucumber', 'carrot', 'cabbage', 'lettuce', 'spinach', 'broccoli', 'pepper', 'chilli', 'chili', 'mushroom', 'tofu', 'corn', 'bean sprout', 'celery', 'eggplant', 'pumpkin',
      'sayur', 'bawang', 'halia', 'kentang', 'tomato', 'timun', 'lobak', 'kubis', 'bayam', 'cili', 'cendawan', 'tauhu', 'jagung', 'taugeh', 'terung', 'labu', 'kangkung', 'sawi', 'jahe', 'wortel', 'tahu', 'jamur',
      'cebolla', 'ajo', 'patata', 'tomate', 'zanahoria', 'lechuga', 'oignon', 'ail', 'pomme de terre', 'carotte', 'salade', 'zwiebel', 'knoblauch', 'kartoffel', 'karotte', 'möhre', 'gurke', 'salat', 'cebola', 'alho', 'batata', 'cenoura', 'cipolla', 'aglio', 'patate', 'carota',
      'лук', 'чеснок', 'картофель', 'картошка', 'помидор', 'морковь', 'огурц', 'капуст', 'soğan', 'sarımsak', 'patates', 'domates', 'havuç', 'hành', 'tỏi', 'khoai', 'cà chua', 'cà rốt', 'rau', 'ผัก', 'หอม', 'กระเทียม', '玉ねぎ', 'にんじん', 'じゃがいも', 'トマト', 'キャベツ', '野菜', '양파', '마늘', '감자', '당근', '배추', '두부', 'प्याज', 'लहसुन', 'आलू', 'टमाटर', 'سبزی', 'بصل', 'ثوم', 'بطاطس', 'طماطم'],
    fruit: ['苹果', '香蕉', '橙', '橘', '柚', '梨', '桃', '葡萄', '西瓜', '哈密瓜', '芒果', '榴莲', '草莓', '蓝莓', '樱桃', '猕猴桃', '奇异果', '火龙果', '菠萝', '凤梨', '柠檬', '荔枝', '龙眼', '木瓜', '水果', '枣', '柿',
      'fruit', 'apple', 'banana', 'orange', 'pear', 'grape', 'mango', 'durian', 'strawberr', 'blueberr', 'lemon', 'lime', 'watermelon', 'melon', 'papaya', 'pineapple', 'kiwi', 'cherr', 'peach',
      'buah', 'epal', 'apel', 'pisang', 'oren', 'jeruk', 'anggur', 'mangga', 'betik', 'nanas', 'tembikai', 'semangka', 'limau', 'jambu', 'manzana', 'plátano', 'naranja', 'pomme', 'banane', 'apfel', 'banane', 'orange', 'maçã', 'mela', 'яблок', 'банан', 'elma', 'muz', 'táo', 'chuối', 'ผลไม้', 'กล้วย', 'りんご', 'バナナ', 'みかん', '사과', '바나나', 'सेब', 'केला', 'تفاح', 'موز'],
    meat: ['肉', '鸡', '鸭', '鱼', '虾', '蟹', '排骨', '牛', '羊', '猪', '火腿', '香肠', '腊肠', '培根', '海鲜', '鱿鱼', '贝', '蛤', '三文鱼',
      'meat', 'chicken', 'beef', 'pork', 'lamb', 'mutton', 'fish', 'prawn', 'shrimp', 'crab', 'salmon', 'sausage', 'ham', 'bacon', 'mince', 'squid', 'seafood',
      'daging', 'ayam', 'ikan', 'udang', 'ketam', 'kepiting', 'sotong', 'cumi', 'kambing', 'lembu', 'sapi', 'carne', 'pollo', 'pescado', 'viande', 'poulet', 'poisson', 'fleisch', 'hähnchen', 'huhn', 'fisch', 'wurst', 'frango', 'peixe', 'pesce', 'мясо', 'куриц', 'рыб', 'tavuk', 'balık', 'thịt', 'gà', 'cá', 'tôm', 'เนื้อ', 'ไก่', 'หมู', 'ปลา', 'กุ้ง', '肉', '魚', '고기', '닭', '생선', '새우', 'मांस', 'चिकन', 'मछली', 'لحم', 'دجاج', 'سمك', 'گوشت', 'مرغی', 'مچھلی'],
    dairy: ['奶', '蛋', '酸奶', '奶酪', '芝士', '黄油',
      'milk', 'egg', 'cheese', 'butter', 'yogurt', 'yoghurt', 'cream',
      'susu', 'telur', 'keju', 'mentega', 'leche', 'huevo', 'queso', 'lait', 'œuf', 'oeuf', 'fromage', 'beurre', 'milch', 'eier', 'käse', 'joghurt', 'leite', 'ovo', 'queijo', 'latte', 'uova', 'formaggio', 'молок', 'яйц', 'сыр', 'süt', 'yumurta', 'peynir', 'sữa', 'trứng', 'นม', 'ไข่', '牛乳', '卵', 'チーズ', '우유', '계란', '달걀', '치즈', 'दूध', 'अंडे', 'अंडा', 'حليب', 'بيض', 'جبن', 'دودھ', 'انڈے', 'দুধ', 'ডিম'],
    staple: ['米', '面', '粉', '馒头', '包子', '饺子', '面包', '燕麦', '麦片', '粥', '年糕', '粉丝', '挂面', '方便面',
      'rice', 'noodle', 'pasta', 'bread', 'flour', 'oat', 'cereal', 'spaghetti', 'tortilla', 'bun',
      'beras', 'nasi', 'mee', 'mi ', 'bihun', 'roti', 'tepung', 'oat', 'arroz', 'pan', 'harina', 'riz', 'pain', 'baguette', 'farine', 'pâtes', 'reis', 'brot', 'mehl', 'nudeln', 'arroz', 'pão', 'riso', 'pane', 'рис', 'хлеб', 'мук', 'макарон', 'pirinç', 'ekmek', 'gạo', 'bánh mì', 'mì', 'ข้าว', 'ขนมปัง', 'ご飯', 'パン', 'うどん', '쌀', '빵', '라면', 'चावल', 'आटा', 'रोटी', 'أرز', 'خبز', 'دقيق', 'چاول', 'آٹا', 'চাল', 'রুটি'],
    drink: ['水', '茶', '咖啡', '可乐', '果汁', '啤酒', '酒', '饮料', '豆浆', '汽水',
      'water', 'tea', 'coffee', 'juice', 'coke', 'soda', 'beer', 'wine', 'drink',
      'air ', 'air mineral', 'teh', 'kopi', 'jus', 'minuman', 'agua', 'café', 'zumo', 'jugo', 'cerveza', 'vino', 'eau', 'thé', 'jus', 'bière', 'vin', 'wasser', 'tee', 'kaffee', 'saft', 'bier', 'água', 'suco', 'acqua', 'caffè', 'вода', 'чай', 'кофе', 'сок', 'пиво', 'çay', 'kahve', 'nước', 'trà', 'cà phê', 'น้ำ', 'ชา', 'กาแฟ', 'お茶', 'コーヒー', 'ジュース', '물', '차', '커피', '주스', 'पानी', 'चाय', 'कॉफी', 'ماء', 'شاي', 'قهوة', 'عصير', 'پانی', 'چائے'],
    snack: ['零食', '饼干', '薯片', '糖', '巧克力', '蛋糕', '坚果', '瓜子', '花生', '冰淇淋', '雪糕',
      'snack', 'biscuit', 'cookie', 'chips', 'crisps', 'chocolate', 'candy', 'sweets', 'cake', 'nuts', 'ice cream',
      'biskut', 'kerepek', 'coklat', 'gula-gula', 'kek', 'kacang', 'aiskrim', 'galletas', 'chocolate', 'gâteau', 'biscuits', 'kekse', 'schokolade', 'biscoito', 'biscotti', 'печенье', 'шоколад', 'bisküvi', 'çikolata', 'bánh', 'kẹo', 'ขนม', 'お菓子', 'チョコ', '과자', '초콜릿', 'बिस्कुट', 'चॉकलेट', 'بسكويت', 'شوكولاتة'],
    condiment: ['盐', '糖', '油', '酱', '醋', '料酒', '味精', '鸡精', '胡椒', '花椒', '八角', '调料', '蚝油', '辣酱', '番茄酱', '咖喱',
      'salt', 'sugar', 'oil', 'sauce', 'vinegar', 'soy', 'ketchup', 'mayo', 'spice', 'curry', 'honey',
      'garam', 'gula', 'minyak', 'kicap', 'kecap', 'sos', 'saus', 'cuka', 'rempah', 'kari', 'madu', 'sal', 'azúcar', 'aceite', 'sel', 'sucre', 'huile', 'salz', 'zucker', 'öl', 'açúcar', 'azeite', 'sale', 'zucchero', 'olio', 'соль', 'сахар', 'масло', 'tuz', 'şeker', 'yağ', 'muối', 'đường', 'dầu', 'nước mắm', 'เกลือ', 'น้ำตาล', 'น้ำมัน', '塩', '砂糖', '醤油', '소금', '설탕', '간장', 'नमक', 'चीनी', 'तेल', 'ملح', 'سكر', 'زيت', 'نمک', 'تیل'],
    household: ['纸', '牙膏', '牙刷', '洗发', '沐浴', '洗衣', '洗洁精', '垃圾袋', '电池', '灯泡', '肥皂', '香皂', '尿布', '纸尿裤', '洗手液', '消毒', '湿巾', '卫生巾',
      'tissue', 'toilet paper', 'toothpaste', 'toothbrush', 'shampoo', 'soap', 'detergent', 'bin bag', 'trash bag', 'battery', 'batteries', 'bulb', 'diaper', 'nappy', 'napkin', 'kitchen roll', 'sponge',
      'tisu', 'ubat gigi', 'pasta gigi', 'berus gigi', 'syampu', 'sabun', 'pencuci', 'beg sampah', 'bateri', 'baterai', 'lampin', 'popok', 'papel', 'jabón', 'champú', 'papier', 'savon', 'dentifrice', 'lessive', 'toilettenpapier', 'seife', 'zahnpasta', 'waschmittel', 'sabão', 'sapone', 'бумаг', 'мыло', 'зубн', 'шампун', 'kağıt', 'sabun', 'şampuan', 'giấy', 'xà phòng', 'kem đánh răng', 'กระดาษ', 'สบู่', 'ยาสีฟัน', 'ティッシュ', '石鹸', '歯磨き', '휴지', '비누', '치약', 'साबुन', 'टूथपेस्ट', 'صابون', 'مناديل', 'معجون']
  };
  // checked in this order so that "番茄酱" is a condiment, "牛奶" dairy, "鸡蛋" dairy/eggs
  var CAT_ORDER = ['household', 'condiment', 'dairy', 'snack', 'fruit', 'drink', 'meat', 'staple', 'veg'];
  var CAT_OVERRIDE = [
    [/番茄酱|辣椒酱|ketchup|chilli sauce|sos cili/i, 'condiment'],
    [/鸡蛋|鸭蛋|鹌鹑蛋|蛋$/, 'dairy'],
    [/牛奶|羊奶|奶粉|酸奶/, 'dairy'],
    [/油菜|玉米|eggplant|aubergine|茄子|terung/i, 'veg'],
    [/豆腐|tofu|tauhu|tahu|두부/i, 'veg'],
    [/花生油|橄榄油|olive oil/i, 'condiment'],
    [/糖果|gula-gula|candy|sweets/i, 'snack'],
    [/面包|bread|roti|pan$|pain$|brot/i, 'staple'],
    [/蛋糕|cake|kek/i, 'snack'],
    [/啤酒|红酒|白酒|beer|wine/i, 'drink'],
    [/牛肉|猪肉|羊肉|鸡肉|鸡翅|鸡腿|牛排|beef|pork|chicken/i, 'meat']
  ];

  function guessCategory(name) {
    if (!name) return 'other';
    var n = ' ' + String(name).toLowerCase() + ' ';
    for (var i = 0; i < CAT_OVERRIDE.length; i++) if (CAT_OVERRIDE[i][0].test(name)) return CAT_OVERRIDE[i][1];
    for (var c = 0; c < CAT_ORDER.length; c++) {
      var list = CAT_WORDS[CAT_ORDER[c]];
      for (var j = 0; j < list.length; j++) {
        var w = list[j].toLowerCase();
        if (/^[a-z ]+$/.test(w.trim())) {
          // Latin words: match at word start (so "pear" is not found in "spear")
          var re = new RegExp('[\\s\\-]' + escapeRe(w.trim()));
          if (re.test(n)) return CAT_ORDER[c];
        } else if (n.indexOf(w) >= 0) return CAT_ORDER[c];
      }
    }
    return 'other';
  }

  var api = { parse: parse, detectLang: detectLang, splitItems: splitItems, parseQty: parseQty, guessCategory: guessCategory, CATS: CATS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.GroceryParser = api;
})(typeof self !== 'undefined' ? self : this);
