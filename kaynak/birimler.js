// Asker, düşman ve özel güç değerleri.
// vurus: saniye, guc: vuruş başına hasar, menzil: birim uzaklık
export const ASKER = {
  kilic:     { ad: 'Kılıçlı', tanim: 'Yakına gelen düşmana sert vurur.', guc: 2.6, vurus: .6, menzil: 5.5, yakin: 1 },
  okcu:      { ad: 'Okçu', tanim: 'Uzaktan ok atar.', guc: 1, vurus: .5, menzil: 27, mermi: 'ok' },
  kalkan:    { ad: 'Kalkanlı', tanim: 'Orduya gelen hasarı azaltır.', guc: 1.3, vurus: .7, menzil: 4.5, yakin: 1 },
  buyucu:    { ad: 'Büyücü', tanim: 'Alan hasarı verir.', guc: 3, vurus: 1.5, menzil: 22, mermi: 'buyu', alan: 1.9 },
  sifaci:    { ad: 'Şifacı', tanim: 'Yaralı askerleri iyileştirir.', guc: .8, vurus: 1.2, menzil: 18, mermi: 'isik', sifa: .9 },
  suvari:    { ad: 'Süvari', tanim: 'Şerit boyunca hızla hücum eder.', guc: 9, vurus: 3.6, menzil: 15, hucum: 1 },
  bombaci:   { ad: 'Bombacı', tanim: 'Kalabalıklara patlayıcı atar.', guc: 6, vurus: 2.4, menzil: 17, mermi: 'bomba', alan: 2.5 },
  buzokcu:   { ad: 'Buz Okçusu', tanim: 'Vurduğu düşmanı yavaşlatır.', guc: 1.5, vurus: .5, menzil: 28, mermi: 'buzok', etki: 'yavas', ozel: 10 },
  orman:     { ad: 'Orman Büyücüsü', tanim: 'Düşmanı yere sabitler.', guc: 4.5, vurus: 1.6, menzil: 23, mermi: 'yaprak', alan: 1.4, etki: 'sabit', ozel: 20 },
  zehirokcu: { ad: 'Zehirli Okçu', tanim: 'Süreli zehir hasarı verir.', guc: 1.4, vurus: .5, menzil: 28, mermi: 'zehirok', etki: 'zehir', ozel: 30 },
  avci:      { ad: 'Ejderha Avcısı', tanim: 'Büyük düşmanlara üç kat hasar verir.', guc: 3.4, vurus: 1, menzil: 30, mermi: 'mizrak', buyuk: 3, ozel: 40 },
  imparator: { ad: 'İmparator', tanim: 'Şeritteki herkese karanlık dalga gönderir.', guc: 14, vurus: 1.7, menzil: 26, mermi: 'karanlik', delici: 1, ozel: 50 },
};
// dav: kos | hucum | menzil | uc
export const DUSMAN = {
  asker:    { ad: 'Akıncı', can: 4, hasar: 5, hiz: 2.2 },
  kurt:     { ad: 'Kar kurdu', can: 3, hasar: 4, hiz: 5.6 },
  kalkanli: { ad: 'Kalkanlı', can: 5, kalkan: 6, hasar: 6, hiz: 1.8 },
  goblin:   { ad: 'Goblin', can: 3, hasar: 4, hiz: 3.6 },
  orumcek:  { ad: 'Dev örümcek', can: 7, hasar: 6, hiz: 2.6, ag: 1 },
  saman:    { ad: 'Orman büyücüsü', can: 9, hasar: 6, hiz: 2, dav: 'menzil', is: 'iyilestir' },
  iskelet:  { ad: 'İskelet', can: 4, hasar: 5, hiz: 2.8, gomulu: 1 },
  akrep:    { ad: 'Akrep', can: 4, hasar: 6, hiz: 4.8, zehir: 1 },
  mumya:    { ad: 'Mumya', can: 6, hasar: 6, hiz: 1.7, dirilis: 1 },
  atli:     { ad: 'Çöl süvarisi', can: 9, hasar: 11, hiz: 9.5, dav: 'hucum' },
  muhafiz:  { ad: 'Firavun muhafızı', can: 16, kalkan: 8, hasar: 14, hiz: 1.6, agir: 1 },
  cadi:     { ad: 'Kum büyücüsü', can: 14, hasar: 8, hiz: 2, dav: 'menzil', is: 'ates' },
  ates:     { ad: 'Ateş elementali', can: 6, hasar: 7, hiz: 3 },
  patlayan: { ad: 'Patlayıcı', can: 4, hasar: 16, hiz: 4, patlar: 1 },
  demir:    { ad: 'Demir muhafız', can: 26, hasar: 18, hiz: 1.4, zirh: .35, agir: 1, buyuk: 1 },
  ejder:    { ad: 'Küçük ejderha', can: 6, hasar: 8, hiz: 4, dav: 'uc', ucar: 1, buyuk: 1 },
  golge:    { ad: 'Gölge savaşçısı', can: 7, hasar: 8, hiz: 4.2 },
  hayalet:  { ad: 'Hayalet', can: 6, hasar: 7, hiz: 2.4, gizli: 1 },
  olum:     { ad: 'Ölüm büyücüsü', can: 16, hasar: 8, hiz: 2, dav: 'menzil', is: 'dirilt' },
  sovalye:  { ad: 'Kara şövalye', can: 15, hasar: 15, hiz: 9, dav: 'hucum', zirh: .25 },
  fidan:    { ad: 'Ağaç yaratığı', can: 5, hasar: 5, hiz: 2.4 },
  buzmuhafiz: { ad: 'Buz muhafızı', can: 12, hasar: 9, hiz: 1.8, agir: 1 },
  komutan1: { ad: 'Balta Komutanı', can: 150, hasar: 20, hiz: 1.8, agir: 1, buyuk: 1, elit: 1 },
  komutan2: { ad: 'Mızrak Komutanı', can: 170, hasar: 22, hiz: 2, agir: 1, buyuk: 1, elit: 1, zirh: .15 },
  komutan3: { ad: 'Büyü Komutanı', can: 170, hasar: 20, hiz: 1.6, dav: 'menzil', is: 'ates', buyuk: 1, elit: 1 },
};
export const GUC = {
  okyagmuru: { ad: 'Ok Yağmuru', tanim: 'Öndeki alana yüzlerce ok düşer.', bekleme: 14, enerji: 30 },
  meteor:    { ad: 'Meteor', tanim: 'Geniş alana yüksek hasar verir.', bekleme: 20, enerji: 45 },
  kalkan:    { ad: 'Koruyucu Kalkan', tanim: 'Orduyu 5 saniye korur.', bekleme: 20, enerji: 35 },
  dondurma:  { ad: 'Dondurma', tanim: 'Düşmanları 3 saniye durdurur.', bekleme: 18, enerji: 35 },
  takviye:   { ad: 'Takviye', tanim: 'Savaş alanına ek asker gönderir.', bekleme: 24, enerji: 40 },
  sifa:      { ad: 'Şifa', tanim: 'Yaraları sarar, düşenlerin bir kısmını ayağa kaldırır.', bekleme: 22, enerji: 35 },
};
export const BOSS = {
  buzkral:   { ad: 'Buz Kralı', odul: 'buzokcu', asamalar: [.5, .25], z: -12 },
  agac:      { ad: 'Kadim Ağaç Devi', odul: 'orman', asamalar: [.66, .33], z: -13 },
  akrepimp:  { ad: 'Akrep İmparatoru', odul: 'zehirokcu', asamalar: [.66, .33], z: -12 },
  lavejder:  { ad: 'Lav Ejderhası', odul: 'avci', asamalar: [.7, .4], z: -13 },
  imparator: { ad: 'Ölümsüz İmparator', odul: 'imparator', asamalar: [.75, .5, .25], z: -12 },
};
