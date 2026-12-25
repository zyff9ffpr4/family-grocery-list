/*
 * i18n.js — interface text in 20 widely spoken languages, one build.
 * Translations were written for this project; native speakers are welcome to correct them.
 * Each language is one array in the same order as KEYS (checked by test/i18n.test.js).
 */
(function (root) {
  'use strict';
  var KEYS = ['appName', 'placeholder', 'add', 'speak', 'listening', 'added', 'noVoice', 'voiceError', 'toBuy', 'bought',
    'clearBought', 'empty', 'undo', 'removed', 'edit', 'save', 'cancel', 'del', 'name', 'qty',
    'category', 'settings', 'language', 'bigText', 'myName', 'readAloud', 'allDone', 'invite', 'inviteText', 'join',
    'joinCode', 'createFamily', 'leave', 'synced', 'offline', 'localOnly', 'frequent', 'addedBy', 'copied', 'cat_veg',
    'cat_fruit', 'cat_meat', 'cat_dairy', 'cat_staple', 'cat_drink', 'cat_snack', 'cat_condiment', 'cat_household', 'cat_other', 'familyHint',
    'joinBtn', 'leaveConfirm', 'remaining'];

  var LANGS = [
    // code, native name, speech recognition code, right-to-left
    ['zh-CN', '简体中文', 'zh-CN', false],
    ['zh-TW', '繁體中文', 'zh-TW', false],
    ['en', 'English', 'en-US', false],
    ['es', 'Español', 'es-ES', false],
    ['hi', 'हिन्दी', 'hi-IN', false],
    ['ar', 'العربية', 'ar-SA', true],
    ['fr', 'Français', 'fr-FR', false],
    ['bn', 'বাংলা', 'bn-BD', false],
    ['pt', 'Português', 'pt-BR', false],
    ['ru', 'Русский', 'ru-RU', false],
    ['ur', 'اردو', 'ur-PK', true],
    ['id', 'Bahasa Indonesia', 'id-ID', false],
    ['de', 'Deutsch', 'de-DE', false],
    ['ja', '日本語', 'ja-JP', false],
    ['ms', 'Bahasa Melayu', 'ms-MY', false],
    ['ko', '한국어', 'ko-KR', false],
    ['vi', 'Tiếng Việt', 'vi-VN', false],
    ['tr', 'Türkçe', 'tr-TR', false],
    ['it', 'Italiano', 'it-IT', false],
    ['th', 'ไทย', 'th-TH', false]
  ];

  var T = {
    'zh-CN': ['全家买菜清单', '想买什么？例如：两斤鸡蛋、一瓶酱油和葱', '加上', '按住说话', '正在听…', '已加上：{x}', '这个浏览器不能直接听写。请点输入框，再按手机键盘上的话筒键说话。', '没听清，请再说一次，或者打字。', '要买的', '已买的',
      '清掉已买的', '清单是空的。说一句话或打几个字，就能加上。', '撤销', '已删掉：{x}', '修改', '保存', '取消', '删除', '名称', '数量',
      '类别', '设置', '语言', '大字模式', '我的称呼（家人看得到）', '读给我听', '都买齐了！', '邀请家人', '点开这个链接，就能和我一起用家里的买菜清单：', '加入家里的清单',
      '邀请码', '开一个全家共用的清单', '退出共用清单', '已同步', '没联网，联网后会自动同步', '只存在这部手机上', '常买的', '{n} 加的', '已复制', '蔬菜',
      '水果', '肉蛋水产', '奶和蛋', '米面主食', '饮料', '零食', '油盐调料', '日用品', '其他', '全家用同一个邀请码，谁加了东西，大家的手机上马上都能看到。',
      '加入', '退出后，这部手机只留下本机的清单。确定吗？', '还要买 {n} 样'],
    'zh-TW': ['全家買菜清單', '想買什麼？例如：兩斤雞蛋、一瓶醬油和蔥', '加上', '按住說話', '正在聽…', '已加上：{x}', '這個瀏覽器不能直接聽寫。請點輸入框，再按手機鍵盤上的麥克風鍵說話。', '沒聽清楚，請再說一次，或者打字。', '要買的', '已買的',
      '清掉已買的', '清單是空的。說一句話或打幾個字，就能加上。', '復原', '已刪掉：{x}', '修改', '儲存', '取消', '刪除', '名稱', '數量',
      '類別', '設定', '語言', '大字模式', '我的稱呼（家人看得到）', '唸給我聽', '都買齊了！', '邀請家人', '點開這個連結，就能和我一起用家裡的買菜清單：', '加入家裡的清單',
      '邀請碼', '開一個全家共用的清單', '退出共用清單', '已同步', '沒有網路，連上後會自動同步', '只存在這支手機上', '常買的', '{n} 加的', '已複製', '蔬菜',
      '水果', '肉類海鮮', '奶和蛋', '米麵主食', '飲料', '零食', '油鹽調味', '日用品', '其他', '全家用同一個邀請碼，誰加了東西，大家的手機上馬上都看得到。',
      '加入', '退出後，這支手機只留下本機的清單。確定嗎？', '還要買 {n} 樣'],
    'en': ['Family Grocery List', 'What do we need? e.g. milk, 2 loaves of bread and eggs', 'Add', 'Hold to talk', 'Listening…', 'Added: {x}', 'This browser can’t take voice directly. Tap the box and use the microphone key on your keyboard.', 'Didn’t catch that. Please try again or type it.', 'To buy', 'Bought',
      'Clear bought', 'The list is empty. Say or type something to add it.', 'Undo', 'Removed: {x}', 'Edit', 'Save', 'Cancel', 'Delete', 'Name', 'Amount',
      'Category', 'Settings', 'Language', 'Large text', 'My name (family can see it)', 'Read it to me', 'All done!', 'Invite family', 'Open this link to share our family grocery list:', 'Join a family list',
      'Invite code', 'Start a shared family list', 'Leave shared list', 'Synced', 'Offline – will sync when back online', 'On this phone only', 'Often bought', 'added by {n}', 'Copied', 'Vegetables',
      'Fruit', 'Meat & seafood', 'Milk & eggs', 'Rice, bread & noodles', 'Drinks', 'Snacks', 'Oil, salt & sauces', 'Household', 'Other', 'Everyone uses the same invite code. Anything one person adds shows up on every phone right away.',
      'Join', 'After leaving, this phone keeps only its own list. Are you sure?', '{n} left to buy'],
    'es': ['Lista de compras familiar', '¿Qué hace falta? Ej.: leche, dos barras de pan y huevos', 'Añadir', 'Mantén pulsado para hablar', 'Escuchando…', 'Añadido: {x}', 'Este navegador no admite voz directa. Toca la casilla y usa el micrófono del teclado.', 'No te he entendido. Inténtalo de nuevo o escríbelo.', 'Por comprar', 'Comprado',
      'Quitar lo comprado', 'La lista está vacía. Di o escribe algo para añadirlo.', 'Deshacer', 'Eliminado: {x}', 'Editar', 'Guardar', 'Cancelar', 'Eliminar', 'Nombre', 'Cantidad',
      'Categoría', 'Ajustes', 'Idioma', 'Letra grande', 'Mi nombre (lo ve la familia)', 'Léemelo', '¡Todo comprado!', 'Invitar a la familia', 'Abre este enlace para compartir nuestra lista de la compra:', 'Unirse a una lista familiar',
      'Código de invitación', 'Crear una lista familiar compartida', 'Salir de la lista compartida', 'Sincronizado', 'Sin conexión: se sincronizará al volver', 'Solo en este teléfono', 'Lo de siempre', 'lo añadió {n}', 'Copiado', 'Verduras',
      'Fruta', 'Carne y pescado', 'Leche y huevos', 'Arroz, pan y pasta', 'Bebidas', 'Aperitivos', 'Aceite, sal y salsas', 'Hogar', 'Otros', 'Todos usan el mismo código. Lo que alguien añade aparece al momento en todos los teléfonos.',
      'Unirse', 'Al salir, este teléfono solo guardará su propia lista. ¿Seguro?', 'Faltan {n}'],
    'hi': ['परिवार की किराना सूची', 'क्या चाहिए? जैसे: दूध, दो ब्रेड और अंडे', 'जोड़ें', 'बोलने के लिए दबाए रखें', 'सुन रहा है…', 'जोड़ा गया: {x}', 'यह ब्राउज़र सीधे आवाज़ नहीं लेता। बॉक्स पर टैप करें और कीबोर्ड का माइक बटन दबाएँ।', 'समझ नहीं आया। फिर से बोलें या लिखें।', 'खरीदना है', 'खरीद लिया',
      'खरीदे हुए हटाएँ', 'सूची खाली है। कुछ बोलें या लिखें।', 'वापस लें', 'हटाया गया: {x}', 'बदलें', 'सहेजें', 'रद्द करें', 'मिटाएँ', 'नाम', 'मात्रा',
      'श्रेणी', 'सेटिंग्स', 'भाषा', 'बड़े अक्षर', 'मेरा नाम (परिवार देख सकता है)', 'पढ़कर सुनाएँ', 'सब खरीद लिया!', 'परिवार को बुलाएँ', 'हमारी किराना सूची साझा करने के लिए यह लिंक खोलें:', 'परिवार की सूची से जुड़ें',
      'आमंत्रण कोड', 'साझा पारिवारिक सूची बनाएँ', 'साझा सूची छोड़ें', 'सिंक हो गया', 'ऑफ़लाइन – नेट आने पर सिंक होगा', 'केवल इस फ़ोन पर', 'अक्सर खरीदा', '{n} ने जोड़ा', 'कॉपी हो गया', 'सब्ज़ियाँ',
      'फल', 'मांस और मछली', 'दूध और अंडे', 'चावल, आटा, ब्रेड', 'पेय', 'नाश्ता', 'तेल, नमक, मसाले', 'घरेलू सामान', 'अन्य', 'सब एक ही कोड इस्तेमाल करें। कोई कुछ जोड़े तो सबके फ़ोन पर तुरंत दिखेगा।',
      'जुड़ें', 'छोड़ने के बाद इस फ़ोन पर केवल अपनी सूची रहेगी। पक्का?', '{n} चीज़ें बाकी'],
    'ar': ['قائمة مشتريات العائلة', 'ماذا نحتاج؟ مثلاً: حليب وخبز وبيض', 'أضف', 'اضغط مطولاً للتحدث', 'أستمع…', 'تمت الإضافة: {x}', 'هذا المتصفح لا يدعم الإدخال الصوتي. اضغط على الخانة واستخدم زر الميكروفون في لوحة المفاتيح.', 'لم أفهم. حاول مرة أخرى أو اكتبها.', 'للشراء', 'تم الشراء',
      'احذف ما تم شراؤه', 'القائمة فارغة. قل أو اكتب شيئاً لإضافته.', 'تراجع', 'تم الحذف: {x}', 'تعديل', 'حفظ', 'إلغاء', 'حذف', 'الاسم', 'الكمية',
      'الفئة', 'الإعدادات', 'اللغة', 'خط كبير', 'اسمي (تراه العائلة)', 'اقرأها لي', 'تم شراء كل شيء!', 'ادعُ العائلة', 'افتح هذا الرابط لمشاركة قائمة مشتريات العائلة:', 'انضم إلى قائمة العائلة',
      'رمز الدعوة', 'أنشئ قائمة عائلية مشتركة', 'اترك القائمة المشتركة', 'متزامن', 'غير متصل – ستتم المزامنة عند الاتصال', 'على هذا الهاتف فقط', 'يُشترى كثيراً', 'أضافه {n}', 'تم النسخ', 'خضروات',
      'فواكه', 'لحوم وأسماك', 'حليب وبيض', 'أرز وخبز ومعكرونة', 'مشروبات', 'وجبات خفيفة', 'زيت وملح وصلصات', 'مستلزمات المنزل', 'أخرى', 'يستخدم الجميع الرمز نفسه، وما يضيفه أحدهم يظهر فوراً على كل الهواتف.',
      'انضم', 'بعد المغادرة سيحتفظ هذا الهاتف بقائمته فقط. هل أنت متأكد؟', 'بقي {n}'],
    'fr': ['Liste de courses familiale', 'Il manque quoi ? Ex. : lait, deux baguettes et des œufs', 'Ajouter', 'Maintenir pour parler', 'J’écoute…', 'Ajouté : {x}', 'Ce navigateur ne prend pas la voix directement. Touchez la case et utilisez le micro du clavier.', 'Je n’ai pas compris. Réessayez ou tapez-le.', 'À acheter', 'Acheté',
      'Retirer les achats', 'La liste est vide. Dites ou tapez quelque chose.', 'Annuler', 'Supprimé : {x}', 'Modifier', 'Enregistrer', 'Annuler', 'Supprimer', 'Nom', 'Quantité',
      'Catégorie', 'Réglages', 'Langue', 'Gros caractères', 'Mon prénom (visible par la famille)', 'Lis-la-moi', 'Tout est acheté !', 'Inviter la famille', 'Ouvre ce lien pour partager notre liste de courses :', 'Rejoindre une liste familiale',
      'Code d’invitation', 'Créer une liste familiale partagée', 'Quitter la liste partagée', 'Synchronisé', 'Hors ligne – synchronisation au retour du réseau', 'Sur ce téléphone seulement', 'Achats fréquents', 'ajouté par {n}', 'Copié', 'Légumes',
      'Fruits', 'Viande et poisson', 'Lait et œufs', 'Riz, pain et pâtes', 'Boissons', 'Grignotage', 'Huile, sel et sauces', 'Maison', 'Autre', 'Tout le monde utilise le même code. Ce qu’une personne ajoute apparaît tout de suite sur chaque téléphone.',
      'Rejoindre', 'Après avoir quitté, ce téléphone ne garde que sa propre liste. Sûr ?', 'Encore {n} à acheter'],
    'bn': ['পরিবারের বাজারের তালিকা', 'কী লাগবে? যেমন: দুধ, দুটো পাউরুটি আর ডিম', 'যোগ করুন', 'কথা বলতে চেপে ধরুন', 'শুনছি…', 'যোগ হয়েছে: {x}', 'এই ব্রাউজার সরাসরি কণ্ঠ নেয় না। বাক্সে চাপুন, তারপর কিবোর্ডের মাইক বোতাম ব্যবহার করুন।', 'বুঝতে পারিনি। আবার বলুন বা লিখুন।', 'কিনতে হবে', 'কেনা হয়েছে',
      'কেনাগুলো সরান', 'তালিকা খালি। কিছু বলুন বা লিখুন।', 'ফিরিয়ে আনুন', 'সরানো হয়েছে: {x}', 'বদলান', 'সংরক্ষণ', 'বাতিল', 'মুছুন', 'নাম', 'পরিমাণ',
      'বিভাগ', 'সেটিংস', 'ভাষা', 'বড় লেখা', 'আমার নাম (পরিবার দেখতে পাবে)', 'পড়ে শোনাও', 'সব কেনা হয়ে গেছে!', 'পরিবারকে আমন্ত্রণ', 'আমাদের বাজারের তালিকা একসাথে দেখতে এই লিংক খুলুন:', 'পরিবারের তালিকায় যোগ দিন',
      'আমন্ত্রণ কোড', 'পরিবারের যৌথ তালিকা খুলুন', 'যৌথ তালিকা ছাড়ুন', 'সিঙ্ক হয়েছে', 'অফলাইন – নেট এলে সিঙ্ক হবে', 'শুধু এই ফোনে', 'প্রায়ই কেনা', '{n} যোগ করেছে', 'কপি হয়েছে', 'সবজি',
      'ফল', 'মাছ-মাংস', 'দুধ ও ডিম', 'চাল, আটা, রুটি', 'পানীয়', 'নাস্তা', 'তেল, লবণ, মসলা', 'গৃহস্থালি', 'অন্যান্য', 'সবাই একই কোড ব্যবহার করুন। কেউ কিছু যোগ করলে সবার ফোনে সঙ্গে সঙ্গে দেখা যাবে।',
      'যোগ দিন', 'ছাড়লে এই ফোনে শুধু নিজের তালিকা থাকবে। নিশ্চিত?', 'আরও {n}টি কিনতে হবে'],
    'pt': ['Lista de compras da família', 'O que falta? Ex.: leite, dois pães e ovos', 'Adicionar', 'Segure para falar', 'Ouvindo…', 'Adicionado: {x}', 'Este navegador não aceita voz direto. Toque na caixa e use o microfone do teclado.', 'Não entendi. Tente de novo ou digite.', 'Para comprar', 'Comprado',
      'Limpar comprados', 'A lista está vazia. Fale ou digite algo para adicionar.', 'Desfazer', 'Removido: {x}', 'Editar', 'Salvar', 'Cancelar', 'Excluir', 'Nome', 'Quantidade',
      'Categoria', 'Configurações', 'Idioma', 'Letra grande', 'Meu nome (a família vê)', 'Leia para mim', 'Tudo comprado!', 'Convidar a família', 'Abra este link para compartilhar nossa lista de compras:', 'Entrar numa lista da família',
      'Código de convite', 'Criar uma lista da família', 'Sair da lista compartilhada', 'Sincronizado', 'Sem internet – sincroniza quando voltar', 'Só neste celular', 'Compra frequente', 'adicionado por {n}', 'Copiado', 'Legumes e verduras',
      'Frutas', 'Carnes e peixes', 'Leite e ovos', 'Arroz, pão e massa', 'Bebidas', 'Lanches', 'Óleo, sal e molhos', 'Casa', 'Outros', 'Todos usam o mesmo código. O que alguém adiciona aparece na hora em todos os celulares.',
      'Entrar', 'Depois de sair, este celular fica só com a própria lista. Tem certeza?', 'Faltam {n}'],
    'ru': ['Семейный список покупок', 'Что купить? Напр.: молоко, два батона и яйца', 'Добавить', 'Удерживайте, чтобы говорить', 'Слушаю…', 'Добавлено: {x}', 'Этот браузер не принимает голос напрямую. Нажмите на поле и используйте микрофон на клавиатуре.', 'Не расслышал. Повторите или напишите.', 'Купить', 'Куплено',
      'Убрать купленное', 'Список пуст. Скажите или напишите, что нужно.', 'Отменить', 'Удалено: {x}', 'Изменить', 'Сохранить', 'Отмена', 'Удалить', 'Название', 'Количество',
      'Категория', 'Настройки', 'Язык', 'Крупный шрифт', 'Моё имя (видит семья)', 'Прочитай мне', 'Всё куплено!', 'Пригласить семью', 'Открой эту ссылку, чтобы вести наш общий список покупок:', 'Присоединиться к семейному списку',
      'Код приглашения', 'Создать общий семейный список', 'Выйти из общего списка', 'Синхронизировано', 'Нет сети – синхронизация при подключении', 'Только на этом телефоне', 'Часто покупаем', 'добавил(а) {n}', 'Скопировано', 'Овощи',
      'Фрукты', 'Мясо и рыба', 'Молоко и яйца', 'Крупы, хлеб, макароны', 'Напитки', 'Сладости и снеки', 'Масло, соль, соусы', 'Для дома', 'Другое', 'Все используют один код. Что добавит один, сразу видно на всех телефонах.',
      'Присоединиться', 'После выхода на телефоне останется только его собственный список. Уверены?', 'Осталось купить: {n}'],
    'ur': ['گھر کی خریداری کی فہرست', 'کیا چاہیے؟ مثلاً: دودھ، دو ڈبل روٹی اور انڈے', 'شامل کریں', 'بولنے کے لیے دبائے رکھیں', 'سن رہا ہوں…', 'شامل ہو گیا: {x}', 'یہ براؤزر براہِ راست آواز نہیں لیتا۔ خانے پر ٹیپ کریں اور کی بورڈ کا مائیک بٹن استعمال کریں۔', 'سمجھ نہیں آیا۔ دوبارہ بولیں یا لکھیں۔', 'خریدنا ہے', 'خرید لیا',
      'خریدی ہوئی چیزیں ہٹائیں', 'فہرست خالی ہے۔ کچھ بولیں یا لکھیں۔', 'واپس لیں', 'ہٹا دیا: {x}', 'تبدیل کریں', 'محفوظ کریں', 'منسوخ', 'حذف کریں', 'نام', 'مقدار',
      'زمرہ', 'ترتیبات', 'زبان', 'بڑے حروف', 'میرا نام (گھر والے دیکھ سکتے ہیں)', 'پڑھ کر سنائیں', 'سب خرید لیا!', 'گھر والوں کو بلائیں', 'ہماری خریداری کی فہرست میں شامل ہونے کے لیے یہ لنک کھولیں:', 'گھر کی فہرست میں شامل ہوں',
      'دعوتی کوڈ', 'گھر کی مشترکہ فہرست بنائیں', 'مشترکہ فہرست چھوڑیں', 'ہم آہنگ ہو گیا', 'آف لائن – نیٹ آنے پر ہم آہنگ ہو گا', 'صرف اس فون پر', 'اکثر خریدا', '{n} نے شامل کیا', 'کاپی ہو گیا', 'سبزیاں',
      'پھل', 'گوشت اور مچھلی', 'دودھ اور انڈے', 'چاول، آٹا، روٹی', 'مشروبات', 'نمکو اور مٹھائی', 'تیل، نمک، مصالحے', 'گھریلو سامان', 'دیگر', 'سب ایک ہی کوڈ استعمال کریں۔ کوئی کچھ شامل کرے تو سب کے فون پر فوراً نظر آئے گا۔',
      'شامل ہوں', 'چھوڑنے کے بعد اس فون پر صرف اپنی فہرست رہے گی۔ کیا آپ کو یقین ہے؟', '{n} چیزیں باقی'],
    'id': ['Daftar Belanja Keluarga', 'Perlu apa? Mis.: susu, dua roti dan telur', 'Tambah', 'Tahan untuk bicara', 'Mendengarkan…', 'Ditambahkan: {x}', 'Browser ini tidak bisa menerima suara langsung. Ketuk kotak lalu pakai tombol mikrofon di keyboard.', 'Kurang jelas. Coba lagi atau ketik.', 'Perlu dibeli', 'Sudah dibeli',
      'Hapus yang sudah dibeli', 'Daftar kosong. Ucapkan atau ketik sesuatu.', 'Urungkan', 'Dihapus: {x}', 'Ubah', 'Simpan', 'Batal', 'Hapus', 'Nama', 'Jumlah',
      'Kategori', 'Pengaturan', 'Bahasa', 'Huruf besar', 'Nama saya (dilihat keluarga)', 'Bacakan untukku', 'Semua sudah dibeli!', 'Undang keluarga', 'Buka tautan ini untuk berbagi daftar belanja keluarga kita:', 'Gabung daftar keluarga',
      'Kode undangan', 'Buat daftar keluarga bersama', 'Keluar dari daftar bersama', 'Tersinkron', 'Offline – akan sinkron saat online', 'Hanya di ponsel ini', 'Sering dibeli', 'ditambah {n}', 'Disalin', 'Sayuran',
      'Buah', 'Daging & ikan', 'Susu & telur', 'Beras, roti & mi', 'Minuman', 'Camilan', 'Minyak, garam & saus', 'Rumah tangga', 'Lainnya', 'Semua memakai kode yang sama. Apa pun yang ditambah satu orang langsung muncul di semua ponsel.',
      'Gabung', 'Setelah keluar, ponsel ini hanya menyimpan daftarnya sendiri. Yakin?', '{n} lagi'],
    'de': ['Familien-Einkaufsliste', 'Was fehlt? z. B. Milch, zwei Brote und Eier', 'Hinzufügen', 'Gedrückt halten zum Sprechen', 'Ich höre…', 'Hinzugefügt: {x}', 'Dieser Browser nimmt keine Sprache direkt an. Tippe ins Feld und nutze das Mikrofon der Tastatur.', 'Nicht verstanden. Bitte noch einmal oder tippen.', 'Zu kaufen', 'Gekauft',
      'Gekauftes entfernen', 'Die Liste ist leer. Sag oder tippe etwas.', 'Rückgängig', 'Entfernt: {x}', 'Bearbeiten', 'Speichern', 'Abbrechen', 'Löschen', 'Name', 'Menge',
      'Kategorie', 'Einstellungen', 'Sprache', 'Große Schrift', 'Mein Name (für die Familie sichtbar)', 'Vorlesen', 'Alles gekauft!', 'Familie einladen', 'Öffne diesen Link, um unsere Einkaufsliste zu teilen:', 'Familienliste beitreten',
      'Einladungscode', 'Gemeinsame Familienliste anlegen', 'Gemeinsame Liste verlassen', 'Synchronisiert', 'Offline – wird später synchronisiert', 'Nur auf diesem Handy', 'Oft gekauft', 'von {n}', 'Kopiert', 'Gemüse',
      'Obst', 'Fleisch & Fisch', 'Milch & Eier', 'Reis, Brot & Nudeln', 'Getränke', 'Snacks', 'Öl, Salz & Soßen', 'Haushalt', 'Sonstiges', 'Alle nutzen denselben Code. Was einer hinzufügt, sehen alle sofort auf ihrem Handy.',
      'Beitreten', 'Danach behält dieses Handy nur seine eigene Liste. Sicher?', 'Noch {n} zu kaufen'],
    'ja': ['家族の買い物リスト', '何を買う？ 例：牛乳、パン2つと卵', '追加', '押しながら話す', '聞いています…', '追加しました：{x}', 'このブラウザは音声入力に対応していません。入力欄をタップして、キーボードのマイクを使ってください。', '聞き取れませんでした。もう一度話すか、入力してください。', '買うもの', '買ったもの',
      '買ったものを消す', 'リストは空です。話すか入力して追加しましょう。', '元に戻す', '削除しました：{x}', '編集', '保存', 'キャンセル', '削除', '名前', '数量',
      'カテゴリ', '設定', '言語', '大きな文字', '私の名前（家族に表示）', '読み上げる', '全部買いました！', '家族を招待', 'このリンクを開くと、家族の買い物リストを一緒に使えます：', '家族のリストに参加',
      '招待コード', '家族共有リストを作る', '共有リストから抜ける', '同期済み', 'オフライン：つながったら同期します', 'この端末だけ', 'よく買うもの', '{n}が追加', 'コピーしました', '野菜',
      '果物', '肉・魚', '牛乳・卵', '米・パン・麺', '飲み物', 'お菓子', '油・塩・調味料', '日用品', 'その他', 'みんな同じ招待コードを使います。誰かが追加すると、すぐ全員のスマホに表示されます。',
      '参加', '抜けると、この端末には自分のリストだけが残ります。よろしいですか？', 'あと{n}点'],
    'ms': ['Senarai Barang Dapur Keluarga', 'Nak beli apa? Cth: susu, dua roti dan telur', 'Tambah', 'Tekan dan tahan untuk bercakap', 'Sedang mendengar…', 'Ditambah: {x}', 'Pelayar ini tidak boleh menerima suara terus. Ketik kotak dan guna butang mikrofon pada papan kekunci.', 'Kurang jelas. Cuba lagi atau taip.', 'Perlu dibeli', 'Sudah dibeli',
      'Buang yang sudah dibeli', 'Senarai kosong. Sebut atau taip sesuatu.', 'Batal tindakan', 'Dibuang: {x}', 'Ubah', 'Simpan', 'Batal', 'Padam', 'Nama', 'Kuantiti',
      'Kategori', 'Tetapan', 'Bahasa', 'Huruf besar', 'Nama saya (keluarga nampak)', 'Bacakan', 'Semua sudah dibeli!', 'Jemput keluarga', 'Buka pautan ini untuk berkongsi senarai barang dapur kita:', 'Sertai senarai keluarga',
      'Kod jemputan', 'Buka senarai keluarga bersama', 'Keluar dari senarai bersama', 'Disegerakkan', 'Luar talian – akan segerak bila ada internet', 'Hanya di telefon ini', 'Selalu dibeli', 'ditambah oleh {n}', 'Disalin', 'Sayur-sayuran',
      'Buah-buahan', 'Daging & ikan', 'Susu & telur', 'Beras, roti & mi', 'Minuman', 'Makanan ringan', 'Minyak, garam & sos', 'Barang rumah', 'Lain-lain', 'Semua guna kod yang sama. Apa yang seorang tambah terus muncul di semua telefon.',
      'Sertai', 'Selepas keluar, telefon ini hanya simpan senarainya sendiri. Pasti?', 'Tinggal {n} lagi'],
    'ko': ['가족 장보기 목록', '뭐 살까요? 예: 우유, 빵 두 개, 계란', '추가', '누르고 말하기', '듣는 중…', '추가됨: {x}', '이 브라우저는 음성 입력을 바로 받을 수 없어요. 입력칸을 누르고 키보드의 마이크 버튼을 쓰세요.', '잘 못 들었어요. 다시 말하거나 입력해 주세요.', '살 것', '산 것',
      '산 것 지우기', '목록이 비어 있어요. 말하거나 입력해서 추가하세요.', '되돌리기', '삭제됨: {x}', '수정', '저장', '취소', '삭제', '이름', '수량',
      '분류', '설정', '언어', '큰 글씨', '내 이름 (가족에게 보임)', '읽어 주기', '다 샀어요!', '가족 초대', '이 링크를 열면 우리 가족 장보기 목록을 함께 쓸 수 있어요:', '가족 목록 참여',
      '초대 코드', '가족 공유 목록 만들기', '공유 목록 나가기', '동기화됨', '오프라인 – 연결되면 동기화돼요', '이 휴대폰에만', '자주 사는 것', '{n} 추가', '복사됨', '채소',
      '과일', '고기·생선', '우유·계란', '쌀·빵·면', '음료', '간식', '기름·소금·양념', '생활용품', '기타', '모두 같은 초대 코드를 써요. 누가 추가하면 모든 휴대폰에 바로 보여요.',
      '참여', '나가면 이 휴대폰에는 자기 목록만 남아요. 괜찮을까요?', '{n}개 남음'],
    'vi': ['Danh sách đi chợ cả nhà', 'Cần mua gì? VD: sữa, hai ổ bánh mì và trứng', 'Thêm', 'Giữ để nói', 'Đang nghe…', 'Đã thêm: {x}', 'Trình duyệt này không nhận giọng nói trực tiếp. Chạm vào ô rồi dùng nút micro trên bàn phím.', 'Chưa nghe rõ. Nói lại hoặc gõ nhé.', 'Cần mua', 'Đã mua',
      'Xóa món đã mua', 'Danh sách trống. Nói hoặc gõ để thêm.', 'Hoàn tác', 'Đã xóa: {x}', 'Sửa', 'Lưu', 'Hủy', 'Xóa', 'Tên', 'Số lượng',
      'Loại', 'Cài đặt', 'Ngôn ngữ', 'Chữ to', 'Tên tôi (cả nhà thấy)', 'Đọc cho tôi nghe', 'Đã mua đủ!', 'Mời cả nhà', 'Mở liên kết này để dùng chung danh sách đi chợ của nhà mình:', 'Tham gia danh sách gia đình',
      'Mã mời', 'Tạo danh sách chung cả nhà', 'Rời danh sách chung', 'Đã đồng bộ', 'Mất mạng – sẽ đồng bộ khi có mạng', 'Chỉ trên điện thoại này', 'Hay mua', '{n} thêm', 'Đã sao chép', 'Rau củ',
      'Trái cây', 'Thịt cá', 'Sữa & trứng', 'Gạo, bánh mì, mì', 'Đồ uống', 'Đồ ăn vặt', 'Dầu, muối, nước chấm', 'Đồ gia dụng', 'Khác', 'Cả nhà dùng chung một mã. Ai thêm gì, điện thoại mọi người thấy ngay.',
      'Tham gia', 'Rời đi thì điện thoại này chỉ giữ danh sách riêng. Chắc chứ?', 'Còn {n} món'],
    'tr': ['Aile Alışveriş Listesi', 'Ne lazım? Örn.: süt, iki ekmek ve yumurta', 'Ekle', 'Konuşmak için basılı tut', 'Dinliyorum…', 'Eklendi: {x}', 'Bu tarayıcı sesi doğrudan almıyor. Kutuya dokunup klavyedeki mikrofon tuşunu kullan.', 'Anlayamadım. Tekrar söyle ya da yaz.', 'Alınacak', 'Alındı',
      'Alınanları temizle', 'Liste boş. Bir şey söyle ya da yaz.', 'Geri al', 'Silindi: {x}', 'Düzenle', 'Kaydet', 'İptal', 'Sil', 'Ad', 'Miktar',
      'Kategori', 'Ayarlar', 'Dil', 'Büyük yazı', 'Adım (aile görür)', 'Bana oku', 'Hepsi alındı!', 'Aileyi davet et', 'Aile alışveriş listemizi paylaşmak için bu bağlantıyı aç:', 'Aile listesine katıl',
      'Davet kodu', 'Ortak aile listesi oluştur', 'Ortak listeden çık', 'Eşitlendi', 'Çevrimdışı – bağlanınca eşitlenecek', 'Yalnızca bu telefonda', 'Sık alınanlar', '{n} ekledi', 'Kopyalandı', 'Sebze',
      'Meyve', 'Et ve balık', 'Süt ve yumurta', 'Pirinç, ekmek, makarna', 'İçecek', 'Atıştırmalık', 'Yağ, tuz, sos', 'Ev ihtiyaçları', 'Diğer', 'Herkes aynı kodu kullanır. Birinin eklediği her şey hemen tüm telefonlarda görünür.',
      'Katıl', 'Çıkınca bu telefonda yalnızca kendi listesi kalır. Emin misin?', '{n} ürün kaldı'],
    'it': ['Lista della spesa di famiglia', 'Cosa serve? Es.: latte, due pagnotte e uova', 'Aggiungi', 'Tieni premuto per parlare', 'Ti ascolto…', 'Aggiunto: {x}', 'Questo browser non accetta la voce direttamente. Tocca la casella e usa il microfono della tastiera.', 'Non ho capito. Riprova o scrivilo.', 'Da comprare', 'Comprato',
      'Togli i comprati', 'La lista è vuota. Di’ o scrivi qualcosa.', 'Annulla', 'Rimosso: {x}', 'Modifica', 'Salva', 'Annulla', 'Elimina', 'Nome', 'Quantità',
      'Categoria', 'Impostazioni', 'Lingua', 'Testo grande', 'Il mio nome (lo vede la famiglia)', 'Leggimela', 'Tutto comprato!', 'Invita la famiglia', 'Apri questo link per condividere la nostra lista della spesa:', 'Unisciti a una lista di famiglia',
      'Codice invito', 'Crea una lista di famiglia condivisa', 'Esci dalla lista condivisa', 'Sincronizzato', 'Offline – si sincronizza appena torna la rete', 'Solo su questo telefono', 'Comprati spesso', 'aggiunto da {n}', 'Copiato', 'Verdura',
      'Frutta', 'Carne e pesce', 'Latte e uova', 'Riso, pane e pasta', 'Bevande', 'Snack', 'Olio, sale e salse', 'Casa', 'Altro', 'Tutti usano lo stesso codice. Quello che uno aggiunge compare subito su tutti i telefoni.',
      'Unisciti', 'Uscendo, questo telefono terrà solo la sua lista. Sicuro?', 'Ne mancano {n}'],
    'th': ['รายการซื้อของของครอบครัว', 'ต้องซื้ออะไร? เช่น นม ขนมปังสองแถว และไข่', 'เพิ่ม', 'กดค้างไว้แล้วพูด', 'กำลังฟัง…', 'เพิ่มแล้ว: {x}', 'เบราว์เซอร์นี้รับเสียงโดยตรงไม่ได้ แตะช่องพิมพ์แล้วกดปุ่มไมโครโฟนบนแป้นพิมพ์', 'ฟังไม่ชัด ลองพูดใหม่หรือพิมพ์', 'ต้องซื้อ', 'ซื้อแล้ว',
      'ลบที่ซื้อแล้ว', 'รายการว่างอยู่ พูดหรือพิมพ์เพื่อเพิ่ม', 'เลิกทำ', 'ลบแล้ว: {x}', 'แก้ไข', 'บันทึก', 'ยกเลิก', 'ลบ', 'ชื่อ', 'จำนวน',
      'หมวด', 'ตั้งค่า', 'ภาษา', 'ตัวหนังสือใหญ่', 'ชื่อของฉัน (ครอบครัวเห็น)', 'อ่านให้ฟัง', 'ซื้อครบแล้ว!', 'ชวนครอบครัว', 'เปิดลิงก์นี้เพื่อใช้รายการซื้อของของบ้านเราด้วยกัน:', 'เข้าร่วมรายการของครอบครัว',
      'รหัสเชิญ', 'สร้างรายการที่ใช้ร่วมกันทั้งบ้าน', 'ออกจากรายการร่วม', 'ซิงก์แล้ว', 'ออฟไลน์ – จะซิงก์เมื่อมีเน็ต', 'เฉพาะในเครื่องนี้', 'ซื้อบ่อย', '{n} เพิ่ม', 'คัดลอกแล้ว', 'ผัก',
      'ผลไม้', 'เนื้อสัตว์และอาหารทะเล', 'นมและไข่', 'ข้าว ขนมปัง เส้น', 'เครื่องดื่ม', 'ขนม', 'น้ำมัน เกลือ เครื่องปรุง', 'ของใช้ในบ้าน', 'อื่น ๆ', 'ทุกคนใช้รหัสเดียวกัน ใครเพิ่มอะไร มือถือทุกเครื่องจะเห็นทันที',
      'เข้าร่วม', 'ออกแล้วเครื่องนี้จะเหลือแค่รายการของตัวเอง แน่ใจไหม?', 'เหลืออีก {n} อย่าง']
  };

  function pick(lang) {
    if (T[lang]) return lang;
    var l = String(lang || '').toLowerCase();
    if (l.indexOf('zh') === 0) return /tw|hk|mo|hant/.test(l) ? 'zh-TW' : 'zh-CN';
    var b = l.split('-')[0];
    if (b === 'in') b = 'id';
    return T[b] ? b : 'en';
  }
  function t(lang, key, vars) {
    var code = pick(lang), i = KEYS.indexOf(key);
    var s = (i >= 0 && T[code][i]) || (i >= 0 && T.en[i]) || key;
    if (vars) Object.keys(vars).forEach(function (k) { s = s.split('{' + k + '}').join(vars[k]); });
    return s;
  }
  function info(lang) {
    var code = pick(lang);
    for (var i = 0; i < LANGS.length; i++) if (LANGS[i][0] === code) return { code: code, name: LANGS[i][1], speech: LANGS[i][2], rtl: LANGS[i][3] };
    return { code: 'en', name: 'English', speech: 'en-US', rtl: false };
  }
  var api = { KEYS: KEYS, LANGS: LANGS, T: T, t: t, pick: pick, info: info };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.GroceryI18n = api;
})(typeof self !== 'undefined' ? self : this);
