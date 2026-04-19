namespace EcommerceAI.Core.Interfaces.Services;

public interface IAIService
{
    Task<string> ChatAsync(string userMessage, string sessionId, int userId);
    Task<List<int>> GetRecommendationsAsync(int userId, int count = 5);
    Task<string> GenerateProductDescriptionAsync(string productName, string category, string? existingDescription = null);
    Task<(double Score, string Label)> AnalyzeSentimentAsync(string text);
    Task<List<int>> SemanticSearchAsync(string query, int topK = 10);
    Task GenerateAndStoreEmbeddingAsync(int productId, string productText);
    Task<string> SuggestPriceAsync(string productName, string category, decimal currentPrice);
}
