using AutoMapper;
using EcommerceAI.Application.DTOs.Auth;
using EcommerceAI.Core.Interfaces.Repositories;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Swashbuckle.AspNetCore.Annotations;

namespace EcommerceAI.API.Controllers;

[ApiController]
[Route("api/v1/admin")]
[Authorize(Roles = "Admin")]
[Produces("application/json")]
public class AdminController : ControllerBase
{
    private readonly IUserRepository _userRepository;
    private readonly IOrderRepository _orderRepository;
    private readonly IProductRepository _productRepository;
    private readonly IMapper _mapper;

    public AdminController(
        IUserRepository userRepository,
        IOrderRepository orderRepository,
        IProductRepository productRepository,
        IMapper mapper)
    {
        _userRepository = userRepository;
        _orderRepository = orderRepository;
        _productRepository = productRepository;
        _mapper = mapper;
    }

    [HttpGet("dashboard")]
    [SwaggerOperation(Summary = "Get admin dashboard statistics")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    public async Task<IActionResult> GetDashboard()
    {
        var totalUsers = await _userRepository.CountAsync(u => u.IsActive);
        var totalProducts = await _productRepository.CountAsync(p => p.IsActive);
        var totalOrders = await _orderRepository.CountAsync();
        var pendingOrders = await _orderRepository.CountAsync(o => o.Status == Core.Enums.OrderStatus.Pending);
        var processingOrders = await _orderRepository.CountAsync(o => o.Status == Core.Enums.OrderStatus.Processing);
        var deliveredOrders = await _orderRepository.CountAsync(o => o.Status == Core.Enums.OrderStatus.Delivered);

        var recentOrders = await _orderRepository.GetAllOrdersPagedAsync(1, 5);
        var allOrders = await _orderRepository.GetAllAsync();
        var totalRevenue = allOrders
            .Where(o => o.PaymentStatus == Core.Enums.PaymentStatus.Paid)
            .Sum(o => o.TotalAmount);

        return Ok(new
        {
            Statistics = new
            {
                TotalUsers = totalUsers,
                TotalProducts = totalProducts,
                TotalOrders = totalOrders,
                TotalRevenue = totalRevenue,
                PendingOrders = pendingOrders,
                ProcessingOrders = processingOrders,
                DeliveredOrders = deliveredOrders
            },
            RecentOrders = recentOrders.Orders.Select(o => new
            {
                o.Id, o.UserId, o.Status, o.TotalAmount, o.CreatedAt
            })
        });
    }

    [HttpGet("users")]
    [SwaggerOperation(Summary = "Get all users (Admin only)")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    public async Task<IActionResult> GetAllUsers()
    {
        var users = await _userRepository.GetAllUsersWithDetailsAsync();
        return Ok(users.Select(u => new
        {
            u.Id, u.FirstName, u.LastName, u.Email,
            Role = u.Role.ToString(), u.IsActive, u.CreatedAt,
            OrderCount = u.Orders.Count
        }));
    }

    [HttpPut("users/{id:int}/toggle-status")]
    [SwaggerOperation(Summary = "Enable or disable a user account (Admin only)")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    public async Task<IActionResult> ToggleUserStatus(int id)
    {
        var user = await _userRepository.GetByIdAsync(id)
            ?? throw new KeyNotFoundException($"User {id} not found.");

        user.IsActive = !user.IsActive;
        user.UpdatedAt = DateTime.UtcNow;
        _userRepository.Update(user);
        await _userRepository.SaveChangesAsync();

        return Ok(new { UserId = id, IsActive = user.IsActive, Message = $"User {(user.IsActive ? "activated" : "deactivated")} successfully." });
    }

    [HttpPut("users/{id:int}/make-admin")]
    [SwaggerOperation(Summary = "Grant admin role to a user (Admin only)")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    public async Task<IActionResult> MakeAdmin(int id)
    {
        var user = await _userRepository.GetByIdAsync(id)
            ?? throw new KeyNotFoundException($"User {id} not found.");

        user.Role = Core.Enums.UserRole.Admin;
        user.UpdatedAt = DateTime.UtcNow;
        _userRepository.Update(user);
        await _userRepository.SaveChangesAsync();

        return Ok(new { UserId = id, Role = "Admin", Message = "User promoted to Admin." });
    }
}
