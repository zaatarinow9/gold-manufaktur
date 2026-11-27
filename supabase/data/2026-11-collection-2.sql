-- Second batch of November 2026: four jewellery sets and wedding rings, in
-- the existing categories "schmucksets" and "eheringe-trauringe".
-- Inserted inactive; activate once the images under
-- public/images/products/collection are live:
--   update public.products set is_active = true, updated_at = now()
--     where sku in ('GH-1006','GH-1007','GH-1008','GH-1009','GH-1010');

begin;

insert into public.products (id, slug, sku, category_id, sort_order, is_active, is_featured, tags, cover_image_url,
  name_de, name_ar, name_en, name_fr, name_tr, name_ku,
  description_de, description_ar, description_en, description_fr, description_tr, description_ku)
values
('40000000-0000-4000-8000-000000000006', 'garnitur-raute-olive', 'GH-1006', '10000000-0000-4000-8000-000000000001', 1, false, true, '{}', '/images/products/collection/garnitur-raute-olive.webp',
  'Garnituren „Raute“ und „Olive“', 'طقم المعيّن وطقم الزيتونة', '“Diamond” and “Olive” sets', 'Parures « Losange » et « Olive »', '“Baklava” ve “Zeytin” setleri', 'Setên “Rombus” û “Zeytûn”',
  'Zwei Garnituren aus Halskette, Armband und Ohrhängern. „Raute“ verbindet glänzende Rauten mit durchbrochenen Quadraten, „Olive“ matte und filigrane ovale Glieder, die zur Mitte hin größer werden. Karat, Gewicht und Länge auf Anfrage.',
  'طقمان، كل طقم فيه سنسال وإسوارة وحلق. طقم المعيّن يجمع معيّنات لامعة مع مربعات مخرّمة، وطقم الزيتونة حبّات بيضوية مطفية ومخرّمة تكبر باتجاه الوسط. العيار والوزن والطول عند الطلب.',
  'Two sets of necklace, bracelet and drop earrings. “Diamond” pairs polished diamond shapes with openwork squares; “Olive” has matte and filigree oval links that grow towards the centre. Karat, weight and length on request.',
  'Deux parures composées d’un collier, d’un bracelet et de pendants d’oreilles. « Losange » associe losanges polis et carrés ajourés ; « Olive » des maillons ovales mats et filigranés qui grandissent vers le centre. Carat, poids et longueur sur demande.',
  'Kolye, bilezik ve sallantılı küpeden oluşan iki set. “Baklava” parlak baklavaları ajurlu karelerle birleştirir; “Zeytin” ise ortaya doğru büyüyen mat ve filigran oval halkalardan oluşur. Ayar, ağırlık ve uzunluk talep üzerine.',
  'Du set ji gerdenî, bazin û guharan. “Rombus” rombusên biriqandî bi çargoşeyên qulkirî re dike yek; “Zeytûn” xelekên oval ên mat û fîlîgran in ku ber bi navînê ve mezin dibin. Qerat, giranî û dirêjahî li ser daxwazê.'),
('40000000-0000-4000-8000-000000000007', 'garnitur-blatt-schmetterling', 'GH-1007', '10000000-0000-4000-8000-000000000001', 2, false, true, '{}', '/images/products/collection/garnitur-blatt-schmetterling.webp',
  'Garnituren „Blatt“ und „Schmetterling“', 'طقم الورق وطقم الفراشة', '“Leaf” and “Butterfly” sets', 'Parures « Feuille » et « Papillon »', '“Yaprak” ve “Kelebek” setleri', 'Setên “Pel” û “Perperok”',
  'Vierteilige Garnituren aus Halskette, Ohrhängern, Ring und Armband. „Blatt“ mit fein ziselierten Blättern in V-Form, „Schmetterling“ mit filigranem Falter und Quaste an der Panzerkette. Karat, Gewicht und Größe auf Anfrage.',
  'أطقم من أربع قطع: سنسال وحلق وخاتم وإسوارة. طقم الورق بأوراق منقوشة بدقة على شكل V، وطقم الفراشة بفراشة فيليغري وشرّابة على جنزير. العيار والوزن والقياس عند الطلب.',
  'Four-piece sets of necklace, drop earrings, ring and bracelet. “Leaf” with finely chased leaves in a V shape, “Butterfly” with a filigree butterfly and tassel on a curb chain. Karat, weight and size on request.',
  'Parures de quatre pièces : collier, pendants d’oreilles, bague et bracelet. « Feuille » aux feuilles finement ciselées en V, « Papillon » au papillon filigrané et pompon sur chaîne gourmette. Carat, poids et taille sur demande.',
  'Kolye, sallantılı küpe, yüzük ve bilezikten oluşan dörtlü setler. “Yaprak” V şeklinde ince işlenmiş yapraklarla, “Kelebek” gurmet zincir üzerinde filigran kelebek ve püskülle. Ayar, ağırlık ve ölçü talep üzerine.',
  'Setên çar perçeyî ji gerdenî, guhar, gustîlk û bazin. “Pel” bi pelên hûr xemilandî bi şiklê V, “Perperok” bi perperokeke fîlîgran û gulikekê li ser zincîra gurmet. Qerat, giranî û pîvan li ser daxwazê.'),
('40000000-0000-4000-8000-000000000008', 'filigran-garnituren-tropfen-bluete', 'GH-1008', '10000000-0000-4000-8000-000000000001', 3, false, true, '{}', '/images/products/collection/filigran-garnituren-tropfen-bluete.webp',
  'Filigran-Garnituren „Tropfen“, „Blatt“ und „Blüte“', 'أطقم فيليغري: النقطة والورقة والوردة', 'Filigree sets “Drop”, “Leaf” and “Blossom”', 'Parures filigrane « Goutte », « Feuille » et « Fleur »', 'Filigran setler: “Damla”, “Yaprak” ve “Çiçek”', 'Setên fîlîgran: “Dilop”, “Pel” û “Gul”',
  'Drei Garnituren aus Halskette und Ohrhängern in feiner Filigranarbeit: tropfenförmige Glieder als Y-Kette, ein Kranz aus Blättern zwischen Goldkugeln und eine Kette aus durchbrochenen Blüten. Passende Ringe erhältlich. Karat, Gewicht und Länge auf Anfrage.',
  'ثلاثة أطقم سنسال وحلق بشغل فيليغري ناعم: حبّات على شكل نقطة بتصميم Y، وطوق أوراق بين كرات ذهبية، وسنسال من ورود مخرّمة. يتوفر خواتم مطابقة. العيار والوزن والطول عند الطلب.',
  'Three sets of necklace and drop earrings in fine filigree: teardrop links as a Y necklace, a wreath of leaves between gold beads, and a chain of openwork blossoms. Matching rings available. Karat, weight and length on request.',
  'Trois parures collier et pendants d’oreilles en filigrane fin : maillons en goutte formant un collier en Y, une guirlande de feuilles entre des perles d’or et une chaîne de fleurs ajourées. Bagues assorties disponibles. Carat, poids et longueur sur demande.',
  'İnce filigran işçilikli üç kolye ve küpe seti: Y kolye şeklinde damla halkalar, altın toplar arasında yaprak dizisi ve ajurlu çiçeklerden bir kolye. Uyumlu yüzükler mevcut. Ayar, ağırlık ve uzunluk talep üzerine.',
  'Sê set ji gerdenî û guharan bi fîlîgrana zirav: xelekên bi şiklê dilopê wek gerdeniya Y, rêzek pel di navbera gogên zêr de û zincîreke ji gulên qulkirî. Gustîlkên lihevhatî jî hene. Qerat, giranî û dirêjahî li ser daxwazê.'),
('40000000-0000-4000-8000-000000000009', 'garnituren-raute-kugel-stern', 'GH-1009', '10000000-0000-4000-8000-000000000001', 4, false, true, '{}', '/images/products/collection/garnituren-raute-kugel-stern.webp',
  'Garnituren „Raute“, „Kugel“ und „Stern“', 'أطقم المعيّن والكرة والنجمة', 'Sets “Diamond”, “Bead” and “Star”', 'Parures « Losange », « Boule » et « Étoile »', '“Baklava”, “Top” ve “Yıldız” setleri', 'Setên “Rombus”, “Gog” û “Stêrk”',
  'Drei dreiteilige Garnituren aus Halskette, Ohrhängern und Ring: durchbrochene Rauten, die zur Mitte hin wachsen, matte und gepunzte Goldkugeln sowie eine Kette aus sternförmigen Blüten. Karat, Gewicht und Länge auf Anfrage.',
  'ثلاثة أطقم من ثلاث قطع: سنسال وحلق وخاتم. معيّنات مخرّمة تكبر نحو الوسط، وكرات ذهب مطفية ومنقوشة، وسنسال من ورود على شكل نجمة. العيار والوزن والطول عند الطلب.',
  'Three three-piece sets of necklace, drop earrings and ring: openwork diamond shapes that grow towards the centre, matte and punched gold beads, and a chain of star-shaped blossoms. Karat, weight and length on request.',
  'Trois parures de trois pièces : collier, pendants d’oreilles et bague. Losanges ajourés qui grandissent vers le centre, perles d’or mates et poinçonnées, et chaîne de fleurs en étoile. Carat, poids et longueur sur demande.',
  'Kolye, küpe ve yüzükten oluşan üç adet üçlü set: ortaya doğru büyüyen ajurlu baklavalar, mat ve zımbalı altın toplar ve yıldız biçimli çiçeklerden bir kolye. Ayar, ağırlık ve uzunluk talep üzerine.',
  'Sê setên sê perçeyî ji gerdenî, guhar û gustîlkê: rombusên qulkirî yên ku ber bi navînê ve mezin dibin, gogên zêr ên mat û nexşandî, û zincîreke ji gulên bi şiklê stêrkê. Qerat, giranî û dirêjahî li ser daxwazê.'),
('40000000-0000-4000-8000-000000000010', 'bicolor-eheringe', 'GH-1010', '10000000-0000-4000-8000-000000000008', 1, false, true, '{}', '/images/products/collection/bicolor-eheringe.webp',
  'Zweifarbige Eheringe mit diamantierter Mitte', 'محابس زواج بلونين مع وسط محفور', 'Two-tone wedding rings with diamond-cut centre', 'Alliances bicolores au centre diamanté', 'Ortası elmas kesim iki renkli alyanslar', 'Gustîlkên zewacê yên du rengî bi navîna elmas-birrî',
  'Eheringe mit polierten gelbgoldenen Rändern und silbrig glänzender, diamantierter Mittelbahn. Als Paar in Ihren Ringgrößen gefertigt; eine Gravur innen ist möglich. Karat, Breite und Gewicht auf Anfrage.',
  'محابس زواج بأطراف ذهبية صفراء لامعة ووسط فضّي اللون محفور بقصّة الألماس. تُصنع كزوج على قياساتكم مع إمكانية الحفر من الداخل. العيار والعرض والوزن عند الطلب.',
  'Wedding rings with polished yellow-gold edges and a bright, silvery diamond-cut centre band. Made as a pair in your ring sizes; engraving inside is possible. Karat, width and weight on request.',
  'Alliances aux bords en or jaune poli et à la bande centrale argentée, taillée diamant. Réalisées en paire à vos tailles, gravure intérieure possible. Carat, largeur et poids sur demande.',
  'Parlak sarı altın kenarlı ve gümüşi, elmas kesim orta bantlı alyanslar. Ölçülerinize göre çift olarak yapılır; iç kısma isim yazdırılabilir. Ayar, genişlik ve ağırlık talep üzerine.',
  'Gustîlkên zewacê bi keviyên zêrê zer ên biriqandî û rêzeke navîn a zîvî ya elmas-birrî. Wek cot li gorî pîvanên we tên çêkirin; nivîsandina li hundir gengaz e. Qerat, firehî û giranî li ser daxwazê.');

insert into public.product_images (product_id, image_url, alt_text, sort_order)
select id, cover_image_url, name_de, 0 from public.products
where sku in ('GH-1006','GH-1007','GH-1008','GH-1009','GH-1010');

commit;
