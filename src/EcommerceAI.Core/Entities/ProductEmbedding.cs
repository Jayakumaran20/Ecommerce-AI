namespace EcommerceAI.Core.Entities;

public class ProductEmbedding
{
    public int Id { get; set; }
    public int ProductId { get; set; }
    public string EmbeddingJson { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    public Product? Product { get; set; }
}
