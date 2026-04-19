using System.Security.Claims;
using EcommerceAI.Application.DTOs.Review;
using EcommerceAI.Application.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Swashbuckle.AspNetCore.Annotations;

namespace EcommerceAI.API.Controllers;

[ApiController]
[Route("api/v1/[controller]")]
[Produces("application/json")]
public class ReviewsController : ControllerBase
{
    private readonly ReviewService _reviewService;

    public ReviewsController(ReviewService reviewService)
    {
        _reviewService = reviewService;
    }

    private int GetUserId() => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    [HttpGet("product/{productId:int}")]
    [SwaggerOperation(Summary = "Get all reviews for a product")]
    [ProducesResponseType(typeof(IEnumerable<ReviewDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetProductReviews(int productId)
        => Ok(await _reviewService.GetProductReviewsAsync(productId));

    [HttpPost]
    [Authorize]
    [SwaggerOperation(Summary = "Submit a product review with AI sentiment analysis")]
    [ProducesResponseType(typeof(ReviewDto), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> CreateReview([FromBody] CreateReviewDto dto)
    {
        if (!ModelState.IsValid) return BadRequest(ModelState);
        var review = await _reviewService.CreateReviewAsync(GetUserId(), dto);
        return CreatedAtAction(nameof(GetProductReviews), new { productId = dto.ProductId }, review);
    }

    [HttpDelete("{id:int}")]
    [Authorize]
    [SwaggerOperation(Summary = "Delete a review (owner or Admin)")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    public async Task<IActionResult> DeleteReview(int id)
    {
        var isAdmin = User.IsInRole("Admin");
        await _reviewService.DeleteReviewAsync(id, GetUserId(), isAdmin);
        return NoContent();
    }
}
