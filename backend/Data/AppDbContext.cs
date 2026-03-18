using Microsoft.EntityFrameworkCore;
using DocManApi.Models;

namespace DocManApi.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<Document> Documents => Set<Document>();
    public DbSet<DocumentView> DocumentViews => Set<DocumentView>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Document>(entity =>
        {
            entity.HasIndex(e => e.Hash);
            entity.HasIndex(e => e.Type);
            entity.HasIndex(e => e.Name);
            entity.HasIndex(e => e.CreatedAt);
        });

        modelBuilder.Entity<DocumentView>(entity =>
        {
            entity.HasIndex(e => new { e.UserId, e.ViewedAt });
            entity.HasIndex(e => e.DocumentId);
        });
    }
}
