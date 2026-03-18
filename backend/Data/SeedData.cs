using System.Security.Cryptography;
using System.Text;
using DocManApi.Models;

namespace DocManApi.Data;

public static class SeedData
{
    public static void Initialize(AppDbContext context)
    {
        if (context.Documents.Any()) return;

        var users = new[] { "ahmet.yilmaz", "ayse.demir", "mehmet.kaya", "fatma.celik", "ali.ozturk" };
        var rng = new Random(42);

        var docs = new List<(string name, string type, string category, string tags)>
        {
            ("ABC Ltd. Hizmet Sozlesmesi 2024", "sozlesme", "satis", "abc,hizmet,2024"),
            ("XYZ A.S. Tedarik Sozlesmesi", "sozlesme", "satin-alma", "xyz,tedarik"),
            ("Personel Gizlilik Sozlesmesi Sablonu", "sozlesme", "insan-kaynaklari", "personel,gizlilik,sablon"),
            ("DEF Corp Lisans Sozlesmesi v2", "sozlesme", "hukuk", "def,lisans,v2"),
            ("ABC Ltd. Hizmet Sozlesmesi 2023", "sozlesme", "satis", "abc,hizmet,2023"),
            ("GHI Danismanlik Sozlesmesi", "sozlesme", "satis", "ghi,danismanlik"),
            ("Yillik Bakim Sozlesmesi - Sunucu", "sozlesme", "satin-alma", "bakim,sunucu,yillik"),

            ("Web Sitesi Yenileme Teklifi - Q1 2024", "teklif", "satis", "web,yenileme,q1"),
            ("Bulut Altyapi Gecis Teklifi", "teklif", "satin-alma", "bulut,altyapi,gecis"),
            ("Egitim Paketi Teklifi - IK", "teklif", "insan-kaynaklari", "egitim,ik"),
            ("Mobil Uygulama Gelistirme Teklifi", "teklif", "satis", "mobil,uygulama"),
            ("Guvenlik Denetimi Teklifi 2024", "teklif", "hukuk", "guvenlik,denetim,2024"),
            ("ERP Entegrasyon Teklifi", "teklif", "satin-alma", "erp,entegrasyon"),

            ("Ocak 2024 Hosting Faturasi", "fatura", "finans", "hosting,ocak,2024"),
            ("Subat 2024 Hosting Faturasi", "fatura", "finans", "hosting,subat,2024"),
            ("Mart 2024 Hosting Faturasi", "fatura", "finans", "hosting,mart,2024"),
            ("ABC Ltd. Danismanlik Faturasi #1042", "fatura", "finans", "abc,danismanlik,1042"),
            ("Yazilim Lisans Yenileme Faturasi", "fatura", "finans", "lisans,yenileme"),
            ("Ofis Malzeme Faturasi - Mart", "fatura", "finans", "ofis,malzeme,mart"),
            ("XYZ Tedarik Faturasi #2055", "fatura", "finans", "xyz,tedarik,2055"),

            ("2024 Yili Butce Plani", "diger", "finans", "butce,plan,2024"),
            ("Organizasyon Semasi - Guncel", "diger", "insan-kaynaklari", "organizasyon,sema"),
            ("Toplanti Notlari - Proje Alpha", "diger", "satis", "toplanti,alpha"),
            ("KVKK Uyum Raporu", "diger", "hukuk", "kvkk,uyum,rapor"),
            ("Aylik Performans Raporu - Subat", "diger", "insan-kaynaklari", "performans,subat"),
        };

        foreach (var (name, type, category, tags) in docs)
        {
            var uploadedBy = users[rng.Next(users.Length)];
            var size = rng.Next(50_000, 5_000_000);
            var daysAgo = rng.Next(0, 180);
            var createdAt = DateTime.UtcNow.AddDays(-daysAgo);
            var hash = Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(name + size))).ToLower();

            var doc = new Document
            {
                Name = name,
                OriginalFileName = name.ToLower().Replace(" ", "_") + ".pdf",
                Type = type,
                Category = category,
                Size = size,
                Hash = hash,
                Tags = tags,
                UploadedBy = uploadedBy,
                CreatedAt = createdAt,
                UpdatedAt = createdAt,
            };
            context.Documents.Add(doc);
            context.SaveChanges();

            // Add random views
            var viewCount = rng.Next(0, 12);
            for (int i = 0; i < viewCount; i++)
            {
                context.DocumentViews.Add(new DocumentView
                {
                    DocumentId = doc.Id,
                    UserId = users[rng.Next(users.Length)],
                    ViewedAt = DateTime.UtcNow.AddDays(-rng.Next(0, daysAgo + 1)),
                });
            }
        }

        context.SaveChanges();
    }
}
