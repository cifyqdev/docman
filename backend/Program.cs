using System.Security.Cryptography;
using Microsoft.EntityFrameworkCore;
using DocManApi.Data;
using DocManApi.Dtos;
using DocManApi.Models;

var builder = WebApplication.CreateBuilder(args);

var dbPath = Environment.GetEnvironmentVariable("DB_PATH") ?? "docman.db";
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlite($"Data Source={dbPath}"));

builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
        policy.SetIsOriginAllowed(origin =>
              {
                  var host = new Uri(origin).Host;
                  return host == "localhost" || host.EndsWith(".cifyq.dev");
              })
              .AllowAnyHeader()
              .AllowAnyMethod());
});

var app = builder.Build();

// Ensure DB is created and seeded
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    db.Database.EnsureCreated();
    SeedData.Initialize(db);
}

app.UseCors();

// ========== DOCUMENTS: LIST (with search, filter, pagination, sorting) ==========
app.MapGet("/api/documents", async (
    AppDbContext db,
    string? q,
    string? type,
    string? category,
    string? sortBy,
    string? sortDir,
    int page = 1,
    int pageSize = 10) =>
{
    var query = db.Documents.AsQueryable();

    // Search: name, tags, uploadedBy
    if (!string.IsNullOrWhiteSpace(q))
    {
        var search = q.ToLower();
        query = query.Where(d =>
            d.Name.ToLower().Contains(search) ||
            d.Tags.ToLower().Contains(search) ||
            d.UploadedBy.ToLower().Contains(search) ||
            d.OriginalFileName.ToLower().Contains(search));
    }

    // Filter by type
    if (!string.IsNullOrWhiteSpace(type))
        query = query.Where(d => d.Type == type);

    // Filter by category
    if (!string.IsNullOrWhiteSpace(category))
        query = query.Where(d => d.Category == category);

    // Sorting
    query = (sortBy?.ToLower(), sortDir?.ToLower()) switch
    {
        ("name", "asc") => query.OrderBy(d => d.Name),
        ("name", _) => query.OrderByDescending(d => d.Name),
        ("size", "asc") => query.OrderBy(d => d.Size),
        ("size", _) => query.OrderByDescending(d => d.Size),
        ("type", "asc") => query.OrderBy(d => d.Type),
        ("type", _) => query.OrderByDescending(d => d.Type),
        _ => query.OrderByDescending(d => d.CreatedAt),
    };

    var totalCount = await query.CountAsync();
    var totalPages = (int)Math.Ceiling(totalCount / (double)pageSize);

    var items = await query
        .Skip((page - 1) * pageSize)
        .Take(pageSize)
        .Select(d => new DocumentListItemDto(
            d.Id, d.Name, d.OriginalFileName, d.Type, d.Category,
            d.Size, d.Tags, d.UploadedBy, d.CreatedAt,
            d.Views.Count))
        .ToListAsync();

    return Results.Ok(new PagedResult<DocumentListItemDto>(items, page, pageSize, totalCount, totalPages));
});

// ========== DOCUMENTS: GET BY ID ==========
app.MapGet("/api/documents/{id:int}", async (AppDbContext db, int id, string? userId) =>
{
    var doc = await db.Documents
        .Include(d => d.Views)
        .FirstOrDefaultAsync(d => d.Id == id);

    if (doc is null) return Results.NotFound(new { message = "Dokuman bulunamadi." });

    // Record view if userId provided
    if (!string.IsNullOrWhiteSpace(userId))
    {
        db.DocumentViews.Add(new DocumentView
        {
            DocumentId = id,
            UserId = userId,
            ViewedAt = DateTime.UtcNow,
        });
        await db.SaveChangesAsync();
    }

    return Results.Ok(new DocumentDetailDto(
        doc.Id, doc.Name, doc.OriginalFileName, doc.Type, doc.Category,
        doc.Size, doc.Hash, doc.Tags, doc.UploadedBy,
        doc.CreatedAt, doc.UpdatedAt, doc.Views.Count));
});

// ========== DUPLICATE CHECK ==========
app.MapPost("/api/documents/duplicate-check", async (AppDbContext db, DuplicateCheckRequest request) =>
{
    var matches = await db.Documents
        .Where(d => d.Hash == request.Hash)
        .Select(d => new DuplicateMatch(d.Id, d.Name, d.UploadedBy, d.CreatedAt))
        .ToListAsync();

    return Results.Ok(new DuplicateCheckResponse(matches.Count > 0, matches));
});

// ========== UPLOAD DOCUMENT ==========
app.MapPost("/api/documents", async (HttpRequest httpRequest, AppDbContext db) =>
{
    if (!httpRequest.HasFormContentType)
        return Results.BadRequest(new { message = "Form verisi bekleniyor." });

    var form = await httpRequest.ReadFormAsync();
    var file = form.Files.GetFile("file");
    var name = form["name"].ToString();
    var type = form["type"].ToString();
    var category = form["category"].ToString();
    var tags = form["tags"].ToString();

    if (file is null || file.Length == 0)
        return Results.BadRequest(new { message = "Dosya secilmedi." });

    if (string.IsNullOrWhiteSpace(name))
        name = file.FileName;

    // Compute hash
    using var stream = file.OpenReadStream();
    var hashBytes = await SHA256.HashDataAsync(stream);
    var hash = Convert.ToHexString(hashBytes).ToLower();

    // Check for duplicates
    var duplicates = await db.Documents
        .Where(d => d.Hash == hash)
        .Select(d => new { d.Id, d.Name, d.UploadedBy, d.CreatedAt })
        .ToListAsync();

    if (duplicates.Count > 0)
    {
        return Results.Conflict(new
        {
            message = "Bu dosya daha once yuklenmi. Mevcut dokumani kullanabilirsiniz.",
            duplicates
        });
    }

    var doc = new Document
    {
        Name = name,
        OriginalFileName = file.FileName,
        Type = string.IsNullOrWhiteSpace(type) ? "diger" : type,
        Category = string.IsNullOrWhiteSpace(category) ? "diger" : category,
        Size = file.Length,
        Hash = hash,
        Tags = tags ?? "",
        UploadedBy = form["uploadedBy"].ToString() is { Length: > 0 } u ? u : "system",
        CreatedAt = DateTime.UtcNow,
        UpdatedAt = DateTime.UtcNow,
    };

    db.Documents.Add(doc);
    await db.SaveChangesAsync();

    return Results.Created($"/api/documents/{doc.Id}", new { id = doc.Id, message = "Dokuman basariyla yuklendi." });
});

// ========== RECENT VIEWS ==========
app.MapGet("/api/documents/recent-views", async (AppDbContext db, string userId, int limit = 5) =>
{
    var recentViews = await db.DocumentViews
        .Where(v => v.UserId == userId)
        .GroupBy(v => v.DocumentId)
        .Select(g => new
        {
            g.First().Document.Id,
            g.First().Document.Name,
            g.First().Document.Type,
            ViewedAt = g.Max(v => v.ViewedAt)
        })
        .OrderByDescending(x => x.ViewedAt)
        .Take(limit)
        .ToListAsync();

    return Results.Ok(recentViews);
});

// ========== STATS ==========
app.MapGet("/api/stats", async (AppDbContext db) =>
{
    var totalDocs = await db.Documents.CountAsync();
    var byType = await db.Documents
        .GroupBy(d => d.Type)
        .Select(g => new { Type = g.Key, Count = g.Count() })
        .ToListAsync();
    var byCategory = await db.Documents
        .GroupBy(d => d.Category)
        .Select(g => new { Category = g.Key, Count = g.Count() })
        .ToListAsync();

    return Results.Ok(new { totalDocs, byType, byCategory });
});

app.Run();
