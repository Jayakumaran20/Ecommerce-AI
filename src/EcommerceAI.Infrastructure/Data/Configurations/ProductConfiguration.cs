using EcommerceAI.Core.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace EcommerceAI.Infrastructure.Data.Configurations;

public class ProductConfiguration : IEntityTypeConfiguration<Product>
{
    public void Configure(EntityTypeBuilder<Product> builder)
    {
        builder.HasKey(p => p.Id);
        builder.Property(p => p.Name).IsRequired().HasMaxLength(200);
        builder.Property(p => p.Description).IsRequired();
        builder.Property(p => p.Price).HasPrecision(18, 2);
        builder.Property(p => p.DiscountedPrice).HasPrecision(18, 2);
        builder.Property(p => p.ImageUrl).HasMaxLength(1000);
        builder.Property(p => p.Tags).HasMaxLength(500);
        builder.Property(p => p.Brand).HasMaxLength(100);
        builder.Property(p => p.SKU).HasMaxLength(50);

        builder.HasOne(p => p.Category).WithMany(c => c.Products)
            .HasForeignKey(p => p.CategoryId).OnDelete(DeleteBehavior.Restrict);
        builder.HasOne(p => p.Embedding).WithOne(e => e.Product)
            .HasForeignKey<ProductEmbedding>(e => e.ProductId);

        builder.HasIndex(p => p.Name);
        builder.HasIndex(p => p.CategoryId);
        builder.HasIndex(p => p.IsActive);
    }
}
