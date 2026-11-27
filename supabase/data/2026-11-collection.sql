-- Collection of November 2026: three necklace categories and five pieces.
-- Data, not schema: run once in the SQL editor. The categories and pieces are
-- inserted inactive; activate them (and retire the old ones) once the images under
-- public/images/products/collection are live.

begin;

insert into public.categories (id, slug, sort_order, is_active, image_url,
  name_de, name_ar, name_en, name_fr, name_tr, name_ku,
  description_de, description_ar, description_en, description_fr, description_tr, description_ku)
values
('30000000-0000-4000-8000-000000000001', 'muenzcolliers', -3, false, '/images/products/collection/muenzcollier-medaillon.webp',
  'Münzcolliers', 'أطواق ليرات', 'Coin necklaces', 'Colliers de pièces', 'Sikke kolyeler', 'Gerdenîyên pereyan',
  'Goldmünzen in Filigranfassung mit großem Medaillon', 'ليرات ذهب بإطارات فيليغري وميدالية كبيرة', 'Gold coins in filigree settings with a large medallion', 'Pièces d’or serties de filigrane et grand médaillon', 'Filigran çerçeveli altın sikkeler ve büyük madalyon', 'Pereyên zêr di çarçoveyên fîlîgran de bi madalyoneke mezin'),
('30000000-0000-4000-8000-000000000002', 'barrencolliers', -2, false, '/images/products/collection/barren-collier-filigran.webp',
  'Barrencolliers', 'أطواق سبائك', 'Gold bar necklaces', 'Colliers à lingots', 'Külçe kolyeler', 'Gerdenîyên ingotan',
  'Gerahmte Goldbarren-Plaketten in Filigranarbeit', 'سبائك ذهب مؤطرة بشغل فيليغري', 'Framed gold bar plaques in filigree work', 'Plaques lingots encadrées de filigrane', 'Filigran işçilikli çerçeveli külçe plakalar', 'Plaketên ingotên zêr bi çarçoveyên fîlîgran'),
('30000000-0000-4000-8000-000000000003', 'filigran-colliers', -1, false, '/images/products/collection/filigran-collier-goldperlen.webp',
  'Filigran-Colliers', 'عقود فيليغري', 'Filigree necklaces', 'Colliers filigrane', 'Filigran kolyeler', 'Gerdenîyên fîlîgran',
  'Mehrreihige Colliers in feiner Filigranarbeit', 'عقود متعددة الصفوف بشغل فيليغري ناعم', 'Multi-strand necklaces in fine filigree', 'Colliers à plusieurs rangs en filigrane fin', 'İnce filigran işçilikli çok sıralı kolyeler', 'Gerdenîyên çend rêzî bi fîlîgrana zirav');

insert into public.products (id, slug, sku, category_id, sort_order, is_active, is_featured, tags, cover_image_url,
  name_de, name_ar, name_en, name_fr, name_tr, name_ku,
  description_de, description_ar, description_en, description_fr, description_tr, description_ku)
values
('40000000-0000-4000-8000-000000000001', 'muenzcollier-medaillon', 'GH-1001', '30000000-0000-4000-8000-000000000001', 1, false, true, '{}', '/images/products/collection/muenzcollier-medaillon.webp',
  'Münzcollier mit großem Medaillon', 'طوق ليرات بميدالية كبيرة', 'Coin necklace with large medallion', 'Collier de pièces à grand médaillon', 'Büyük madalyonlu sikke kolye', 'Gerdenîya pereyan bi madalyoneke mezin',
  'Geprägte Goldmünzen mit Frauenporträt, jede in einem Filigranrahmen, verbunden durch durchbrochene Zierglieder. In der Mitte ein großes Münzmedaillon im Filigranring mit drei Zierketten. Zwei Ausführungen – Karat, Gewicht und Länge auf Anfrage.',
  'ليرات ذهب منقوشة بصورة امرأة، كل ليرة بإطار فيليغري، تصل بينها وصلات مخرّمة. في الوسط ميدالية كبيرة داخل حلقة فيليغري مع ثلاث سلاسل متدلية. متوفر بتصميمين – العيار والوزن والطول عند الطلب.',
  'Struck gold coins with a woman’s portrait, each in a filigree frame and joined by openwork links. At the centre a large coin medallion in a filigree ring with three decorative chains. Two designs – karat, weight and length on request.',
  'Pièces d’or frappées à l’effigie féminine, chacune dans un cadre filigrané et reliées par des maillons ajourés. Au centre, un grand médaillon dans un anneau filigrané avec trois chaînettes. Deux modèles – carat, poids et longueur sur demande.',
  'Kadın portreli basma altın sikkeler, her biri filigran çerçevede ve ajurlu halkalarla birbirine bağlı. Ortada filigran halka içinde büyük bir sikke madalyon ve üç süs zinciri. İki model – ayar, ağırlık ve uzunluk talep üzerine.',
  'Pereyên zêr ên bi wêneyê jinekê, her yek di çarçoveyeke fîlîgran de û bi xelekên qulkirî bi hev ve girêdayî. Li navîn madalyoneke mezin di xelekeke fîlîgran de bi sê zincîrên xemlê. Du model – qerat, giranî û dirêjahî li ser daxwazê.'),
('40000000-0000-4000-8000-000000000002', 'muenzcollier-portraet', 'GH-1002', '30000000-0000-4000-8000-000000000001', 2, false, true, '{}', '/images/products/collection/muenzcollier-portraet.webp',
  'Münzcollier mit Porträt- und Kalligrafiemünzen', 'طوق ليرات بنقوش الصور والخط العربي', 'Coin necklace with portrait and calligraphy coins', 'Collier de pièces à effigies et calligraphie', 'Portre ve hat motifli sikke kolye', 'Gerdenîya pereyan bi wêne û xetên erebî',
  'Goldmünzen mit Porträt-, Blatt- und Kalligrafieprägung in Filigranfassung. Ein großes Medaillon bildet die Mitte; die Zierketten enden in kleinen Münzen. Zwei Ausführungen – Karat, Gewicht und Länge auf Anfrage.',
  'ليرات ذهب بنقوش صور وأوراق وخط عربي داخل إطارات فيليغري. ميدالية كبيرة في الوسط، والسلاسل المتدلية تنتهي بليرات صغيرة. متوفر بتصميمين – العيار والوزن والطول عند الطلب.',
  'Gold coins struck with portrait, leaf and calligraphy motifs in filigree settings. A large medallion forms the centre; the decorative chains end in small coins. Two designs – karat, weight and length on request.',
  'Pièces d’or à effigies, feuilles et calligraphie serties de filigrane. Un grand médaillon au centre ; les chaînettes se terminent par de petites pièces. Deux modèles – carat, poids et longueur sur demande.',
  'Portre, yaprak ve hat motifli altın sikkeler filigran çerçevelerde. Ortada büyük bir madalyon; süs zincirlerinin ucunda küçük sikkeler. İki model – ayar, ağırlık ve uzunluk talep üzerine.',
  'Pereyên zêr bi wêne, pel û xetên erebî di çarçoveyên fîlîgran de. Madalyoneke mezin li navîn e; zincîrên xemlê bi pereyên biçûk diqedin. Du model – qerat, giranî û dirêjahî li ser daxwazê.'),
('40000000-0000-4000-8000-000000000003', 'muenzcollier-rose', 'GH-1003', '30000000-0000-4000-8000-000000000001', 3, false, true, '{}', '/images/products/collection/muenzcollier-rose.webp',
  'Münzcollier „Rose“', 'طوق ليرات الوردة', 'Rose coin necklace', 'Collier de pièces « Rose »', 'Gül motifli sikke kolye', 'Gerdenîya pereyan a gulê',
  'Goldmünzen mit Rosenprägung in Filigranrahmen, ein großes Rosenmedaillon in der Mitte und drei Zierketten mit kleinen Rosenmünzen. Zwei Ausführungen – Karat, Gewicht und Länge auf Anfrage.',
  'ليرات ذهب منقوشة بالوردة داخل إطارات فيليغري، ميدالية وردة كبيرة في الوسط وثلاث سلاسل متدلية تنتهي بليرات وردة صغيرة. متوفر بتصميمين – العيار والوزن والطول عند الطلب.',
  'Gold coins struck with a rose in filigree frames, a large rose medallion at the centre and three decorative chains with small rose coins. Two designs – karat, weight and length on request.',
  'Pièces d’or frappées d’une rose dans des cadres filigranés, un grand médaillon à la rose au centre et trois chaînettes ornées de petites pièces. Deux modèles – carat, poids et longueur sur demande.',
  'Filigran çerçevelerde gül motifli altın sikkeler, ortada büyük bir gül madalyon ve küçük gül sikkeli üç süs zinciri. İki model – ayar, ağırlık ve uzunluk talep üzerine.',
  'Pereyên zêr bi nexşa gulê di çarçoveyên fîlîgran de, madalyoneke gulê ya mezin li navîn û sê zincîrên xemlê bi pereyên gulê yên biçûk. Du model – qerat, giranî û dirêjahî li ser daxwazê.'),
('40000000-0000-4000-8000-000000000004', 'barren-collier-filigran', 'GH-1004', '30000000-0000-4000-8000-000000000002', 1, false, true, '{}', '/images/products/collection/barren-collier-filigran.webp',
  'Barrencollier mit Filigranrahmen', 'طوق سبائك بإطارات فيليغري', 'Gold bar necklace with filigree frames', 'Collier lingots à cadres filigranés', 'Filigran çerçeveli külçe kolye', 'Gerdenîya ingotan bi çarçoveyên fîlîgran',
  'Gerahmte Goldbarren-Plaketten in feiner Filigranarbeit, ein großer Barren als Mittelstück und drei Zierketten. Erhältlich mit Filigrangliedern oder mit Panzerkette – Karat, Gewicht und Länge auf Anfrage.',
  'سبائك ذهب صغيرة بإطارات فيليغري ناعمة، وسبيكة كبيرة في الوسط مع ثلاث سلاسل متدلية. متوفر بوصلات فيليغري أو بجنزير – العيار والوزن والطول عند الطلب.',
  'Framed gold bar plaques in fine filigree, a large bar as the centrepiece and three decorative chains. Available with filigree links or a curb chain – karat, weight and length on request.',
  'Plaques lingots encadrées de filigrane fin, un grand lingot en pièce centrale et trois chaînettes. Disponible avec maillons filigranés ou chaîne gourmette – carat, poids et longueur sur demande.',
  'İnce filigran çerçeveli külçe plakalar, ortada büyük bir külçe ve üç süs zinciri. Filigran halkalı veya gurmet zincirli – ayar, ağırlık ve uzunluk talep üzerine.',
  'Plaketên ingotên zêr di çarçoveyên fîlîgrana zirav de, ingoteke mezin li navîn û sê zincîrên xemlê. Bi xelekên fîlîgran an zincîra gurmet heye – qerat, giranî û dirêjahî li ser daxwazê.'),
('40000000-0000-4000-8000-000000000005', 'filigran-collier-goldperlen', 'GH-1005', '30000000-0000-4000-8000-000000000003', 1, false, true, '{}', '/images/products/collection/filigran-collier-goldperlen.webp',
  'Filigran-Collier mit Goldperlen', 'عقد فيليغري بخرز ذهبي', 'Filigree necklace with gold beads', 'Collier filigrane à perles d’or', 'Altın boncuklu filigran kolye', 'Gerdenîya fîlîgran bi morîkên zêr',
  'Mehrreihiges Collier aus drei Filigranplatten und zarten Gliederketten, rundum mit kleinen Goldperlen besetzt – ein festliches Stück für Hochzeit und Henna-Abend. Karat, Gewicht und Länge auf Anfrage.',
  'عقد متعدد الصفوف من ثلاث قطع فيليغري وسلاسل ناعمة، مزيّن بالكامل بخرز ذهبي صغير – قطعة مميزة للعرس وليلة الحنة. العيار والوزن والطول عند الطلب.',
  'Multi-strand necklace of three filigree plates and delicate link chains, set all round with small gold beads – a festive piece for weddings and henna nights. Karat, weight and length on request.',
  'Collier à plusieurs rangs composé de trois plaques filigranées et de fines chaînes, orné de petites perles d’or – une pièce de fête pour le mariage et la soirée du henné. Carat, poids et longueur sur demande.',
  'Üç filigran plaka ve ince zincirlerden oluşan, baştan sona küçük altın boncuklarla süslü çok sıralı kolye – düğün ve kına gecesi için. Ayar, ağırlık ve uzunluk talep üzerine.',
  'Gerdenîyeke çend rêzî ji sê plaketên fîlîgran û zincîrên zirav, li her derê bi morîkên zêr ên biçûk xemilandî – ji bo dawet û şeva hinê. Qerat, giranî û dirêjahî li ser daxwazê.');

insert into public.product_images (product_id, image_url, alt_text, sort_order)
select id, cover_image_url, name_de, 0 from public.products
where id in ('40000000-0000-4000-8000-000000000001','40000000-0000-4000-8000-000000000002','40000000-0000-4000-8000-000000000003','40000000-0000-4000-8000-000000000004','40000000-0000-4000-8000-000000000005');

commit;

-- Go-live step (run once the images are deployed):
-- update public.products set is_active = false, deleted_at = now(), updated_at = now()
--   where deleted_at is null and sku not like 'GH-10%';
-- update public.products set is_active = true, updated_at = now() where sku like 'GH-10%';
-- update public.categories set is_active = true, updated_at = now() where id::text like '30000000-%';
