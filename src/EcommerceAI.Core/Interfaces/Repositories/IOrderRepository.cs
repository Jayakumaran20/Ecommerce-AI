using EcommerceAI.Core.Entities;
using EcommerceAI.Core.Enums;

namespace EcommerceAI.Core.Interfaces.Repositories;

public interface IOrderRepository : IRepository<Order>
{
    Task<Order?> GetOrderWithDetailsAsync(int id);
    Task<IEnumerable<Order>> GetOrdersByUserIdAsync(int userId);
    Task<(IEnumerable<Order> Orders, int TotalCount)> GetAllOrdersPagedAsync(int page, int pageSize, OrderStatus? status = null);
    Task<IEnumerable<int>> GetPurchasedProductIdsByUserAsync(int userId);
}
