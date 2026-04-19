using AutoMapper;
using EcommerceAI.Application.DTOs.Order;
using EcommerceAI.Core.Entities;
using EcommerceAI.Core.Enums;
using EcommerceAI.Core.Interfaces.Repositories;

namespace EcommerceAI.Application.Services;

public class OrderService
{
    private readonly IOrderRepository _orderRepository;
    private readonly ICartRepository _cartRepository;
    private readonly IProductRepository _productRepository;
    private readonly IMapper _mapper;

    public OrderService(
        IOrderRepository orderRepository,
        ICartRepository cartRepository,
        IProductRepository productRepository,
        IMapper mapper)
    {
        _orderRepository = orderRepository;
        _cartRepository = cartRepository;
        _productRepository = productRepository;
        _mapper = mapper;
    }

    public async Task<OrderDto> CreateOrderFromCartAsync(int userId, CreateOrderDto dto)
    {
        var cart = await _cartRepository.GetCartWithItemsAsync(userId)
            ?? throw new InvalidOperationException("Cart not found.");

        if (!cart.CartItems.Any())
            throw new InvalidOperationException("Cart is empty. Add products before placing an order.");

        var order = new Order
        {
            UserId = userId,
            Status = OrderStatus.Pending,
            PaymentStatus = PaymentStatus.Pending,
            ShippingAddress = dto.ShippingAddress,
            ShippingCity = dto.ShippingCity,
            ShippingCountry = dto.ShippingCountry,
            ShippingPostalCode = dto.ShippingPostalCode,
            Notes = dto.Notes,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        decimal subTotal = 0;
        foreach (var cartItem in cart.CartItems)
        {
            var product = await _productRepository.GetByIdAsync(cartItem.ProductId)
                ?? throw new KeyNotFoundException($"Product {cartItem.ProductId} not found.");

            if (product.Stock < cartItem.Quantity)
                throw new InvalidOperationException($"Insufficient stock for '{product.Name}'. Available: {product.Stock}");

            var unitPrice = product.DiscountedPrice ?? product.Price;
            order.OrderItems.Add(new OrderItem
            {
                ProductId = cartItem.ProductId,
                Quantity = cartItem.Quantity,
                UnitPrice = unitPrice,
                TotalPrice = unitPrice * cartItem.Quantity
            });

            product.Stock -= cartItem.Quantity;
            _productRepository.Update(product);
            subTotal += unitPrice * cartItem.Quantity;
        }

        var taxRate = 0.08m;
        var shippingAmount = subTotal >= 50 ? 0 : 9.99m;
        order.SubTotal = subTotal;
        order.TaxAmount = subTotal * taxRate;
        order.ShippingAmount = shippingAmount;
        order.TotalAmount = subTotal + (subTotal * taxRate) + shippingAmount;

        await _orderRepository.AddAsync(order);
        cart.CartItems.Clear();
        cart.UpdatedAt = DateTime.UtcNow;
        _cartRepository.Update(cart);
        await _orderRepository.SaveChangesAsync();

        return _mapper.Map<OrderDto>(await _orderRepository.GetOrderWithDetailsAsync(order.Id));
    }

    public async Task<OrderDto?> GetOrderByIdAsync(int orderId, int userId, bool isAdmin = false)
    {
        var order = await _orderRepository.GetOrderWithDetailsAsync(orderId)
            ?? throw new KeyNotFoundException($"Order {orderId} not found.");

        if (!isAdmin && order.UserId != userId)
            throw new UnauthorizedAccessException("Access denied.");

        return _mapper.Map<OrderDto>(order);
    }

    public async Task<IEnumerable<OrderDto>> GetUserOrdersAsync(int userId)
    {
        var orders = await _orderRepository.GetOrdersByUserIdAsync(userId);
        return _mapper.Map<IEnumerable<OrderDto>>(orders);
    }

    public async Task<OrderListDto> GetAllOrdersAsync(int page, int pageSize, string? status = null)
    {
        OrderStatus? orderStatus = null;
        if (!string.IsNullOrEmpty(status) && Enum.TryParse<OrderStatus>(status, true, out var parsed))
            orderStatus = parsed;

        var (orders, totalCount) = await _orderRepository.GetAllOrdersPagedAsync(page, pageSize, orderStatus);
        return new OrderListDto
        {
            Orders = _mapper.Map<IEnumerable<OrderDto>>(orders),
            TotalCount = totalCount,
            Page = page,
            PageSize = pageSize
        };
    }

    public async Task<OrderDto> UpdateOrderStatusAsync(int orderId, UpdateOrderStatusDto dto)
    {
        var order = await _orderRepository.GetOrderWithDetailsAsync(orderId)
            ?? throw new KeyNotFoundException($"Order {orderId} not found.");

        if (Enum.TryParse<OrderStatus>(dto.Status, true, out var newStatus))
            order.Status = newStatus;

        if (!string.IsNullOrEmpty(dto.PaymentStatus) && Enum.TryParse<PaymentStatus>(dto.PaymentStatus, true, out var paymentStatus))
            order.PaymentStatus = paymentStatus;

        if (!string.IsNullOrEmpty(dto.PaymentTransactionId))
            order.PaymentTransactionId = dto.PaymentTransactionId;

        order.UpdatedAt = DateTime.UtcNow;
        _orderRepository.Update(order);
        await _orderRepository.SaveChangesAsync();

        return _mapper.Map<OrderDto>(await _orderRepository.GetOrderWithDetailsAsync(orderId));
    }
}
