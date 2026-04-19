using System.ComponentModel.DataAnnotations;

namespace EcommerceAI.Application.DTOs.Order;

public class OrderDto
{
    public int Id { get; set; }
    public int UserId { get; set; }
    public string UserName { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public string PaymentStatus { get; set; } = string.Empty;
    public decimal SubTotal { get; set; }
    public decimal TaxAmount { get; set; }
    public decimal ShippingAmount { get; set; }
    public decimal TotalAmount { get; set; }
    public string ShippingAddress { get; set; } = string.Empty;
    public string ShippingCity { get; set; } = string.Empty;
    public string ShippingCountry { get; set; } = string.Empty;
    public string ShippingPostalCode { get; set; } = string.Empty;
    public string? Notes { get; set; }
    public List<OrderItemDto> Items { get; set; } = new();
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}

public class OrderItemDto
{
    public int Id { get; set; }
    public int ProductId { get; set; }
    public string ProductName { get; set; } = string.Empty;
    public string? ProductImage { get; set; }
    public int Quantity { get; set; }
    public decimal UnitPrice { get; set; }
    public decimal TotalPrice { get; set; }
}

public class CreateOrderDto
{
    [Required] public string ShippingAddress { get; set; } = string.Empty;
    [Required] public string ShippingCity { get; set; } = string.Empty;
    [Required] public string ShippingCountry { get; set; } = string.Empty;
    [Required] public string ShippingPostalCode { get; set; } = string.Empty;
    public string? Notes { get; set; }
}

public class UpdateOrderStatusDto
{
    [Required] public string Status { get; set; } = string.Empty;
    public string? PaymentStatus { get; set; }
    public string? PaymentTransactionId { get; set; }
}

public class OrderListDto
{
    public IEnumerable<OrderDto> Orders { get; set; } = new List<OrderDto>();
    public int TotalCount { get; set; }
    public int Page { get; set; }
    public int PageSize { get; set; }
}
