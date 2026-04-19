using AutoMapper;
using EcommerceAI.Application.DTOs.Cart;
using EcommerceAI.Core.Entities;
using EcommerceAI.Core.Interfaces.Repositories;

namespace EcommerceAI.Application.Services;

public class CartService
{
    private readonly ICartRepository _cartRepository;
    private readonly IProductRepository _productRepository;
    private readonly IMapper _mapper;

    public CartService(ICartRepository cartRepository, IProductRepository productRepository, IMapper mapper)
    {
        _cartRepository = cartRepository;
        _productRepository = productRepository;
        _mapper = mapper;
    }

    public async Task<CartDto> GetCartAsync(int userId)
    {
        var cart = await _cartRepository.GetCartWithItemsAsync(userId);
        if (cart == null)
        {
            cart = new Cart { UserId = userId, CreatedAt = DateTime.UtcNow, UpdatedAt = DateTime.UtcNow };
            await _cartRepository.AddAsync(cart);
            await _cartRepository.SaveChangesAsync();
        }
        return _mapper.Map<CartDto>(cart);
    }

    public async Task<CartDto> AddToCartAsync(int userId, AddToCartDto dto)
    {
        var product = await _productRepository.GetByIdAsync(dto.ProductId)
            ?? throw new KeyNotFoundException($"Product {dto.ProductId} not found.");

        if (!product.IsActive)
            throw new InvalidOperationException("Product is not available.");

        if (product.Stock < dto.Quantity)
            throw new InvalidOperationException($"Insufficient stock. Only {product.Stock} items available.");

        var cart = await _cartRepository.GetCartWithItemsAsync(userId);
        if (cart == null)
        {
            cart = new Cart { UserId = userId, CreatedAt = DateTime.UtcNow, UpdatedAt = DateTime.UtcNow };
            await _cartRepository.AddAsync(cart);
            await _cartRepository.SaveChangesAsync();
        }

        var existingItem = await _cartRepository.GetCartItemAsync(cart!.Id, dto.ProductId);
        if (existingItem != null)
        {
            var newQuantity = existingItem.Quantity + dto.Quantity;
            if (product.Stock < newQuantity)
                throw new InvalidOperationException($"Cannot add more. Only {product.Stock} items available.");

            existingItem.Quantity = newQuantity;
            existingItem.UnitPrice = product.DiscountedPrice ?? product.Price;
        }
        else
        {
            var cartItem = new CartItem
            {
                CartId = cart.Id,
                ProductId = dto.ProductId,
                Quantity = dto.Quantity,
                UnitPrice = product.DiscountedPrice ?? product.Price,
                AddedAt = DateTime.UtcNow
            };
            cart.CartItems.Add(cartItem);
        }

        cart.UpdatedAt = DateTime.UtcNow;
        _cartRepository.Update(cart);
        await _cartRepository.SaveChangesAsync();

        return _mapper.Map<CartDto>(await _cartRepository.GetCartWithItemsAsync(userId));
    }

    public async Task<CartDto> UpdateCartItemAsync(int userId, int productId, UpdateCartItemDto dto)
    {
        var cart = await _cartRepository.GetCartWithItemsAsync(userId)
            ?? throw new KeyNotFoundException("Cart not found.");

        var existingItem = await _cartRepository.GetCartItemAsync(cart.Id, productId)
            ?? throw new KeyNotFoundException("Item not found in cart.");

        if (dto.Quantity == 0)
        {
            cart.CartItems.Remove(existingItem);
        }
        else
        {
            var product = await _productRepository.GetByIdAsync(productId);
            if (product != null && product.Stock < dto.Quantity)
                throw new InvalidOperationException($"Insufficient stock. Only {product.Stock} items available.");

            existingItem.Quantity = dto.Quantity;
        }

        cart.UpdatedAt = DateTime.UtcNow;
        _cartRepository.Update(cart);
        await _cartRepository.SaveChangesAsync();

        return _mapper.Map<CartDto>(await _cartRepository.GetCartWithItemsAsync(userId));
    }

    public async Task<CartDto> RemoveFromCartAsync(int userId, int productId)
    {
        var cart = await _cartRepository.GetCartWithItemsAsync(userId)
            ?? throw new KeyNotFoundException("Cart not found.");

        var item = await _cartRepository.GetCartItemAsync(cart.Id, productId)
            ?? throw new KeyNotFoundException("Item not found in cart.");

        cart.CartItems.Remove(item);
        cart.UpdatedAt = DateTime.UtcNow;
        _cartRepository.Update(cart);
        await _cartRepository.SaveChangesAsync();

        return _mapper.Map<CartDto>(await _cartRepository.GetCartWithItemsAsync(userId));
    }

    public async Task ClearCartAsync(int userId)
    {
        var cart = await _cartRepository.GetCartWithItemsAsync(userId);
        if (cart == null) return;

        cart.CartItems.Clear();
        cart.UpdatedAt = DateTime.UtcNow;
        _cartRepository.Update(cart);
        await _cartRepository.SaveChangesAsync();
    }
}
