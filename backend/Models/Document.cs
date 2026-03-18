using System.ComponentModel.DataAnnotations;

namespace DocManApi.Models;

public class Document
{
    public int Id { get; set; }

    [Required, MaxLength(200)]
    public string Name { get; set; } = string.Empty;

    [Required, MaxLength(300)]
    public string OriginalFileName { get; set; } = string.Empty;

    [Required, MaxLength(50)]
    public string Type { get; set; } = "diger"; // sozlesme, teklif, fatura, diger

    [Required, MaxLength(50)]
    public string Category { get; set; } = "diger"; // satis, satin-alma, finans, hukuk, insan-kaynaklari

    public long Size { get; set; }

    [Required, MaxLength(64)]
    public string Hash { get; set; } = string.Empty; // SHA-256 for duplicate detection

    [MaxLength(500)]
    public string Tags { get; set; } = string.Empty; // comma-separated

    [MaxLength(100)]
    public string UploadedBy { get; set; } = "system";

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    public ICollection<DocumentView> Views { get; set; } = new List<DocumentView>();
}

public class DocumentView
{
    public int Id { get; set; }
    public int DocumentId { get; set; }

    [MaxLength(100)]
    public string UserId { get; set; } = string.Empty;

    public DateTime ViewedAt { get; set; } = DateTime.UtcNow;

    public Document Document { get; set; } = null!;
}
