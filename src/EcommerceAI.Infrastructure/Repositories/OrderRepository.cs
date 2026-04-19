using EcommerceAI.Core.Entities;
using EcommerceAI.Core.Enums;
using EcommerceAI.Core.Interfaces.Repositories;
using EcommerceAI.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace EcommerceAI.Infrastructure.Repositories;

public class OrderRepository : BaseRepository<Order>, IOrderRepository
{
    public OrderRepository(AppDbContext context) : base(context) { }

    public async Task<Order?> GetOrderWithDetailsAsync(int id)
        => await _dbSet
            .Include(o => o.User)
            .Include(o => o.OrderItems).ThenInclude(oi => oi.Product)
            .FirstOrDefaultAsync(o => o.Id == id);

    public async Task<IEnumerable<Order>> GetOrdersByUserIdAsync(int userId)
        => await _dbSet
            .Include(o => o.OrderItems).ThenInclude(oi => oi.Product)
            .Where(o => o.UserId == userId)
            .OrderByDescending(o => o.CreatedAt).ToListAsync();

    public async Task<(IEnumerable<Order> Orders, int TotalCount)> GetAllOrdersPagedAsync(int page, int pageSize, OrderStatus? status = null)
    {
        var query = _dbSet.Include(o => o.User).Include(o => o.OrderItems).AsQueryable();
        if (status.HasValue)
            query = query.Where(o => o.Status == status.Value);

        var totalCount = await query.CountAsync();
        var orders = await query.OrderByDescending(o => o.CreatedAt)
            .Skip((page - 1) * pageSize).Take(pageSize).ToListAsync();

        return (orders, totalCount);
    }

    public async Task<IEnumerable<int>> GetPurchasedProductIdsByUserAsync(int userId)
        => await _context.OrderItems
            .Where(oi => oi.Order!.UserId == userId && oi.Order.Status == OrderStatus.Delivered)
            .Select(oi => oi.ProductId).Distinct().ToListAsync();
}
