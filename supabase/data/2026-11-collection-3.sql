-- Third batch of November 2026: bracelets and wedding rings, in the existing
-- categories "armbaender" and "eheringe-trauringe". Run once.

begin;

insert into public.products (id, slug, sku, category_id, sort_order, is_active, is_featured, tags, cover_image_url,
  name_de, name_ar, name_en, name_fr, name_tr, name_ku,
  description_de, description_ar, description_en, description_fr, description_tr, description_ku)
values
('40000000-0000-4000-8000-000000000011', 'bettelarmbaender-gloeckchen', 'GH-1011', '10000000-0000-4000-8000-000000000003', 1, true, true, '{}', '/images/products/collection/bettelarmbaender-gloeckchen.webp',
  'Bettelarmbänder mit Glöckchen und Anhängern', 'أساور بتعاليق وأجراس', 'Charm bracelets with bells', 'Bracelets à breloques et clochettes', 'Çıngıraklı ve sallantılı bilezikler', 'Bazinên bi zengil û xemlên daliqandî',
  'Erbsketten-Armbänder, behängt mit kleinen Glöckchen, Herzen, Sternen, Monden und Kugeln – mal zart mit wenigen Anhängern, mal üppig besetzt. Sieben Ausführungen; Karat, Gewicht und Länge auf Anfrage.',
  'أساور بجنزير حلقات تتدلى منها أجراس صغيرة وقلوب ونجوم وأهلّة وكرات – منها الناعم بتعاليق قليلة ومنها المليان. سبعة تصاميم؛ العيار والوزن والطول عند الطلب.',
  'Belcher-chain bracelets hung with small bells, hearts, stars, crescents and beads – some delicate with a few charms, some richly filled. Seven designs; karat, weight and length on request.',
  'Bracelets en maille jaseron ornés de clochettes, cœurs, étoiles, croissants et perles – certains discrets, d’autres richement garnis. Sept modèles ; carat, poids et longueur sur demande.',
  'Küçük çıngıraklar, kalpler, yıldızlar, hilaller ve toplarla süslü halka zincir bilezikler – kimi birkaç sallantıyla zarif, kimi dolgun. Yedi model; ayar, ağırlık ve uzunluk talep üzerine.',
  'Bazinên zincîra xelekan bi zengilên biçûk, dil, stêrk, heyv û gogan ve daliqandî – hin zirav bi çend xemlan, hin tijî. Heft model; qerat, giranî û dirêjahî li ser daxwazê.'),
('40000000-0000-4000-8000-000000000012', 'gliederarmbaender-herz-navette-blatt', 'GH-1012', '10000000-0000-4000-8000-000000000003', 2, true, true, '{}', '/images/products/collection/gliederarmbaender-herz-navette-blatt.webp',
  'Gliederarmbänder „Herz“, „Navette“ und „Blatt“', 'أساور قلوب وحبّات وسنابل', 'Link bracelets “Heart”, “Navette” and “Leaf”', 'Bracelets à maillons « Cœur », « Navette » et « Feuille »', '“Kalp”, “Mekik” ve “Yaprak” halkalı bilezikler', 'Bazinên xelekî “Dil”, “Navet” û “Pel”',
  'Feste Gliederarmbänder mit diamantierter Oberfläche: Herzglieder, polierte Navette-Glieder und Blattranken – teils mit einer Blüte oder drei Herzen als Mittelstück. Mit Karabinerverschluss; Karat, Gewicht und Länge auf Anfrage.',
  'أساور بوصلات متينة بسطح محفور بقصّة الألماس: وصلات قلوب، وحبّات بيضوية لامعة، وسنابل أوراق – بعضها بوردة أو ثلاثة قلوب في الوسط. بقفل كبّاس؛ العيار والوزن والطول عند الطلب.',
  'Solid link bracelets with a diamond-cut finish: heart links, polished navette links and leaf vines – some with a blossom or three hearts as the centrepiece. Lobster clasp; karat, weight and length on request.',
  'Bracelets à maillons pleins à finition diamantée : maillons cœur, navettes polies et rinceaux de feuilles – certains avec une fleur ou trois cœurs au centre. Fermoir mousqueton ; carat, poids et longueur sur demande.',
  'Elmas kesim yüzeyli sağlam halkalı bilezikler: kalp halkalar, parlak mekik halkalar ve yaprak dizileri – bazılarının ortasında bir çiçek ya da üç kalp. Kilitli; ayar, ağırlık ve uzunluk talep üzerine.',
  'Bazinên xelekî yên xurt bi rûyê elmas-birrî: xelekên dil, xelekên navet ên biriqandî û rêzên pelan – hin bi gulekê an sê dilan li navîn. Bi qilfê; qerat, giranî û dirêjahî li ser daxwazê.'),
('40000000-0000-4000-8000-000000000013', 'bicolor-eheringe-sternschliff', 'GH-1013', '10000000-0000-4000-8000-000000000008', 2, true, true, '{}', '/images/products/collection/bicolor-eheringe-sternschliff.webp',
  'Zweifarbige Eheringe mit Sternschliff', 'محابس زواج بلونين بنقشة النجمة', 'Two-tone wedding rings with star cut', 'Alliances bicolores à taille étoile', 'Yıldız kesimli iki renkli alyanslar', 'Gustîlkên zewacê yên du rengî bi birrîna stêrkê',
  'Eheringe, halb gelb, halb silbrig, mit diamantiertem Sternmuster in einzelnen Feldern. In mehreren Breiten, als Paar in Ihren Ringgrößen gefertigt; eine Gravur innen ist möglich. Karat, Breite und Gewicht auf Anfrage.',
  'محابس زواج نصفها أصفر ونصفها فضّي اللون، بنقشة نجمة محفورة بقصّة الألماس داخل مربعات. بعدة عروض، تُصنع كزوج على قياساتكم مع إمكانية الحفر من الداخل. العيار والعرض والوزن عند الطلب.',
  'Wedding rings, half yellow and half silvery, with a diamond-cut star pattern in separate panels. In several widths, made as a pair in your ring sizes; engraving inside is possible. Karat, width and weight on request.',
  'Alliances mi-jaunes, mi-argentées, ornées d’un motif d’étoile diamanté en panneaux. Plusieurs largeurs, réalisées en paire à vos tailles ; gravure intérieure possible. Carat, largeur et poids sur demande.',
  'Yarısı sarı, yarısı gümüşi, bölmeler hâlinde elmas kesim yıldız desenli alyanslar. Farklı genişliklerde, ölçülerinize göre çift olarak yapılır; iç kısma isim yazdırılabilir. Ayar, genişlik ve ağırlık talep üzerine.',
  'Gustîlkên zewacê, nîv zer û nîv zîvî, bi nexşa stêrkê ya elmas-birrî di qadên cuda de. Bi çend firehiyan, wek cot li gorî pîvanên we tên çêkirin; nivîsandina li hundir gengaz e. Qerat, firehî û giranî li ser daxwazê.'),
('40000000-0000-4000-8000-000000000014', 'uhrenglieder-armband-fuenfreihig', 'GH-1014', '10000000-0000-4000-8000-000000000003', 3, true, true, '{}', '/images/products/collection/uhrenglieder-armband-fuenfreihig.webp',
  'Zweifarbiges Armband mit fünfreihigen Uhrengliedern', 'إسوارة بلونين بوصلات ساعة خماسية', 'Two-tone bracelet with five-row watch links', 'Bracelet bicolore à maillons de montre à cinq rangs', 'Beş sıralı saat halkalı iki renkli bilezik', 'Bazinê du rengî bi xelekên saetê yên pênc rêzî',
  'Armband im Stil eines Uhrenarmbands: fünf Reihen kleiner, abgerundeter Glieder, gelb und silbrig im Wechsel, mit Faltschließe. Karat, Gewicht und Länge auf Anfrage.',
  'إسوارة على طراز سوار الساعة: خمسة صفوف من وصلات صغيرة مدوّرة، بالتناوب بين الأصفر والفضّي، مع قفل قابل للطي. العيار والوزن والطول عند الطلب.',
  'A bracelet in the style of a watch strap: five rows of small rounded links alternating yellow and silvery, with a folding clasp. Karat, weight and length on request.',
  'Bracelet façon bracelet de montre : cinq rangs de petits maillons arrondis alternant jaune et argenté, fermoir déployant. Carat, poids et longueur sur demande.',
  'Saat kayışı tarzında bilezik: sarı ve gümüşi renkte dönüşümlü beş sıra küçük yuvarlak halka, katlanır kilitli. Ayar, ağırlık ve uzunluk talep üzerine.',
  'Bazinek bi şêwaza bendê saetê: pênc rêz xelekên biçûk ên girover, bi dorê zer û zîvî, bi qilfa qatkirî. Qerat, giranî û dirêjahî li ser daxwazê.'),
('40000000-0000-4000-8000-000000000015', 'uhrenglieder-armband-dreireihig', 'GH-1015', '10000000-0000-4000-8000-000000000003', 4, true, true, '{}', '/images/products/collection/uhrenglieder-armband-dreireihig.webp',
  'Zweifarbiges Armband mit dreireihigen Uhrengliedern', 'إسوارة بلونين بوصلات ساعة ثلاثية', 'Two-tone bracelet with three-row watch links', 'Bracelet bicolore à maillons de montre à trois rangs', 'Üç sıralı saat halkalı iki renkli bilezik', 'Bazinê du rengî bi xelekên saetê yên sê rêzî',
  'Kräftiges Armband im Stil eines Uhrenarmbands: drei Reihen halbrunder Glieder, außen gelb, in der Mitte silbrig, mit Faltschließe. Karat, Gewicht und Länge auf Anfrage.',
  'إسوارة عريضة على طراز سوار الساعة: ثلاثة صفوف من وصلات نصف مدوّرة، صفراء على الأطراف وفضّية في الوسط، مع قفل قابل للطي. العيار والوزن والطول عند الطلب.',
  'A bold bracelet in the style of a watch strap: three rows of half-round links, yellow on the outside and silvery in the middle, with a folding clasp. Karat, weight and length on request.',
  'Bracelet affirmé façon bracelet de montre : trois rangs de maillons demi-ronds, jaunes à l’extérieur et argentés au centre, fermoir déployant. Carat, poids et longueur sur demande.',
  'Saat kayışı tarzında kalın bilezik: kenarları sarı, ortası gümüşi üç sıra yarım yuvarlak halka, katlanır kilitli. Ayar, ağırlık ve uzunluk talep üzerine.',
  'Bazinekî qelew bi şêwaza bendê saetê: sê rêz xelekên nîv-girover, li kêlekan zer û li navîn zîvî, bi qilfa qatkirî. Qerat, giranî û dirêjahî li ser daxwazê.');

insert into public.product_images (product_id, image_url, alt_text, sort_order)
select id, cover_image_url, name_de, 0 from public.products
where sku in ('GH-1011','GH-1012','GH-1013','GH-1014','GH-1015');

commit;
