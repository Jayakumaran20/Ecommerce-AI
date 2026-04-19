using System.ComponentModel.DataAnnotations;

namespace EcommerceAI.Application.DTOs.Cart;

public class CartDto
{
    public int Id { get; set; }
    public int UserId { get; set; }
    public List<CartItemDto> Items { get; set; } = new();
    public decimal SubTotal => Items.Sum(i => i.TotalPrice);
    public int TotalItems => Items.Sum(i => i.Quantity);
    public DateTime UpdatedAt { get; set; }
}

public class CartItemDto
{
    public int Id { get; set; }
    public int ProductId { get; set; }
    public string ProductName { get; set; } = string.Empty;
    public string? ProductImage { get; set; }
    public decimal UnitPrice { get; set; }
    public int Quantity { get; set; }
    public decimal TotalPrice => UnitPrice * Quantity;
    public int AvailableStock { get; set; }
}

public class AddToCartDto
{
    [Required] public int ProductId { get; set; }
    [Required, Range(1, 100)] public int Quantity { get; set; } = 1;
}

public class UpdateCartItemDto
{
    [Required, Range(0, 100)] public int Quantity { get; set; }
}
