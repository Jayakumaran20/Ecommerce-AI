using AutoMapper;
using EcommerceAI.Application.DTOs.Review;
using EcommerceAI.Core.Entities;
using EcommerceAI.Core.Interfaces.Repositories;
using EcommerceAI.Core.Interfaces.Services;

namespace EcommerceAI.Application.Services;

public class ReviewService
{
    private readonly IReviewRepository _reviewRepository;
    private readonly IProductRepository _productRepository;
    private readonly IOrderRepository _orderRepository;
    private readonly IAIService _aiService;
    private readonly IMapper _mapper;

    public ReviewService(
        IReviewRepository reviewRepository,
        IProductRepository productRepository,
        IOrderRepository orderRepository,
        IAIService aiService,
        IMapper mapper)
    {
        _reviewRepository = reviewRepository;
        _productRepository = productRepository;
        _orderRepository = orderRepository;
        _aiService = aiService;
        _mapper = mapper;
    }

    public async Task<IEnumerable<ReviewDto>> GetProductReviewsAsync(int productId)
    {
        var reviews = await _reviewRepository.GetReviewsByProductIdAsync(productId);
        return _mapper.Map<IEnumerable<ReviewDto>>(reviews);
    }

    public async Task<ReviewDto> CreateReviewAsync(int userId, CreateReviewDto dto)
    {
        var product = await _productRepository.GetByIdAsync(dto.ProductId)
            ?? throw new KeyNotFoundException($"Product {dto.ProductId} not found.");

        var existingReview = await _reviewRepository.GetUserReviewForProductAsync(userId, dto.ProductId);
        if (existingReview != null)
            throw new InvalidOperationException("You have already reviewed this product.");

        var purchasedIds = await _orderRepository.GetPurchasedProductIdsByUserAsync(userId);
        var isVerifiedPurchase = purchasedIds.Contains(dto.ProductId);

        var (sentimentScore, sentimentLabel) = await _aiService.AnalyzeSentimentAsync(dto.Comment);

        var review = new Review
        {
            UserId = userId,
            ProductId = dto.ProductId,
            Rating = dto.Rating,
            Comment = dto.Comment,
            SentimentScore = sentimentScore,
            SentimentLabel = sentimentLabel,
            IsVerifiedPurchase = isVerifiedPurchase,
            CreatedAt = DateTime.UtcNow
        };

        await _reviewRepository.AddAsync(review);
        await _reviewRepository.SaveChangesAsync();

        var avgRating = await _reviewRepository.GetAverageRatingForProductAsync(dto.ProductId);
        var totalReviews = await _reviewRepository.CountAsync(r => r.ProductId == dto.ProductId);
        product.AverageRating = avgRating;
        product.TotalReviews = totalReviews;
        _productRepository.Update(product);
        await _productRepository.SaveChangesAsync();

        var savedReview = await _reviewRepository.FirstOrDefaultAsync(r => r.Id == review.Id);
        return _mapper.Map<ReviewDto>(savedReview);
    }

    public async Task<bool> DeleteReviewAsync(int reviewId, int userId, bool isAdmin = false)
    {
        var review = await _reviewRepository.GetByIdAsync(reviewId)
            ?? throw new KeyNotFoundException($"Review {reviewId} not found.");

        if (!isAdmin && review.UserId != userId)
            throw new UnauthorizedAccessException("Access denied.");

        _reviewRepository.Remove(review);
        await _reviewRepository.SaveChangesAsync();

        var avgRating = await _reviewRepository.GetAverageRatingForProductAsync(review.ProductId);
        var totalReviews = await _reviewRepository.CountAsync(r => r.ProductId == review.ProductId);
        var product = await _productRepository.GetByIdAsync(review.ProductId);
        if (product != null)
        {
            product.AverageRating = avgRating;
            product.TotalReviews = totalReviews;
            _productRepository.Update(product);
            await _productRepository.SaveChangesAsync();
        }

        return true;
    }
}
