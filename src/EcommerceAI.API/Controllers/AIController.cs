using System.Security.Claims;
using AutoMapper;
using EcommerceAI.Application.DTOs.AI;
using EcommerceAI.Application.DTOs.Product;
using EcommerceAI.Application.Services;
using EcommerceAI.Core.Interfaces.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Newtonsoft.Json;
using Swashbuckle.AspNetCore.Annotations;

namespace EcommerceAI.API.Controllers;

[ApiController]
[Route("api/v1/ai")]
[Authorize]
[Produces("application/json")]
public class AIController : ControllerBase
{
    private readonly IAIService _aiService;
    private readonly ProductService _productService;
    private readonly IMapper _mapper;

    public AIController(IAIService aiService, ProductService productService, IMapper mapper)
    {
        _aiService = aiService;
        _productService = productService;
        _mapper = mapper;
    }

    private int GetUserId() => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    [HttpPost("chat")]
    [SwaggerOperation(
        Summary = "AI Shopping Assistant",
        Description = "Chat with an AI-powered shopping assistant for product recommendations and help.")]
    [ProducesResponseType(typeof(ChatResponseDto), StatusCodes.Status200OK)]
    public async Task<IActionResult> Chat([FromBody] ChatRequestDto dto)
    {
        if (!ModelState.IsValid) return BadRequest(ModelState);

        var sessionId = dto.SessionId ?? Guid.NewGuid().ToString();
        var userId = GetUserId();

        var response = await _aiService.ChatAsync(dto.Message, sessionId, userId);

        var recommendations = await _aiService.GetRecommendationsAsync(userId, 3);
        var suggestedProducts = new List<ProductSuggestionDto>();
        foreach (var productId in recommendations)
        {
            var product = await _productService.GetProductByIdAsync(productId);
            if (product != null)
                suggestedProducts.Add(_mapper.Map<ProductSuggestionDto>(product));
        }

        return Ok(new ChatResponseDto
        {
            Response = response,
            SessionId = sessionId,
            ProductSuggestions = suggestedProducts,
            Timestamp = DateTime.UtcNow
        });
    }

    [HttpGet("recommendations")]
    [SwaggerOperation(
        Summary = "AI Product Recommendations",
        Description = "Get personalized product recommendations powered by Azure OpenAI based on purchase history.")]
    [ProducesResponseType(typeof(RecommendationResponseDto), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetRecommendations([FromQuery] int count = 5)
    {
        var userId = GetUserId();
        var productIds = await _aiService.GetRecommendationsAsync(userId, count);

        var products = new List<ProductSuggestionDto>();
        foreach (var id in productIds)
        {
            var product = await _productService.GetProductByIdAsync(id);
            if (product != null)
                products.Add(_mapper.Map<ProductSuggestionDto>(product));
        }

        return Ok(new RecommendationResponseDto
        {
            Recommendations = products,
            RecommendationReason = "Based on your purchase history and browsing behavior"
        });
    }

    [HttpPost("search")]
    [AllowAnonymous]
    [SwaggerOperation(
        Summary = "AI Semantic Product Search",
        Description = "Search products using natural language with AI-powered semantic understanding.")]
    [ProducesResponseType(typeof(ProductListDto), StatusCodes.Status200OK)]
    public async Task<IActionResult> SemanticSearch([FromBody] SemanticSearchDto dto)
    {
        if (!ModelState.IsValid) return BadRequest(ModelState);

        var productIds = await _aiService.SemanticSearchAsync(dto.Query, dto.TopK);
        var products = new List<ProductDto>();

        foreach (var id in productIds)
        {
            var product = await _productService.GetProductByIdAsync(id);
            if (product != null)
                products.Add(product);
        }

        return Ok(new { Query = dto.Query, Results = products, Count = products.Count });
    }

    [HttpPost("generate-description")]
    [Authorize(Roles = "Admin")]
    [SwaggerOperation(
        Summary = "AI Product Description Generator (Admin only)",
        Description = "Generate an SEO-optimized product description using Azure OpenAI GPT-4.")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    public async Task<IActionResult> GenerateDescription([FromBody] GenerateDescriptionDto dto)
    {
        if (!ModelState.IsValid) return BadRequest(ModelState);

        var description = await _aiService.GenerateProductDescriptionAsync(
            dto.ProductName, dto.Category, dto.ExistingDescription);

        return Ok(new { ProductName = dto.ProductName, GeneratedDescription = description });
    }

    [HttpPost("suggest-price")]
    [Authorize(Roles = "Admin")]
    [SwaggerOperation(
        Summary = "AI Price Suggestion (Admin only)",
        Description = "Get AI-powered competitive price suggestions for a product.")]
    [ProducesResponseType(typeof(PriceSuggestionResponseDto), StatusCodes.Status200OK)]
    public async Task<IActionResult> SuggestPrice([FromBody] PriceSuggestionDto dto)
    {
        if (!ModelState.IsValid) return BadRequest(ModelState);

        var suggestionJson = await _aiService.SuggestPriceAsync(dto.ProductName, dto.Category, dto.CurrentPrice);

        try
        {
            dynamic result = JsonConvert.DeserializeObject<dynamic>(suggestionJson)!;
            return Ok(new PriceSuggestionResponseDto
            {
                SuggestedPrice = (decimal)result.suggestedPrice,
                Reasoning = (string)result.reasoning,
                MinPrice = (decimal)result.minPrice,
                MaxPrice = (decimal)result.maxPrice
            });
        }
        catch
        {
            return Ok(new { RawResponse = suggestionJson });
        }
    }

    [HttpPost("analyze-sentiment")]
    [Authorize(Roles = "Admin")]
    [SwaggerOperation(
        Summary = "Analyze text sentiment using Azure Cognitive Services (Admin only)")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    public async Task<IActionResult> AnalyzeSentiment([FromBody] AnalyzeSentimentRequest request)
    {
        var (score, label) = await _aiService.AnalyzeSentimentAsync(request.Text);
        return Ok(new { Text = request.Text, SentimentLabel = label, ConfidenceScore = score });
    }
}

public record AnalyzeSentimentRequest([System.ComponentModel.DataAnnotations.Required] string Text);
