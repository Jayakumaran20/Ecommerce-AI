using AutoMapper;
using EcommerceAI.Application.DTOs.AI;
using EcommerceAI.Application.DTOs.Auth;
using EcommerceAI.Application.DTOs.Cart;
using EcommerceAI.Application.DTOs.Order;
using EcommerceAI.Application.DTOs.Product;
using EcommerceAI.Application.DTOs.Review;
using EcommerceAI.Core.Entities;

namespace EcommerceAI.Application.Mappings;

public class MappingProfile : Profile
{
    public MappingProfile()
    {
        // User mappings
        CreateMap<User, UserProfileDto>()
            .ForMember(d => d.Role, o => o.MapFrom(s => s.Role.ToString()));

        // Product mappings
        CreateMap<Product, ProductDto>()
            .ForMember(d => d.CategoryName, o => o.MapFrom(s => s.Category != null ? s.Category.Name : string.Empty));
        CreateMap<Product, ProductSuggestionDto>();

        // Cart mappings
        CreateMap<Cart, CartDto>();
        CreateMap<CartItem, CartItemDto>()
            .ForMember(d => d.ProductName, o => o.MapFrom(s => s.Product != null ? s.Product.Name : string.Empty))
            .ForMember(d => d.ProductImage, o => o.MapFrom(s => s.Product != null ? s.Product.ImageUrl : null))
            .ForMember(d => d.AvailableStock, o => o.MapFrom(s => s.Product != null ? s.Product.Stock : 0));

        // Order mappings
        CreateMap<Order, OrderDto>()
            .ForMember(d => d.Status, o => o.MapFrom(s => s.Status.ToString()))
            .ForMember(d => d.PaymentStatus, o => o.MapFrom(s => s.PaymentStatus.ToString()))
            .ForMember(d => d.UserName, o => o.MapFrom(s => s.User != null ? $"{s.User.FirstName} {s.User.LastName}" : string.Empty));
        CreateMap<OrderItem, OrderItemDto>()
            .ForMember(d => d.ProductName, o => o.MapFrom(s => s.Product != null ? s.Product.Name : string.Empty))
            .ForMember(d => d.ProductImage, o => o.MapFrom(s => s.Product != null ? s.Product.ImageUrl : null));

        // Review mappings
        CreateMap<Review, ReviewDto>()
            .ForMember(d => d.UserName, o => o.MapFrom(s => s.User != null ? $"{s.User.FirstName} {s.User.LastName}" : string.Empty));
    }
}
