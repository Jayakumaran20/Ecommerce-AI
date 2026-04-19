# EcommerceAI — AI-Powered E-Commerce Platform

> A production-ready, cloud-native e-commerce REST API built on **.NET 6**, **SQL Server**, **Redis**, and **Azure AI** services, containerized with **Docker**, and deployed via **GitHub Actions CI/CD** to **Azure App Service**.

[![CI/CD Pipeline](https://github.com/your-org/EcommerceAI/actions/workflows/ci-cd.yml/badge.svg)](https://github.com/your-org/EcommerceAI/actions)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![.NET 6](https://img.shields.io/badge/.NET-6.0-purple)](https://dotnet.microsoft.com/)
[![Docker](https://img.shields.io/badge/Docker-Ready-blue)](https://www.docker.com/)

---

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                              CLIENT LAYER                                       │
│         Web Browser / Mobile App / Postman / Frontend SPA                       │
└────────────────────────────────┬────────────────────────────────────────────────┘
                                 │ HTTPS
                                 ▼
┌─────────────────────────────────────────────────────────────────────────────────┐
│                           AZURE APP SERVICE                                      │
│  ┌─────────────────────────────────────────────────────────────────────────┐    │
│  │                     EcommerceAI.API (.NET 6)                            │    │
│  │                                                                         │    │
│  │  ┌──────────────┐  ┌──────────────┐  ┌────────────┐  ┌──────────────┐ │    │
│  │  │ AuthController│  │ProductsCtrlr │  │CartCtrlr   │  │  AIController│ │    │
│  │  │  /auth/*      │  │ /products/*  │  │  /cart/*   │  │  /ai/*       │ │    │
│  │  └──────┬───────┘  └──────┬───────┘  └─────┬──────┘  └──────┬───────┘ │    │
│  │         │                 │                 │                 │         │    │
│  │  ┌──────▼─────────────────▼─────────────────▼─────────────────▼───────┐│    │
│  │  │              Exception Handling Middleware                          ││    │
│  │  │         JWT Authentication Middleware   Serilog Logging             ││    │
│  │  └────────────────────────────────────────────────────────────────────┘│    │
│  └──────────────────────────────────┬──────────────────────────────────────┘    │
└─────────────────────────────────────│──────────────────────────────────────────┘
                                      │
          ┌───────────────────────────┼────────────────────────────┐
          │                           │                            │
          ▼                           ▼                            ▼
┌─────────────────┐         ┌─────────────────┐          ┌─────────────────┐
│  APPLICATION    │         │  INFRASTRUCTURE │          │   AZURE AI      │
│     LAYER       │         │     LAYER       │          │   SERVICES      │
│                 │         │                 │          │                 │
│ AuthService     │         │ UserRepository  │          │ Azure OpenAI    │
│ ProductService  │────────▶│ ProductRepo     │          │  (GPT-4)        │
│ CartService     │         │ CartRepository  │          │  ┌───────────┐  │
│ OrderService    │         │ OrderRepository │          │  │ Chatbot   │  │
│ ReviewService   │         │ ReviewRepo      │          │  │ Recommend │  │
│ MappingProfile  │         │                 │          │  │ Desc Gen  │  │
│ (AutoMapper)    │         │ AppDbContext     │          │  │ Pricing   │  │
└─────────────────┘         │ (EF Core 6)     │          │  └───────────┘  │
          │                 └───────┬─────────┘          │                 │
          │                         │                     │ Azure Cognitive │
          ▼                         │                     │  Services       │
┌─────────────────┐                 │                     │  ┌───────────┐  │
│   CORE LAYER    │                 │                     │  │ Sentiment │  │
│                 │                 │                     │  │ Analysis  │  │
│ Entities:       │                 │                     │  └───────────┘  │
│  User           │                 │                     └────────┬────────┘
│  Product        │                 │                              │
│  Category       │                 ▼                              │
│  Cart/Order     │       ┌─────────────────┐                     │
│  Review         │       │   SQL SERVER    │◀────────────────────┘
│  ChatHistory    │       │  (Azure SQL /   │
│                 │       │   Docker MSSQL) │
│ Interfaces:     │       │                 │
│  IRepository<T> │       │ Tables:         │
│  IAIService     │       │  Users          │
│  ICacheService  │       │  Products       │
│  IAuthService   │       │  Categories     │
│  ITokenService  │       │  Cart/CartItems │
└─────────────────┘       │  Orders/Items   │
                          │  Reviews        │
                          │  ChatHistories  │
                          │  ProductEmbed.  │
                          └────────┬────────┘
                                   │
                          ┌────────▼────────┐
                          │  REDIS CACHE    │
                          │  (Cache-Aside)  │
                          │                 │
                          │ Cached Items:   │
                          │  Product lists  │
                          │  Product detail │
                          │  Featured prods │
                          │  AI Recommends  │
                          │  Semantic srch  │
                          └─────────────────┘

─────────────────────────────────────────────────────────
                  GITHUB ACTIONS CI/CD
─────────────────────────────────────────────────────────

  [Push to main] ──▶ [Build & Test] ──▶ [Security Scan]
                           │
                    [Docker Build & Push]
                    (GitHub Container Registry)
                           │
                    [Deploy Azure App Service]
                    (Production Slot)

  [Push to develop] ──▶ [Build & Test] ──▶ [Deploy Staging]
─────────────────────────────────────────────────────────
```

---

## Features

### Core E-Commerce
| Feature | Description |
|---------|-------------|
| **JWT Auth** | Access + Refresh token pair with role-based authorization (Customer/Admin) |
| **Product Catalog** | Paginated, filterable, sortable product listings with categories |
| **Shopping Cart** | Add, update quantity, remove, clear — with stock validation |
| **Order Management** | Place orders from cart, order history, status tracking |
| **Reviews & Ratings** | Product reviews with automated sentiment scoring |
| **Admin Dashboard** | Full control over products, categories, users, and orders |
| **Redis Caching** | Cache-aside pattern on product catalog — 10-20min TTL |

### AI Features (Azure OpenAI + Azure Cognitive Services)
| Feature | Endpoint | Description |
|---------|----------|-------------|
| 🤖 **Shopping Chatbot** | `POST /api/v1/ai/chat` | GPT-4 powered assistant with conversation history |
| 🎯 **Recommendations** | `GET /api/v1/ai/recommendations` | Personalized picks based on purchase history |
| 🔍 **Semantic Search** | `POST /api/v1/ai/search` | Natural language product search via vector embeddings |
| 📝 **Description Gen** | `POST /api/v1/ai/generate-description` | AI-generated SEO-optimized product descriptions |
| 💰 **Price Suggestion** | `POST /api/v1/ai/suggest-price` | Competitive pricing analysis from GPT-4 |
| 😊 **Sentiment Analysis** | Auto on every review | Azure Text Analytics scores review sentiment |

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | ASP.NET Core 6 Web API |
| Database | SQL Server (Azure SQL / Docker MSSQL) |
| ORM | Entity Framework Core 6 (Code-First, Migrations) |
| Cache | Redis (StackExchange.Redis) |
| AI/ML | Azure OpenAI Service (GPT-4, text-embedding-ada-002) |
| AI/NLP | Azure Cognitive Services Text Analytics |
| Auth | JWT Bearer + Refresh Tokens |
| Mapping | AutoMapper |
| Logging | Serilog (Console + File + AppInsights) |
| Docs | Swagger / OpenAPI 3.0 (Swashbuckle) |
| Container | Docker (multi-stage build) |
| Orchestration | Docker Compose |
| CI/CD | GitHub Actions → Azure App Service |
| Security | BCrypt password hashing, CORS, HTTPS |

---

## Project Structure

```
EcommerceAI/
├── src/
│   ├── EcommerceAI.Core/              # Domain layer — zero dependencies
│   │   ├── Entities/                  # User, Product, Cart, Order, Review...
│   │   ├── Enums/                     # UserRole, OrderStatus, PaymentStatus
│   │   └── Interfaces/                # Repository + Service contracts
│   │       ├── Repositories/
│   │       └── Services/
│   ├── EcommerceAI.Application/       # Business logic layer
│   │   ├── DTOs/                      # Request/response models
│   │   ├── Services/                  # AuthService, ProductService, etc.
│   │   └── Mappings/                  # AutoMapper profile
│   ├── EcommerceAI.Infrastructure/    # External concerns layer
│   │   ├── Data/                      # AppDbContext + EF Configurations
│   │   ├── Repositories/              # EF Core repository implementations
│   │   └── Services/                  # TokenService, CacheService, AIService
│   └── EcommerceAI.API/               # Presentation layer
│       ├── Controllers/               # Auth, Products, Cart, Orders, AI, Admin
│       ├── Middleware/                # Global exception handling
│       ├── Extensions/                # DI service registrations
│       ├── Program.cs                 # App bootstrap
│       └── appsettings.json           # Configuration
├── .github/workflows/ci-cd.yml        # GitHub Actions pipeline
├── Dockerfile                         # Multi-stage Docker build
├── docker-compose.yml                 # Full local stack (API + SQL + Redis)
└── README.md
```

---

## Quick Start

### Option 1 — Docker Compose (Recommended)

```bash
# Clone the repository
git clone https://github.com/your-org/EcommerceAI.git
cd EcommerceAI

# Copy and configure environment
cp src/EcommerceAI.API/appsettings.json src/EcommerceAI.API/appsettings.Production.json
# Edit appsettings.Production.json with your Azure AI keys

# Start the full stack (API + SQL Server + Redis)
docker-compose up --build

# API is live at: http://localhost:5000
# Swagger UI:    http://localhost:5000 (root redirects)
```

### Option 2 — Local Development

**Prerequisites:** .NET 6 SDK, SQL Server, Redis

```bash
# 1. Restore packages
dotnet restore EcommerceAI.sln

# 2. Configure connection strings in appsettings.Development.json

# 3. Apply database migrations
cd src/EcommerceAI.API
dotnet ef database update --project ../EcommerceAI.Infrastructure

# 4. Run the API
dotnet run

# Swagger: https://localhost:5001
```

---

## Configuration

Edit `src/EcommerceAI.API/appsettings.json`:

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=...;Database=EcommerceAI;...",
    "Redis": "localhost:6379"
  },
  "JwtSettings": {
    "Secret": "YOUR_JWT_SECRET_MIN_32_CHARS",
    "Issuer": "EcommerceAI",
    "Audience": "EcommerceAIUsers",
    "ExpiryMinutes": "60"
  },
  "AzureOpenAI": {
    "Endpoint": "https://YOUR_RESOURCE.openai.azure.com/",
    "ApiKey": "YOUR_API_KEY",
    "DeploymentName": "gpt-4",
    "EmbeddingDeploymentName": "text-embedding-ada-002"
  },
  "AzureCognitiveServices": {
    "Endpoint": "https://YOUR_RESOURCE.cognitiveservices.azure.com/",
    "ApiKey": "YOUR_KEY"
  }
}
```

### GitHub Actions Secrets Required

| Secret | Description |
|--------|-------------|
| `AZURE_WEBAPP_PUBLISH_PROFILE` | Azure App Service publish profile XML |
| `AZURE_WEBAPP_STAGING_PUBLISH_PROFILE` | Staging slot publish profile |
| `CODECOV_TOKEN` | Codecov.io token (optional) |

---

## API Reference

### Authentication

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/v1/auth/register` | Public | Register new account |
| POST | `/api/v1/auth/login` | Public | Login → JWT tokens |
| POST | `/api/v1/auth/refresh` | Public | Refresh access token |
| POST | `/api/v1/auth/logout` | Bearer | Revoke refresh token |
| POST | `/api/v1/auth/change-password` | Bearer | Change password |

### Products

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/v1/products` | Public | Get paginated catalog |
| GET | `/api/v1/products/featured` | Public | Get featured products |
| GET | `/api/v1/products/{id}` | Public | Get product details |
| POST | `/api/v1/products` | Admin | Create product |
| PUT | `/api/v1/products/{id}` | Admin | Update product |
| DELETE | `/api/v1/products/{id}` | Admin | Soft-delete product |

### Cart

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/v1/cart` | Bearer | Get my cart |
| POST | `/api/v1/cart/items` | Bearer | Add item to cart |
| PUT | `/api/v1/cart/items/{productId}` | Bearer | Update item quantity |
| DELETE | `/api/v1/cart/items/{productId}` | Bearer | Remove item |
| DELETE | `/api/v1/cart` | Bearer | Clear cart |

### Orders

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/v1/orders` | Bearer | Place order from cart |
| GET | `/api/v1/orders/my-orders` | Bearer | My order history |
| GET | `/api/v1/orders/{id}` | Bearer | Order details |
| GET | `/api/v1/orders` | Admin | All orders (paginated) |
| PUT | `/api/v1/orders/{id}/status` | Admin | Update order status |

### AI Features

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/v1/ai/chat` | Bearer | AI shopping chatbot |
| GET | `/api/v1/ai/recommendations` | Bearer | Personalized recommendations |
| POST | `/api/v1/ai/search` | Public | Semantic product search |
| POST | `/api/v1/ai/generate-description` | Admin | AI product description |
| POST | `/api/v1/ai/suggest-price` | Admin | AI price suggestion |
| POST | `/api/v1/ai/analyze-sentiment` | Admin | Text sentiment analysis |

---

## Database Schema

```sql
Users          (Id, FirstName, LastName, Email, PasswordHash, Role, IsActive, RefreshToken, ...)
Categories     (Id, Name, Description, ImageUrl, IsActive)
Products       (Id, Name, Description, AIGeneratedDescription, Price, DiscountedPrice,
                Stock, CategoryId, ImageUrl, Tags, Brand, SKU, AverageRating, IsFeatured, ...)
Cart           (Id, UserId)
CartItems      (Id, CartId, ProductId, Quantity, UnitPrice)
Orders         (Id, UserId, Status, PaymentStatus, SubTotal, TaxAmount, TotalAmount,
                ShippingAddress, ...)
OrderItems     (Id, OrderId, ProductId, Quantity, UnitPrice, TotalPrice)
Reviews        (Id, UserId, ProductId, Rating, Comment, SentimentScore, SentimentLabel,
                IsVerifiedPurchase)
ChatHistories  (Id, UserId, SessionId, UserMessage, AIResponse, CreatedAt)
ProductEmbed.  (Id, ProductId, EmbeddingJson, UpdatedAt)
```

---

## Redis Caching Strategy

Cache-aside pattern is applied to the product catalog:

```
Request → Check Redis
    ├── HIT  → Return cached data (fast path ~1ms)
    └── MISS → Query SQL Server → Store in Redis → Return data

Cache Keys:
  products:list:{page}:{size}:{filters}  TTL: 10 min
  products:detail:{id}                   TTL: 15 min
  products:featured:{count}              TTL: 20 min
  recommendations:user:{userId}          TTL: 30 min
  semantic_search:{queryHash}:{topK}     TTL: 10 min

Cache Invalidation:
  On product CREATE/UPDATE/DELETE → Remove products:* pattern
```

---

## AI Architecture Deep Dive

### 1. Shopping Chatbot
- Maintains conversation history per `sessionId` in `ChatHistories` table
- System prompt includes real-time featured products and current date
- Provides contextual product suggestions alongside responses

### 2. Product Recommendations
- Fetches user's purchase history via `OrderItems`
- Sends product catalog + history to GPT-4 with structured prompt
- Falls back to top-rated products if AI unavailable
- Results cached in Redis for 30 minutes

### 3. Semantic Search (Vector Similarity)
- Products have `text-embedding-ada-002` embeddings stored as JSON
- Embeddings auto-generated on product create/update (background task)
- Query is embedded at runtime → cosine similarity against all product vectors
- Returns top-K most semantically similar products

### 4. Sentiment Analysis
- Every review submission triggers `Azure Text Analytics` sentiment scoring
- Returns `Positive/Negative/Neutral` label + confidence score (0.0-1.0)
- Stored on the review for admin analytics and filtering

### 5. AI Description Generator
- Admin provides product name + category
- GPT-4 generates 2-3 paragraph SEO-optimized copy
- Stored as `AIGeneratedDescription` separate from manual description

---

## Security

- **Passwords**: BCrypt with work factor 11 (adaptive)
- **JWT**: HS256 signed, 1-hour expiry, refresh token rotation
- **Refresh Tokens**: Stored hashed in DB, 7-day expiry, single-use rotation
- **Authorization**: Role-based (`[Authorize(Roles = "Admin")]`)
- **HTTPS**: Enforced in production, HSTS
- **CORS**: Domain whitelist in production, open in development
- **SQL Injection**: Prevented by EF Core parameterized queries
- **XSS**: JSON content-type enforcement, no HTML rendering
- **Sensitive config**: Never committed (`.gitignore` covers `appsettings.Production.json`)

---

## Seeded Admin Credentials

The database is seeded with an admin account for immediate testing:

| Field | Value |
|-------|-------|
| Email | `admin@ecommerceai.com` |
| Password | `Admin@123` |
| Role | Admin |

> **Important:** Change this password immediately in production!

---

## Running Database Migrations

```bash
# From solution root
dotnet ef migrations add InitialCreate \
  --project src/EcommerceAI.Infrastructure \
  --startup-project src/EcommerceAI.API

dotnet ef database update \
  --project src/EcommerceAI.Infrastructure \
  --startup-project src/EcommerceAI.API
```

---

## Health Check

```
GET /health
→ 200 OK  (database reachable, app healthy)
→ 503 ServiceUnavailable  (database unreachable)
```

---

## License

MIT License — see [LICENSE](LICENSE) for details.

---

*Built with .NET 6, Azure OpenAI, Azure Cognitive Services, Redis, SQL Server, Docker & GitHub Actions.*
