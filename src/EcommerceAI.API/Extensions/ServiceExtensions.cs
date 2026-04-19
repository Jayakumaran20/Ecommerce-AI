using System.Text;
using EcommerceAI.Application.Mappings;
using EcommerceAI.Application.Services;
using EcommerceAI.Core.Interfaces.Repositories;
using EcommerceAI.Core.Interfaces.Services;
using EcommerceAI.Infrastructure.Data;
using EcommerceAI.Infrastructure.Repositories;
using EcommerceAI.Infrastructure.Services;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using StackExchange.Redis;

namespace EcommerceAI.API.Extensions;

public static class ServiceExtensions
{
    public static IServiceCollection AddDatabaseServices(this IServiceCollection services, IConfiguration config)
    {
        services.AddDbContext<AppDbContext>(options =>
            options.UseSqlServer(config.GetConnectionString("DefaultConnection"),
                x => x.MigrationsAssembly("EcommerceAI.Infrastructure")));
        return services;
    }

    public static IServiceCollection AddRedisCache(this IServiceCollection services, IConfiguration config)
    {
        var redisConnection = config.GetConnectionString("Redis") ?? "localhost:6379";

        var configOptions = ConfigurationOptions.Parse(redisConnection);
        configOptions.AbortOnConnectFail = false;
        configOptions.ConnectTimeout = 10000;
        configOptions.SyncTimeout = 10000;
        configOptions.ReconnectRetryPolicy = new ExponentialRetry(5000);
        configOptions.CertificateValidation += (_, _, _, _) => true; // Allow Redis Cloud SSL cert

        services.AddSingleton<IConnectionMultiplexer>(
            ConnectionMultiplexer.Connect(configOptions));
        services.AddScoped<ICacheService, CacheService>();
        return services;
    }

    public static IServiceCollection AddJwtAuthentication(this IServiceCollection services, IConfiguration config)
    {
        var jwtSettings = config.GetSection("JwtSettings");
        var key = Encoding.UTF8.GetBytes(jwtSettings["Secret"]!);

        services.AddAuthentication(options =>
        {
            options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
            options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
        })
        .AddJwtBearer(options =>
        {
            options.TokenValidationParameters = new TokenValidationParameters
            {
                ValidateIssuer = true,
                ValidateAudience = true,
                ValidateLifetime = true,
                ValidateIssuerSigningKey = true,
                ValidIssuer = jwtSettings["Issuer"],
                ValidAudience = jwtSettings["Audience"],
                IssuerSigningKey = new SymmetricSecurityKey(key),
                ClockSkew = TimeSpan.Zero
            };

            options.Events = new JwtBearerEvents
            {
                OnAuthenticationFailed = ctx =>
                {
                    if (ctx.Exception is SecurityTokenExpiredException)
                        ctx.Response.Headers.Append("Token-Expired", "true");
                    return Task.CompletedTask;
                }
            };
        });

        return services;
    }

    public static IServiceCollection AddRepositories(this IServiceCollection services)
    {
        services.AddScoped<IUserRepository, UserRepository>();
        services.AddScoped<IProductRepository, ProductRepository>();
        services.AddScoped<ICategoryRepository, CategoryRepository>();
        services.AddScoped<ICartRepository, CartRepository>();
        services.AddScoped<IOrderRepository, OrderRepository>();
        services.AddScoped<IReviewRepository, ReviewRepository>();
        return services;
    }

    public static IServiceCollection AddApplicationServices(this IServiceCollection services)
    {
        services.AddScoped<ITokenService, TokenService>();
        services.AddScoped<IAuthService, AuthService>();
        services.AddScoped<IAIService, AIService>();
        services.AddScoped<ProductService>();
        services.AddScoped<CartService>();
        services.AddScoped<OrderService>();
        services.AddScoped<ReviewService>();
        services.AddAutoMapper(typeof(MappingProfile));
        return services;
    }

    public static IServiceCollection AddSwaggerDocumentation(this IServiceCollection services)
    {
        services.AddSwaggerGen(options =>
        {
            options.SwaggerDoc("v1", new OpenApiInfo
            {
                Title = "EcommerceAI API",
                Version = "v1",
                Description = """
                    A complete E-commerce API powered by Azure OpenAI and Azure Cognitive Services.

                    **AI Features:**
                    - 🤖 Shopping Assistant Chatbot (Azure OpenAI GPT-4)
                    - 🎯 Personalized Product Recommendations
                    - 🔍 Semantic Product Search (Vector Embeddings)
                    - 📝 AI Product Description Generator
                    - 💰 AI Price Suggestion Engine
                    - 😊 Sentiment Analysis on Reviews (Azure Cognitive Services)

                    **Auth:** Use the /api/v1/auth/login endpoint to get a JWT token, then click Authorize.
                    """,
                Contact = new OpenApiContact { Name = "EcommerceAI Support", Email = "support@ecommerceai.com" }
            });

            options.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
            {
                Name = "Authorization",
                Type = SecuritySchemeType.Http,
                Scheme = "Bearer",
                BearerFormat = "JWT",
                In = ParameterLocation.Header,
                Description = "Enter your JWT token. Example: Bearer eyJhbGc..."
            });

            options.AddSecurityRequirement(new OpenApiSecurityRequirement
            {
                {
                    new OpenApiSecurityScheme
                    {
                        Reference = new OpenApiReference { Type = ReferenceType.SecurityScheme, Id = "Bearer" }
                    },
                    Array.Empty<string>()
                }
            });

            options.EnableAnnotations();
        });

        return services;
    }
}
