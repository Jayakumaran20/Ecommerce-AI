using EcommerceAI.Core.Entities;
using EcommerceAI.Infrastructure.Data.Configurations;
using Microsoft.EntityFrameworkCore;

namespace EcommerceAI.Infrastructure.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<User> Users => Set<User>();
    public DbSet<Category> Categories => Set<Category>();
    public DbSet<Product> Products => Set<Product>();
    public DbSet<Cart> Carts => Set<Cart>();
    public DbSet<CartItem> CartItems => Set<CartItem>();
    public DbSet<Order> Orders => Set<Order>();
    public DbSet<OrderItem> OrderItems => Set<OrderItem>();
    public DbSet<Review> Reviews => Set<Review>();
    public DbSet<ChatHistory> ChatHistories => Set<ChatHistory>();
    public DbSet<ProductEmbedding> ProductEmbeddings => Set<ProductEmbedding>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.ApplyConfiguration(new UserConfiguration());
        modelBuilder.ApplyConfiguration(new CategoryConfiguration());
        modelBuilder.ApplyConfiguration(new ProductConfiguration());
        modelBuilder.ApplyConfiguration(new CartConfiguration());
        modelBuilder.ApplyConfiguration(new CartItemConfiguration());
        modelBuilder.ApplyConfiguration(new OrderConfiguration());
        modelBuilder.ApplyConfiguration(new OrderItemConfiguration());
        modelBuilder.ApplyConfiguration(new ReviewConfiguration());

        SeedData(modelBuilder);

        base.OnModelCreating(modelBuilder);
    }

    private static void SeedData(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Category>().HasData(
            new Category { Id = 1, Name = "Electronics", Description = "Latest electronic gadgets and devices", IsActive = true, CreatedAt = new DateTime(2024, 1, 1) },
            new Category { Id = 2, Name = "Clothing", Description = "Fashion and apparel for all", IsActive = true, CreatedAt = new DateTime(2024, 1, 1) },
            new Category { Id = 3, Name = "Books", Description = "Knowledge at your fingertips", IsActive = true, CreatedAt = new DateTime(2024, 1, 1) },
            new Category { Id = 4, Name = "Home & Garden", Description = "Everything for your home", IsActive = true, CreatedAt = new DateTime(2024, 1, 1) },
            new Category { Id = 5, Name = "Sports", Description = "Sports and outdoor equipment", IsActive = true, CreatedAt = new DateTime(2024, 1, 1) }
        );

        // Seed admin user: Password is "Admin@123456"
        modelBuilder.Entity<User>().HasData(new User
        {
            Id = 1,
            FirstName = "Admin",
            LastName = "User",
            Email = "admin@ecommerceai.com",
            PasswordHash = "$2a$11$eg5/1DKhJxdKI3ATurZjuu0b6LPsXUHbvWGavErVgRVJQmhw0N7ZC",
            Role = Core.Enums.UserRole.Admin,
            IsActive = true,
            CreatedAt = new DateTime(2024, 1, 1),
            UpdatedAt = new DateTime(2024, 1, 1)
        });
    }
}
