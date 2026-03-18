# DocMan - Dokuman Yonetim Sistemi

Sirket ici dokuman yonetim sistemindeki "dokuman bulunamiyorum", "ayni dokumani tekrar yukluyorum" ve "arama sonuclari karisik" problemlerine cozum olarak gelistirilmis MVP prototip.

## Calistirma

### Gereksinimler
- .NET 10 SDK
- Node.js 18+
- npm

### Backend
```bash
cd backend
dotnet run
```
API: http://localhost:5178

### Frontend
```bash
cd frontend
npm install
npm run dev
```
UI: http://localhost:5173

---

## 1. Problemi Yorumlama

**Problem tanimi:** Kullanicilar mevcut dokuman yonetim sisteminde aradiklari dokumani bulamiyorlar. Bu durum ayni dokumanin tekrar yuklenmesine yol aciyor ve arama sonuclari alakasiz/karisik gorunuyor.

**Kok neden analizi:**
- Arama mekanizmasi muhtemelen sadece dosya adina gore exact match yapiyor
- Dokumanlar metadata (tip, kategori, etiket) ile zenginlestirilmemis
- Kullanicilara "son goruntulenenler" gibi navigasyon kolayliklari saglanmamis
- Duplicate tespiti yapilmadigi icin ayni dosya farkli isimlerle tekrar yukleniyor

**Eksik bilgiler:**
- Mevcut veritabani semasi ve arama algoritmasi
- Kullanici segmentasyonu (hangi departman daha cok sikayetci?)
- Dokuman hacimleri ve ortalama arama sorgu sayisi
- "Bulunamadi" denilen dokumanlarin gercekten var olup olmadigi

**Varsayim sorgulamasi:** "Arama kotu" seklindeki geri bildirim, belki de arama degil kategorizasyon/etiketleme eksikliginden kaynaklaniyordur. Kullanicilar ne aradiklarini bilmiyor olabilir - bu durumda "browse" deneyimini iyilestirmek aramadan daha etkili olabilir.

## 2. Karar ve Tasarim Yaklasimi

**Secilen yaklasim:** .NET 10 Minimal API + React + SQLite

**Neden bu yaklasim?**
- .NET Minimal API: Hizli gelistirme, dusuk karmasiklik, yuksek performans
- SQLite: Ek altyapi gerektirmiyor (kisit), tek dosya veritabani
- React + Vite + Tailwind: Hizli UI gelistirme, modern DX

**Bilerek kabul edilen riskler:**
- SQLite production ortaminda concurrent write limiti vardir (8K kullanici icin dikkat gerekir)
- Full-text search yerine LIKE-based search kullanildi (MVP icin yeterli)
- Authentication implementasyonu MVP'de yok (demo-user sabit kullanici)

**Yapmamayi tercih ettigim seyler:**
- Elasticsearch/Solr entegrasyonu: Ek altyapi kisiti var, 3 ay icinde yatirim yok
- Microservices mimari: Overengineering olur, monolith bu olcekte yeterli
- Real-time notifications: MVP icin gereksiz karmasiklik
- File storage (S3/Azure Blob): MVP'de sadece metadata yonetimi

**MVP kapsamini nasil belirledim?**
En sik geri bildirimleri dogrudan adresleyen 4 ozellige odaklandim:
1. Dokuman listeleme (gorunurluk)
2. Arama + filtreleme (bulunabilirlik)
3. Duplicate tespit (tekrar yuklemeyi azaltma)
4. Son goruntulenenlerin (kisisel navigasyon kolayligi)

### Mimari Diyagram

```
┌─────────────────────────────────────────────┐
│                  Frontend                    │
│            React + Vite + Tailwind           │
│  ┌─────────┐ ┌──────────┐ ┌──────────────┐  │
│  │ Search  │ │ Filters  │ │ Upload Modal │  │
│  │   Bar   │ │  Panel   │ │ (Duplicate   │  │
│  └────┬────┘ └────┬─────┘ │  Detection)  │  │
│       │           │       └──────┬───────┘  │
│  ┌────┴───────────┴──────────────┴───────┐  │
│  │          Document Table + Detail       │  │
│  │          Recent Views + Stats          │  │
│  └───────────────────┬───────────────────┘  │
└──────────────────────┼──────────────────────┘
                       │ HTTP/JSON (axios)
                       │ port 5173 → 5178
┌──────────────────────┼──────────────────────┐
│                  Backend                     │
│          .NET 10 Minimal API                 │
│  ┌───────────────────┴───────────────────┐  │
│  │           API Endpoints               │  │
│  │  GET  /api/documents     (list+search)│  │
│  │  GET  /api/documents/:id (detail)     │  │
│  │  POST /api/documents     (upload)     │  │
│  │  POST /api/documents/duplicate-check  │  │
│  │  GET  /api/documents/recent-views     │  │
│  │  GET  /api/stats                      │  │
│  └───────────────────┬───────────────────┘  │
│                      │ EF Core              │
│  ┌───────────────────┴───────────────────┐  │
│  │            SQLite (docman.db)          │  │
│  │  Documents | DocumentViews            │  │
│  └───────────────────────────────────────┘  │
└──────────────────────────────────────────────┘
```

## 3. Teknik Degerlendirme

### 1. Bu cozum 6 ay sonra neden problem cikarabilir?
- SQLite tek-dosya veritabani oldugu icin concurrent write islemlerinde bottleneck olusabilir
- LIKE-based arama dokuman sayisi arttikca yavaslar (10K+ dokuman)
- Authentication yoklugu: su an tum kullanicilar ayni yetkiye sahip
- Dosya icerikleri indexlenmiyor, sadece metadata araması yapiliyor

### 2. 10.000 kullaniciya olceklendiginde ilk kirilacak nokta neresi olur?
- SQLite write lock'u: Ayni anda birden fazla upload/view kaydi cakisir
- Cozum: PostgreSQL'e gecis veya read replica
- Search performansi: LIKE sorgusu full table scan yapar, index kullanmaz
- Cozum: Full-text search index veya Elasticsearch

### 3. En zayif gordugum teknik karar?
- SQLite secimi. Production ortaminda 8K aktif kullanici icin riskli. Ancak "ek altyapi yatirimi yok" kisiti nedeniyle bilinçli olarak sectim. PostgreSQL'e gecis migration script'i ile 1 gun icinde yapilabilir (EF Core sayesinde).

### 4. Bu cozumde sizi en rahatsiz eden teknik nokta?
- Hash-based duplicate detection sadece birebir ayni dosyalari yakalar. Farkli isimle kaydedilmis ama icerik olarak benzer dokumanlar (ornegin bir Word dosyasinin PDF olarak kaydedilmis hali) tespit edilemez. Gercek bir cozum icin content fingerprinting veya fuzzy matching gerekir.

## 4. Iletisim Bolumu

### Is Birimine Aciklama (teknik olmayan dil)

Dokuman arama ve bulma surecini iyilestiren yeni bir arayuz gelistirdik:

- **Hizli arama:** Dokuman adi, etiketi veya yukleyen kisiye gore aninda arama yapabilirsiniz
- **Filtreleme:** Sozlesme, fatura, teklif gibi tiplere ve departman bazli kategorilere gore filtreleme
- **Tekrar yukleme onleme:** Ayni dosyayi tekrar yuklemeye calistiginizda sistem sizi uyararak mevcut dokumana yonlendirir
- **Son goruntuleneler:** En son baktiginiz dokumanlar kolayca erisilebilir durumda

Bu sayede "dokumanimi bulamiyorum" seklindeki sikayetlerin onemli olcude azalmasini ve gereksiz tekrar yuklemelerin onlenmesini bekliyoruz.

### CTO'ya Teknik Ozet

**Mevcut durum:** MVP olarak .NET 10 Minimal API + React + SQLite ile teslim edildi.

**Teknik borclar:**
- **Veritabani:** SQLite, 8K DAU icin yeterli olsa da write-heavy senaryolarda risk tasir. Orta vadede PostgreSQL'e gecis planlanmali.
- **Arama:** LIKE-based arama MVP icin kabul edilebilir, ancak dokuman hacmi arttikca full-text search (PostgreSQL tsvector veya Elasticsearch) gerekecek.
- **Auth:** Implementasyon yok. Productiona cikmadan OIDC/JWT entegrasyonu sart.
- **File storage:** Dosya icerikleri su an sadece hash olarak saklanıyor. Gercek dosya depolama (Azure Blob / S3) eklenecek.

**Riskler:**
- Response suresi kisitina (400ms) simdilik uyumlu. Ancak dokuman sayisi 10K'yi gectiginde arama sorgulari yavaslar.
- Duplicate detection sadece hash-bazli. Content-similarity icin ek yatirim gerekir.

**Onerilen yol haritas:**
1. (Hemen) Auth entegrasyonu
2. (1 ay) PostgreSQL migration + full-text search
3. (3 ay) Dosya depolama + content indexing
4. (6 ay) Elasticsearch entegrasyonu (gerekirse)
