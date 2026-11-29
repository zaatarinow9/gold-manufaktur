-- The shop's category list from November 2026: exactly these 13 categories.
-- Rows that match an old category are reused (their products stay linked);
-- every other old category is retired (deleted_at). Run once.

begin;

-- 1. The 13 categories: reuse old rows where they fit, insert the rest.
with wanted (id, slug, sort_order, name_de, name_ar, name_en, name_fr, name_tr, name_ku,
             description_de, description_ar, description_en, description_fr, description_tr, description_ku) as (
  values
  ('10000000-0000-4000-8000-000000000008'::uuid, 'eheringe', 1,
    'Eheringe', 'محابس', 'Wedding rings', 'Alliances', 'Alyanslar', 'Gustîlkên zewacê',
    'Trauringe als Paar, auf Wunsch mit Gravur', 'محابس زواج كزوج مع إمكانية الحفر', 'Wedding bands as a pair, engraving on request', 'Alliances en paire, gravure sur demande', 'Çift alyanslar, isteğe göre isim yazılı', 'Gustîlkên zewacê wek cot, li ser daxwazê bi nivîs'),
  ('10000000-0000-4000-8000-000000000007'::uuid, 'ringe', 2,
    'Ringe', 'خواتم', 'Rings', 'Bagues', 'Yüzükler', 'Gustîlk',
    'Damenringe für jeden Tag und besondere Anlässe', 'خواتم للاستعمال اليومي وللمناسبات', 'Rings for every day and special occasions', 'Bagues pour tous les jours et les grandes occasions', 'Günlük ve özel günler için yüzükler', 'Gustîlk ji bo her roj û bûyerên taybet'),
  ('10000000-0000-4000-8000-000000000004'::uuid, 'armreifen', 3,
    'Armreifen', 'أساور', 'Bangles', 'Joncs', 'Kelepçe bilezikler', 'Bazinên hişk',
    'Feste Armreifen, einzeln oder als Satz', 'أساور صب مفردة أو طقم', 'Solid bangles, single or as a set', 'Joncs rigides, seuls ou en lot', 'Tek veya takım hâlinde kelepçe bilezikler', 'Bazinên hişk, yek bi yek an wek set'),
  ('10000000-0000-4000-8000-000000000003'::uuid, 'armbaender', 4,
    'Armbänder', 'أساور متحركة', 'Bracelets', 'Bracelets souples', 'Zincir bileklikler', 'Bazinên xelekî',
    'Bewegliche Glieder- und Bettelarmbänder', 'أساور بوصلات متحركة وتعاليق', 'Flexible link and charm bracelets', 'Bracelets à maillons et à breloques', 'Hareketli halkalı ve sallantılı bileklikler', 'Bazinên bi xelekên tevger û xemlên daliqandî'),
  ('30000000-0000-4000-8000-000000000001'::uuid, 'colliers-halsketten', 5,
    'Colliers & Halsketten', 'عقود وقلادات', 'Necklaces & chains', 'Colliers et chaînes', 'Kolyeler ve zincirler', 'Gerdenî û zincîr',
    'Von der feinen Kette bis zum Münzcollier', 'من السنسال الناعم حتى طوق الليرات', 'From fine chains to coin necklaces', 'De la chaîne fine au collier de pièces', 'İnce zincirden sikke kolyeye', 'Ji zincîra zirav heta gerdeniya pereyan'),
  ('10000000-0000-4000-8000-000000000002'::uuid, 'ohrringe', 6,
    'Ohrringe', 'حلق', 'Earrings', 'Boucles d’oreilles', 'Küpeler', 'Guhar',
    'Stecker, Creolen und Ohrhänger', 'حلق صغير وحلقات وحلق متدلي', 'Studs, hoops and drop earrings', 'Puces, créoles et pendants', 'Çivi, halka ve sallantılı küpeler', 'Guharên biçûk, xelek û daliqandî'),
  ('10000000-0000-4000-8000-000000000001'::uuid, 'goldschmuck-sets', 7,
    'Goldschmuck-Sets', 'أطقم الذهب', 'Gold jewellery sets', 'Parures en or', 'Altın takı setleri', 'Setên xemlên zêr',
    'Kette, Ohrringe, Armband und Ring aufeinander abgestimmt', 'سنسال وحلق وإسوارة وخاتم بتصميم واحد', 'Necklace, earrings, bracelet and ring in one design', 'Collier, boucles, bracelet et bague assortis', 'Kolye, küpe, bilezik ve yüzük uyumlu tasarım', 'Gerdenî, guhar, bazin û gustîlk bi yek şêwazê'),
  ('10000000-0000-4000-8000-000000000005'::uuid, 'anhaenger', 8,
    'Anhänger', 'التعاليق', 'Pendants', 'Pendentifs', 'Kolye uçları', 'Daliqok',
    'Anhänger für Kette und Armband', 'تعاليق للسنسال والإسوارة', 'Pendants for chains and bracelets', 'Pendentifs pour chaînes et bracelets', 'Zincir ve bilezik için uçlar', 'Daliqok ji bo zincîr û bazinan'),
  ('30000000-0000-4000-8000-000000000101'::uuid, 'hijabs-schals', 9,
    'Hijabs & Schals', 'المحجبات والشالات', 'Hijab & shawl jewellery', 'Bijoux pour hijab et châle', 'Eşarp ve şal takıları', 'Xemlên hîcab û şalê',
    'Schmuck für Hijab und Schal', 'مجوهرات للحجاب والشال', 'Jewellery for hijab and shawl', 'Bijoux pour hijab et châle', 'Eşarp ve şal için takılar', 'Xemil ji bo hîcab û şalê'),
  ('30000000-0000-4000-8000-000000000102'::uuid, 'kinderschmuck', 10,
    'Kinderschmuck', 'قسم الأطفال', 'Children’s jewellery', 'Bijoux pour enfants', 'Çocuk takıları', 'Xemlên zarokan',
    'Ohrringe, Armbänder und Anhänger für Kinder', 'حلق وأساور وتعاليق للأطفال', 'Earrings, bracelets and pendants for children', 'Boucles, bracelets et pendentifs pour enfants', 'Çocuklar için küpe, bilezik ve uçlar', 'Guhar, bazin û daliqok ji bo zarokan'),
  ('10000000-0000-4000-8000-000000000017'::uuid, 'goldbarren-goldmuenzen', 11,
    'Goldbarren & Goldmünzen', 'السبائك والليرات', 'Gold bars & coins', 'Lingots et pièces d’or', 'Külçe ve sikke altın', 'Ingot û pereyên zêr',
    'Barren, Unzen und Goldmünzen als Wertanlage', 'سبائك وأونصات وليرات ذهب للادخار', 'Bars, ounces and gold coins as an investment', 'Lingots, onces et pièces d’or pour investir', 'Yatırım için külçe, ons ve sikke', 'Ingot, ons û pereyên zêr ji bo veberhênanê'),
  ('30000000-0000-4000-8000-000000000103'::uuid, 'silberschmuck', 12,
    'Silberschmuck', 'الفضة', 'Silver jewellery', 'Bijoux en argent', 'Gümüş takılar', 'Xemlên zîv',
    'Schmuck aus Silber', 'مجوهرات من الفضة', 'Jewellery in silver', 'Bijoux en argent', 'Gümüş takılar', 'Xemlên ji zîv'),
  ('10000000-0000-4000-8000-000000000006'::uuid, 'schmuck-nach-wunsch', 13,
    'Schmuck nach Wunsch', 'تفصيل حسب الطلب', 'Made to order', 'Sur mesure', 'Kişiye özel', 'Li gorî daxwazê',
    'Namen, Gravuren und eigene Entwürfe', 'أسماء ونقش وتصاميم خاصة', 'Names, engravings and your own designs', 'Prénoms, gravures et créations personnelles', 'İsim, yazı ve size özel tasarımlar', 'Nav, nivîs û sêwiranên taybet')
)
insert into public.categories as c (id, slug, sort_order, is_active, image_url, deleted_at,
  name_de, name_ar, name_en, name_fr, name_tr, name_ku,
  description_de, description_ar, description_en, description_fr, description_tr, description_ku)
select id, slug, sort_order, true, null, null,
  name_de, name_ar, name_en, name_fr, name_tr, name_ku,
  description_de, description_ar, description_en, description_fr, description_tr, description_ku
from wanted
on conflict (id) do update set
  slug = excluded.slug, sort_order = excluded.sort_order, is_active = true, image_url = null, deleted_at = null,
  name_de = excluded.name_de, name_ar = excluded.name_ar, name_en = excluded.name_en,
  name_fr = excluded.name_fr, name_tr = excluded.name_tr, name_ku = excluded.name_ku,
  description_de = excluded.description_de, description_ar = excluded.description_ar, description_en = excluded.description_en,
  description_fr = excluded.description_fr, description_tr = excluded.description_tr, description_ku = excluded.description_ku,
  updated_at = now();

-- 2. Necklaces from the two retired necklace categories move to "Colliers & Halsketten".
update public.products set category_id = '30000000-0000-4000-8000-000000000001', updated_at = now()
where category_id in ('30000000-0000-4000-8000-000000000002', '30000000-0000-4000-8000-000000000003');

-- 3. Retire every category that is not one of the 13.
update public.categories set is_active = false, deleted_at = now(), updated_at = now()
where deleted_at is null and id not in (
  '10000000-0000-4000-8000-000000000008', '10000000-0000-4000-8000-000000000007',
  '10000000-0000-4000-8000-000000000004', '10000000-0000-4000-8000-000000000003',
  '30000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000002',
  '10000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000005',
  '30000000-0000-4000-8000-000000000101', '30000000-0000-4000-8000-000000000102',
  '10000000-0000-4000-8000-000000000017', '30000000-0000-4000-8000-000000000103',
  '10000000-0000-4000-8000-000000000006');

commit;
