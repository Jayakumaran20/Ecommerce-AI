using Azure;
using Azure.AI.OpenAI;
using Azure.AI.TextAnalytics;
using EcommerceAI.Core.Entities;
using EcommerceAI.Core.Interfaces.Repositories;
using EcommerceAI.Core.Interfaces.Services;
using EcommerceAI.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using Newtonsoft.Json;

namespace EcommerceAI.Infrastructure.Services;

public class AIService : IAIService
{
    private readonly OpenAIClient _openAIClient;
    private readonly TextAnalyticsClient _textAnalyticsClient;
    private readonly AppDbContext _context;
    private readonly IProductRepository _productRepository;
    private readonly ICacheService _cacheService;
    private readonly ILogger<AIService> _logger;
    private readonly string _deploymentName;
    private readonly string _embeddingDeploymentName;

    public AIService(
        IConfiguration config,
        AppDbContext context,
        IProductRepository productRepository,
        ICacheService cacheService,
        ILogger<AIService> logger)
    {
        _context = context;
        _productRepository = productRepository;
        _cacheService = cacheService;
        _logger = logger;

        var openAiEndpoint = config["AzureOpenAI:Endpoint"]!;
        var openAiKey = config["AzureOpenAI:ApiKey"]!;
        _deploymentName = config["AzureOpenAI:DeploymentName"] ?? "gpt-4";
        _embeddingDeploymentName = config["AzureOpenAI:EmbeddingDeploymentName"] ?? "text-embedding-ada-002";

        _openAIClient = new OpenAIClient(new Uri(openAiEndpoint), new AzureKeyCredential(openAiKey));

        var textAnalyticsEndpoint = config["AzureCognitiveServices:Endpoint"]!;
        var textAnalyticsKey = config["AzureCognitiveServices:ApiKey"]!;
        _textAnalyticsClient = new TextAnalyticsClient(
            new Uri(textAnalyticsEndpoint),
            new AzureKeyCredential(textAnalyticsKey));
    }

    public async Task<string> ChatAsync(string userMessage, string sessionId, int userId)
    {
        try
        {
            var recentHistory = await _context.ChatHistories
                .Where(c => c.UserId == userId && c.SessionId == sessionId)
                .OrderByDescending(c => c.CreatedAt)
                .Take(5)
                .OrderBy(c => c.CreatedAt)
                .ToListAsync();

            var featuredProducts = await _productRepository.GetFeaturedProductsAsync(5);
            var productContext = string.Join("\n", featuredProducts.Select(p =>
                $"- {p.Name} (${p.Price}) - {p.Category?.Name} - Rating: {p.AverageRating:F1}/5"));

            var systemPrompt =
                $"You are an intelligent AI shopping assistant for EcommerceAI, a premium online marketplace.\n" +
                $"Your role is to help customers find products, answer questions, and provide personalized recommendations.\n\n" +
                $"Current Featured Products:\n{productContext}\n\n" +
                $"Guidelines:\n" +
                $"- Be friendly, helpful, and concise\n" +
                $"- Suggest relevant products when appropriate\n" +
                $"- Always mention product prices when recommending\n" +
                $"- If asked about orders, shipping, or account issues, direct users to support\n" +
                $"- Today's date is {DateTime.UtcNow:yyyy-MM-dd}";

            var messages = new List<ChatRequestMessage>
            {
                new ChatRequestSystemMessage(systemPrompt)
            };

            foreach (var history in recentHistory)
            {
                messages.Add(new ChatRequestUserMessage(history.UserMessage));
                messages.Add(new ChatRequestAssistantMessage(history.AIResponse));
            }

            messages.Add(new ChatRequestUserMessage(userMessage));

            var chatOptions = new ChatCompletionsOptions(_deploymentName, messages)
            {
                MaxTokens = 800,
                Temperature = 0.7f
            };

            var response = await _openAIClient.GetChatCompletionsAsync(chatOptions);
            var aiResponse = response.Value.Choices[0].Message.Content;

            var chatHistory = new ChatHistory
            {
                UserId = userId,
                SessionId = sessionId,
                UserMessage = userMessage,
                AIResponse = aiResponse,
                CreatedAt = DateTime.UtcNow
            };

            await _context.ChatHistories.AddAsync(chatHistory);
            await _context.SaveChangesAsync();

            return aiResponse;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error in AI chat for user {UserId}", userId);
            return "I apologize, I'm having trouble processing your request right now. Please try again shortly.";
        }
    }

    public async Task<List<int>> GetRecommendationsAsync(int userId, int count = 5)
    {
        var cacheKey = $"recommendations:user:{userId}";
        var cached = await _cacheService.GetAsync<List<int>>(cacheKey);
        if (cached != null) return cached;

        try
        {
            var purchasedProductIds = await _context.OrderItems
                .Where(oi => oi.Order!.UserId == userId)
                .Select(oi => oi.ProductId).Distinct().ToListAsync();

            var candidateProducts = await _context.Products
                .Where(p => p.IsActive && !purchasedProductIds.Contains(p.Id))
                .Include(p => p.Category)
                .ToListAsync();

            var productDescriptions = string.Join("\n", candidateProducts.Take(50).Select(p =>
                $"ID:{p.Id} | {p.Name} | Category:{p.Category?.Name} | Price:${p.Price} | Rating:{p.AverageRating:F1}"));

            var purchasedProducts = await _context.Products
                .Where(p => purchasedProductIds.Contains(p.Id))
                .Select(p => p.Name).ToListAsync();

            var prompt =
                $"Based on a user's purchase history, recommend {count} products.\n\n" +
                $"User's Purchase History: {string.Join(", ", purchasedProducts.Take(10))}\n\n" +
                $"Available Products:\n{productDescriptions}\n\n" +
                $"Return ONLY a JSON array of product IDs (integers), like: [1, 5, 12, 8, 3]\n" +
                $"Choose products that complement the user's interests. No explanation needed.";

            var messages = new List<ChatRequestMessage>
            {
                new ChatRequestSystemMessage("You are a product recommendation AI. Return only valid JSON arrays of integers."),
                new ChatRequestUserMessage(prompt)
            };

            var options = new ChatCompletionsOptions(_deploymentName, messages) { MaxTokens = 100, Temperature = 0.3f };
            var response = await _openAIClient.GetChatCompletionsAsync(options);
            var content = response.Value.Choices[0].Message.Content.Trim();

            content = content.Replace("```json", "").Replace("```", "").Trim();
            var recommendedIds = JsonConvert.DeserializeObject<List<int>>(content) ?? new List<int>();
            var validIds = recommendedIds.Where(id => candidateProducts.Any(p => p.Id == id)).Take(count).ToList();

            if (validIds.Count < count)
            {
                var topRated = candidateProducts
                    .Where(p => !validIds.Contains(p.Id))
                    .OrderByDescending(p => p.AverageRating)
                    .Take(count - validIds.Count)
                    .Select(p => p.Id);
                validIds.AddRange(topRated);
            }

            await _cacheService.SetAsync(cacheKey, validIds, TimeSpan.FromMinutes(30));
            return validIds;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error generating recommendations for user {UserId}", userId);
            var fallback = await _context.Products
                .Where(p => p.IsActive)
                .OrderByDescending(p => p.AverageRating)
                .Take(count).Select(p => p.Id).ToListAsync();
            return fallback;
        }
    }

    public async Task<string> GenerateProductDescriptionAsync(string productName, string category, string? existingDescription = null)
    {
        try
        {
            var existingPart = existingDescription != null
                ? $"\nExisting Description (improve this): {existingDescription}\n"
                : string.Empty;

            var prompt =
                $"Generate a compelling, SEO-optimized product description for an e-commerce listing.\n\n" +
                $"Product Name: {productName}\n" +
                $"Category: {category}\n" +
                existingPart +
                $"\nRequirements:\n" +
                $"- 2-3 paragraphs, engaging and persuasive\n" +
                $"- Highlight key benefits and features\n" +
                $"- Include relevant keywords naturally\n" +
                $"- Professional yet friendly tone\n" +
                $"- End with a compelling call-to-action";

            var messages = new List<ChatRequestMessage>
            {
                new ChatRequestSystemMessage("You are an expert e-commerce copywriter who creates compelling product descriptions."),
                new ChatRequestUserMessage(prompt)
            };

            var options = new ChatCompletionsOptions(_deploymentName, messages) { MaxTokens = 500, Temperature = 0.7f };
            var response = await _openAIClient.GetChatCompletionsAsync(options);
            return response.Value.Choices[0].Message.Content;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error generating product description for {ProductName}", productName);
            return existingDescription ?? string.Empty;
        }
    }

    public async Task<(double Score, string Label)> AnalyzeSentimentAsync(string text)
    {
        try
        {
            var response = await _textAnalyticsClient.AnalyzeSentimentAsync(text);
            var result = response.Value;

            var label = result.Sentiment.ToString();
            var score = result.Sentiment switch
            {
                TextSentiment.Positive => result.ConfidenceScores.Positive,
                TextSentiment.Negative => result.ConfidenceScores.Negative,
                _ => result.ConfidenceScores.Neutral
            };

            return (score, label);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error analyzing sentiment");
            return (0.5, "Neutral");
        }
    }

    public async Task<List<int>> SemanticSearchAsync(string query, int topK = 10)
    {
        var cacheKey = $"semantic_search:{query.ToLower().GetHashCode()}:{topK}";
        var cached = await _cacheService.GetAsync<List<int>>(cacheKey);
        if (cached != null) return cached;

        try
        {
            var queryEmbedding = await GetEmbeddingAsync(query);
            var products = await _productRepository.GetAllProductsWithEmbeddingsAsync();

            var similarities = new List<(int ProductId, double Similarity)>();

            foreach (var product in products)
            {
                if (product.Embedding?.EmbeddingJson == null) continue;

                var productEmbedding = JsonConvert.DeserializeObject<float[]>(product.Embedding.EmbeddingJson);
                if (productEmbedding == null) continue;

                var similarity = CosineSimilarity(queryEmbedding, productEmbedding);
                similarities.Add((product.Id, similarity));
            }

            var topResults = similarities
                .OrderByDescending(s => s.Similarity)
                .Take(topK)
                .Select(s => s.ProductId)
                .ToList();

            await _cacheService.SetAsync(cacheKey, topResults, TimeSpan.FromMinutes(10));
            return topResults;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error in semantic search for query: {Query}", query);
            return new List<int>();
        }
    }

    public async Task GenerateAndStoreEmbeddingAsync(int productId, string productText)
    {
        try
        {
            var embedding = await GetEmbeddingAsync(productText);
            var embeddingJson = JsonConvert.SerializeObject(embedding);

            var existing = await _context.ProductEmbeddings.FirstOrDefaultAsync(e => e.ProductId == productId);
            if (existing != null)
            {
                existing.EmbeddingJson = embeddingJson;
                existing.UpdatedAt = DateTime.UtcNow;
            }
            else
            {
                await _context.ProductEmbeddings.AddAsync(new ProductEmbedding
                {
                    ProductId = productId,
                    EmbeddingJson = embeddingJson,
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
                });
            }
            await _context.SaveChangesAsync();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error generating embedding for product {ProductId}", productId);
        }
    }

    public async Task<string> SuggestPriceAsync(string productName, string category, decimal currentPrice)
    {
        try
        {
            var prompt =
                $"As a pricing AI expert for an e-commerce platform, analyze and suggest competitive pricing.\n\n" +
                $"Product: {productName}\n" +
                $"Category: {category}\n" +
                $"Current Price: ${currentPrice}\n\n" +
                $"Provide a JSON response with:\n" +
                "{\n" +
                "  \"suggestedPrice\": <decimal>,\n" +
                "  \"minPrice\": <decimal>,\n" +
                "  \"maxPrice\": <decimal>,\n" +
                "  \"reasoning\": \"<brief explanation>\"\n" +
                "}\n\n" +
                "Base your suggestion on typical market rates for this product category.";

            var messages = new List<ChatRequestMessage>
            {
                new ChatRequestSystemMessage("You are a pricing strategist AI. Return valid JSON only."),
                new ChatRequestUserMessage(prompt)
            };

            var options = new ChatCompletionsOptions(_deploymentName, messages) { MaxTokens = 300, Temperature = 0.3f };
            var response = await _openAIClient.GetChatCompletionsAsync(options);
            return response.Value.Choices[0].Message.Content;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error suggesting price for {ProductName}", productName);
            return JsonConvert.SerializeObject(new
            {
                suggestedPrice = currentPrice,
                minPrice = currentPrice * 0.9m,
                maxPrice = currentPrice * 1.1m,
                reasoning = "Unable to analyze pricing at this time."
            });
        }
    }

    private async Task<float[]> GetEmbeddingAsync(string text)
    {
        var options = new EmbeddingsOptions(_embeddingDeploymentName, new[] { text });
        var response = await _openAIClient.GetEmbeddingsAsync(options);
        return response.Value.Data[0].Embedding.ToArray();
    }

    private static double CosineSimilarity(float[] a, float[] b)
    {
        if (a.Length != b.Length) return 0;
        double dot = 0, normA = 0, normB = 0;
        for (int i = 0; i < a.Length; i++)
        {
            dot += a[i] * b[i];
            normA += a[i] * a[i];
            normB += b[i] * b[i];
        }
        return normA == 0 || normB == 0 ? 0 : dot / (Math.Sqrt(normA) * Math.Sqrt(normB));
    }
}
