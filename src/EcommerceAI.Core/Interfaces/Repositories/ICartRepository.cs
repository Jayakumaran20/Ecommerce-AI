using EcommerceAI.Core.Entities;

namespace EcommerceAI.Core.Interfaces.Repositories;

public interface ICartRepository : IRepository<Cart>
{
    Task<Cart?> GetCartByUserIdAsync(int userId);
    Task<Cart?> GetCartWithItemsAsync(int userId);
    Task<CartItem?> GetCartItemAsync(int cartId, int productId);
}
