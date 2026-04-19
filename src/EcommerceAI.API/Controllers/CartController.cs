using System.Security.Claims;
using EcommerceAI.Application.DTOs.Cart;
using EcommerceAI.Application.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Swashbuckle.AspNetCore.Annotations;

namespace EcommerceAI.API.Controllers;

[ApiController]
[Route("api/v1/[controller]")]
[Authorize]
[Produces("application/json")]
public class CartController : ControllerBase
{
    private readonly CartService _cartService;

    public CartController(CartService cartService)
    {
        _cartService = cartService;
    }

    private int GetUserId() => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    [HttpGet]
    [SwaggerOperation(Summary = "Get the authenticated user's shopping cart")]
    [ProducesResponseType(typeof(CartDto), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetCart()
        => Ok(await _cartService.GetCartAsync(GetUserId()));

    [HttpPost("items")]
    [SwaggerOperation(Summary = "Add a product to the cart")]
    [ProducesResponseType(typeof(CartDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> AddToCart([FromBody] AddToCartDto dto)
    {
        if (!ModelState.IsValid) return BadRequest(ModelState);
        var cart = await _cartService.AddToCartAsync(GetUserId(), dto);
        return Ok(cart);
    }

    [HttpPut("items/{productId:int}")]
    [SwaggerOperation(Summary = "Update quantity of a cart item (set to 0 to remove)")]
    [ProducesResponseType(typeof(CartDto), StatusCodes.Status200OK)]
    public async Task<IActionResult> UpdateCartItem(int productId, [FromBody] UpdateCartItemDto dto)
    {
        var cart = await _cartService.UpdateCartItemAsync(GetUserId(), productId, dto);
        return Ok(cart);
    }

    [HttpDelete("items/{productId:int}")]
    [SwaggerOperation(Summary = "Remove a specific item from the cart")]
    [ProducesResponseType(typeof(CartDto), StatusCodes.Status200OK)]
    public async Task<IActionResult> RemoveFromCart(int productId)
    {
        var cart = await _cartService.RemoveFromCartAsync(GetUserId(), productId);
        return Ok(cart);
    }

    [HttpDelete]
    [SwaggerOperation(Summary = "Clear all items from the cart")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    public async Task<IActionResult> ClearCart()
    {
        await _cartService.ClearCartAsync(GetUserId());
        return NoContent();
    }
}
