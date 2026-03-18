# DocMan - Dokuman Yonetim Sistemi

## Kurulum

**Backend**
```bash
cd backend
dotnet run
```

**Frontend**
```bash
cd frontend
npm install
npm run dev
```

Backend http://localhost:5178, frontend http://localhost:5173 uzerinden ayaga kalkar.

---

## 1) Problemi Yorumlama

Kullanicilardan gelen uc sikayet var: dokuman bulamiyorum, ayni seyi tekrar yukluyorum, arama sonuclari karisik. Bunlarin ucunu de ayri ayri dusundugumde aslinda hepsinin altinda ayni sey yatiyor: sistem kullaniciya yeterince rehberlik etmiyor.

Bence kok neden arama algoritmasi degil. Mevcut sistem muhtemelen sadece dosya adina gore arama yapiyor, dokumanlar duzgun kategorize edilmemis ve kullanicilara "daha once su dokumana bakmistin" gibi bir yonlendirme yapilmiyor. Kullanici ararken bulamiyor, bulamayinca "yoktur" deyip tekrar yukluyor, zaman icinde de ayni dokumanin 3-4 kopyasi olusuyor. Bu da arama sonuclarini daha da karisik hale getiriyor. Kotu bir dongu.

Bir de su var: "arama kotu" diyen kullanicinin aslinda ne aradigini bilmeme ihtimali var. Belki de sorun aramadan cok, browse deneyiminin zayif olmasidir. Filtreleme ve kategori bazli gezinme eklenirse, aramayi kullanmadan da istedigi dokumana ulasabilir.

Eksik buldugum bilgiler:
- Mevcut veritabaninda hangi alanlar var? Sadece dosya adi mi tutuluyor yoksa metadata da var mi?
- Kullanicilarin arama sorgulari loglanmis mi? Hangi aramalarda sonuc bulamiyorlar?
- 8.000 kullanicinin departman dagilimi nasil? Belki sorun belirli bir ekipte yogunlasiyor.
- Tekrar yuklenen dokumanlarin orani nedir? Bu gercekten buyuk bir problem mi yoksa birkaç kisinin aliskanligi mi?

---

## 2) Karar ve Tasarim Yaklasimi

**Stack:** .NET 10 Minimal API + React + Vite + Tailwind + SQLite

Bu secimi yapmamin sebebi oldukca pragmatik. Kisitlara baktigimda "veritabani degismeyecek" ve "3 ay ek altyapi yok" deniyor. O zaman elimdeki en hafif secenegi kullanmam lazim. SQLite tek dosya, hicbir sey kurmak gerekmiyor. Backend tarafinda .NET Minimal API ile hizli endpoint'ler yazdim, React tarafinda da Tailwind ile fazla ugrasma gerek olmadan temiz bir UI cikti.

**Bilincli olarak kabul ettigim riskler:**
- SQLite production icin ideal degil. 8K kullanici ayni anda yazma yaparsa sikinti cikarabilir. Ama kisit "ek altyapi yok" dedigine gore bu riski su an tasimak zorundayiz. EF Core kullandigim icin ileride PostgreSQL'e gecis cok kolay.
- Arama tarafinda LIKE kullaniyorum. Full-text search kadar iyi degil ama MVP icin ise yariyor.

**Yapmamayi tercih ettigim seyler:**
- Elasticsearch kurmadim. Guzel olurdu ama "ek altyapi yatirimi yok" kisiti var.
- Authentication eklemedim. Case'de istenmiyordu ve 12 saatlik sure icinde scope'u sisirmek istemedim.
- Dosya depolama yapmadim. Prototipte sadece metadata yonetimi var, dosyalarin kendisi saklanmiyor.
- Microservice mimarisi kurmayi dusunmedim bile. Bu olcekte monolith fazlasiyla yeterli.

**MVP kapsamini soyle belirledim:** Kullanicilarin 3 sikayetini dogrudan adresleyen en az sey ne? Listeleme (gorunurluk), arama + filtre (bulunabilirlik), duplicate tespiti (tekrar yuklemeyi azaltma), son goruntuleneler (kisisel navigasyon). Bu dordunun disina cikmayi gerekli gormedim.

### Mimari

```
┌──────────────────────────────────┐
│           Frontend               │
│      React + Vite + Tailwind     │
│                                  │
│  Arama - Filtre - Liste - Detay  │
│  Upload Modal - Son Goruntulemen │
└───────────────┬──────────────────┘
                │ HTTP/JSON
┌───────────────┴──────────────────┐
│           Backend                │
│      .NET 10 Minimal API         │
│                                  │
│  GET  /api/documents      (liste)│
│  GET  /api/documents/:id (detay) │
│  POST /api/documents    (upload) │
│  POST /api/documents/duplicate-  │
│       check                      │
│  GET  /api/documents/recent-     │
│       views                      │
│  GET  /api/stats                 │
│                                  │
│         EF Core + SQLite         │
└──────────────────────────────────┘
```

---

## 3) Calisan Prototip

Uygulamayi calistirdigimda seed data ile 25 ornek dokuman geliyor (sozlesme, teklif, fatura karisik).

**Dokuman listeleme:** Ana sayfada tum dokumanlar sayfalanmis sekilde listeleniyor. Her birinin tipi, kategorisi, boyutu, yukleme tarihi ve goruntulenme sayisi gorunuyor.

**Arama ve filtreleme:** Ust tarafta bir arama cubugu var. Dokuman adi, etiket veya yukleyen kisiye gore aradiginda 300ms debounce ile aninda sonuc donuyor. Altinda tip (sozlesme/teklif/fatura/diger) ve kategori (satis/finans/hukuk vs.) icin dropdown filtreler var. Birlikte de calisiyorlar.

**Kullaniciya geri bildirim:** Sonuc bulunamadiginda "Dokuman bulunamadi - arama kriterlerinizi degistirmeyi deneyin" mesaji cikiyor. Yukleme basariliysa yesil onay, hata varsa kirmizi uyari gorunuyor. Sayfa yukenirken spinner doner.

**Duplicate mekanizmasi:** Dosya yuklerken SHA-256 hash hesaplaniyor. Ayni hash'e sahip bir dosya varsa 409 donuyor ve "Bu dosya daha once yuklenmis, mevcut dokumani kullanabilirsiniz" uyarisi cikiyor. Mevcut dokumanin adi ve kim tarafindan yuklendigi de gosteriliyor.

Ek olarak sol sidebar'da "Son Goruntuleneler" paneli var. Kullanici bir dokumana her tikladiginda kayit duser ve sonraki girisinde hizlica erisebilir. Bu ozellik case'de istenmiyordu ama kullanicilarin "bulamiyorum" sikayetine dogrudan yardimci olacagini dusundum.

---

## 4) Teknik Degerlendirme

**1. Bu cozum 6 ay sonra neden problem cikarabilir?**

SQLite concurrent write'larda sorun cikarabilir, LIKE-based arama dokuman sayisi arttikca yavaslar ve authentication olmadigi icin yetkilendirme sifir.

**2. 10.000 kullaniciya olceklendiginde ilk kirilacak nokta?**

SQLite write lock. Ayni anda upload + view kaydi yazmaya calisan istekler kuyrukta beklemeye baslar. Cozum PostgreSQL'e gecmek, EF Core kullandigim icin migration yarim gunluk is.

**3. En zayif teknik karar?**

SQLite'i secmis olmam. Bilincli bir tercihti cunku "altyapi yatirimi yok" kisiti vardi ama production'da 8K kullaniciyla risk tasir.

**4. En rahatsiz eden teknik nokta?**

Duplicate detection sadece birebir ayni dosyalari yakaliyor. Birisi Word'de duzenleme yapip tekrar yuklerse farkli hash uretecegi icin tespit edemiyorum. Gercek cozum icin content similarity veya fuzzy matching lazim.

---

## 5) Iletisim

### Is Birimine Aciklama

Dokuman sisteminde arama ve bulma konusundaki sikayetlere yonelik iyilestirmeler yaptik.

Artik bir dokumani ararken sadece dosya adina degil, etiketine, kategorisine ve yukleyen kisiye gore de arama yapilabiliyor. Sozlesme, fatura gibi tiplere ve departmana gore filtreleme de mumkun.

En onemli degisikliklerden biri: ayni dosyayi tekrar yuklemeye calistiginizda sistem bunu fark edip sizi mevcut dokumana yonlendiriyor. Boylece gereksiz kopyalar olusmuyor.

Ek olarak son baktginiz dokumanlar sol tarafta listeleniyor. Dun baktiginiz bir sozlesmeye bugun tek tikla ulasabilirsiniz.

### CTO'ya Teknik Ozet

MVP olarak .NET 10 + React + SQLite ile teslim ettim. Prototip calisir durumda ama production'a cikmadan once birkac sey yapilmali:

- **Auth yok.** OIDC/JWT entegrasyonu sart. Su an herkes her seyi gorebiliyor.
- **SQLite riskli.** 8K DAU icin simdilik idare eder ama write-heavy senaryoda kilit sorunu cikar. Orta vadede PostgreSQL'e gecilmeli. EF Core kullandigimiz icin kod degisikligi minimal.
- **Arama basit.** LIKE sorgusu 10K+ dokumanda yavaslar. Ilk adim SQLite FTS5, sonra ihtiyaca gore PostgreSQL full-text veya Elasticsearch dusunulebilir.
- **Dosya depolama yok.** Su an sadece metadata tutuluyor. Gercek dosya icin object storage (S3/Azure Blob) lazim.
- **Duplicate tespiti hash-bazli.** Ayni icerik farkli formatta yuklenirse yakalayamiyor. Ileri seviye icin content fingerprinting gerekir.

Teknik borc farkindayim, bilerek bu kapsamda tuttum. Oncelik sirasi: auth > db migration > arama iyilestirme.
