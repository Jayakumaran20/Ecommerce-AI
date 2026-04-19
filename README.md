<div align="center">

# EcommerceAI

### AI-Powered Full-Stack E-Commerce Platform

**ASP.NET Core 8** · **Angular 19** · **Azure OpenAI GPT-4** · **Redis** · **SQL Server** · **Docker**

[![CI/CD Pipeline](https://github.com/Jayakumaran20/Ecommerce-AI/actions/workflows/ci-cd.yml/badge.svg)](https://github.com/Jayakumaran20/Ecommerce-AI/actions)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![.NET 8](https://img.shields.io/badge/.NET-8.0-512BD4?logo=dotnet)](https://dotnet.microsoft.com/)
[![Angular 19](https://img.shields.io/badge/Angular-19-DD0031?logo=angular)](https://angular.dev/)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?logo=docker)](https://www.docker.com/)
[![Azure](https://img.shields.io/badge/Azure-Deployed-0078D4?logo=microsoftazure)](https://azure.microsoft.com/)

A production-ready, cloud-native e-commerce platform with integrated GPT-4 AI features — semantic search, personalized recommendations, AI-written product descriptions, and a real-time shopping chatbot. All prices displayed in **Indian Rupee (₹)**.

[Features](#features) · [Tech Stack](#tech-stack) · [Quick Start](#quick-start) · [API Reference](#api-reference) · [Architecture](#architecture)

</div>

---

## What Makes This Special?

| | Feature |
|--|---------|
| **GPT-4 Chatbot** | A floating AI assistant that answers product questions in natural language, remembers conversation context, and suggests relevant items from the live catalog |
| **Semantic Search** | Find products using natural language — *"something warm for winter under ₹2000"* — powered by `text-embedding-ada-002` vector similarity |
| **AI Recommendations** | GPT-4 analyzes purchase history and generates personalized product picks, cached for speed |
| **Sentiment Analysis** | Every review is automatically scored by Azure Text Analytics (Positive / Negative / Neutral + confidence) |
| **AI Price Suggestion** | Admins get GPT-4-powered competitive pricing analysis for any product |
| **AI Description Gen** | One click generates SEO-optimized, 2–3 paragraph product copy via GPT-4 |

---

## Architecture

```
╔══════════════════════════════════════════════════════════════════════════╗
║                        ANGULAR 19  SPA  (Frontend)                       ║
║                                                                          ║
║  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐  ║
║  │  Home    │  │ Products │  │   Cart   │  │  Orders  │  │  Admin   │  ║
║  │  Page    │  │ Catalog  │  │Checkout  │  │ History  │  │Dashboard │  ║
║  └──────────┘  └──────────┘  └──────────┘  └──────────┘  └──────────┘  ║
║                                                                          ║
║  Tailwind CSS 3.4 · Angular Material 19 · RxJS 7.8 · TypeScript 5.7     ║
║  OnPush Change Detection · Debounced Search · JWT Interceptors           ║
╚══════════════════════════════════════╦═══════════════════════════════════╝
                                       ║  HTTPS / REST
                                       ▼
╔══════════════════════════════════════════════════════════════════════════╗
║                    ASP.NET CORE 8  WEB API  (Backend)                    ║
║                                                                          ║
║  Auth · Products · Cart · Orders · Categories · Reviews · AI · Admin     ║
║                                                                          ║
║  JWT Bearer Auth · FluentValidation · AutoMapper · Serilog · Swagger     ║
╚════════╦═══════════════════╦═════════════════════╦════════════════════════╝
         ║                   ║                     ║
         ▼                   ▼                     ▼
  ┌─────────────┐   ┌────────────────┐   ┌─────────────────────┐
  │  SQL SERVER │   │  REDIS CACHE   │   │   AZURE AI SERVICES │
  │             │   │                │   │                     │
  │  EF Core 8  │   │  Cache-Aside   │   │  Azure OpenAI GPT-4 │
  │  10 tables  │   │  512 MB limit  │   │  text-embedding-    │
  │  Code-First │   │  10–30 min TTL │   │    ada-002          │
  │  Migrations │   │  Pattern evict │   │  Text Analytics     │
  └─────────────┘   └────────────────┘   └─────────────────────┘
```

### Clean Architecture (Backend)

```
EcommerceAI.Core           ← Zero dependencies. Entities + Interfaces.
       ↑
EcommerceAI.Application    ← Business logic. Services + DTOs + AutoMapper.
       ↑
EcommerceAI.Infrastructure ← EF Core, Redis, JWT, Azure AI implementations.
       ↑
EcommerceAI.API            ← Controllers, Middleware, DI wiring, Swagger.
```

---

## Features

### Frontend (Angular 19)

| Area | Details |
|------|---------|
| **Product Catalog** | Paginated grid · filter by category · sort by price/rating · stock badges |
| **Product Detail** | Image gallery · star ratings · add to cart · AI-generated description tab |
| **Shopping Cart** | Real-time item count badge · quantity controls · subtotals in ₹ |
| **Checkout** | Address form · order summary · confirmation screen |
| **Order History** | Full order list + per-order detail with status timeline |
| **User Profile** | Account info · change password |
| **AI Chat Widget** | Floating GPT-4 assistant on every page |
| **Admin Dashboard** | Metrics overview · product/category/order/user management |
| **Performance** | `OnPush` change detection · 400 ms debounced search · lazy-loaded routes |

### Backend (ASP.NET Core 8)

| Area | Details |
|------|---------|
| **Authentication** | JWT access tokens (60 min) + refresh tokens (7 days) · single-use rotation |
| **Authorization** | Role-based: `Customer` / `Admin` · `[Authorize]` attribute |
| **Caching** | Redis Cache-Aside on product catalog · pattern-based invalidation |
| **Validation** | FluentValidation on all request DTOs |
| **Logging** | Serilog → Console + daily rolling File + Azure Application Insights |
| **Docs** | Swagger / OpenAPI 3.0 at `/` in development |
| **Health Check** | `GET /health` → SQL Server reachability |

---

## Tech Stack

### Backend

| Technology | Version | Purpose |
|-----------|---------|---------|
| ASP.NET Core | **8.0** | Web API framework |
| Entity Framework Core | **8.0** | ORM, Code-First migrations |
| SQL Server | 2022 | Primary database |
| StackExchange.Redis | 2.7.10 | Distributed cache |
| Azure.AI.OpenAI | 1.0.0-beta.17 | GPT-4 + embeddings |
| Azure.AI.TextAnalytics | 5.3.0 | Sentiment analysis |
| AutoMapper | 12.0.1 | DTO ↔ Entity mapping |
| FluentValidation | 11.3.0 | Request validation |
| BCrypt.Net-Next | 4.0.3 | Password hashing |
| Serilog | 8.0.0 | Structured logging |
| Swashbuckle | 6.5.0 | Swagger/OpenAPI |
| JwtBearer | 8.0.0 | JWT authentication |
| Docker | — | Containerization |

### Frontend

| Technology | Version | Purpose |
|-----------|---------|---------|
| Angular | **19.2** | SPA framework (standalone components) |
| TypeScript | **5.7** | Type safety |
| Tailwind CSS | **3.4** | Utility-first styling |
| Angular Material | **19.2** | UI component library |
| RxJS | **7.8** | Reactive programming |
| Angular CLI | 19.2 | Build tooling |
| Karma + Jasmine | 6.4 / 5.6 | Unit testing |

---

## Project Structure

```
EcommerceAI/
│
├── frontend/                            Angular 19 SPA
│   └── src/app/
│       ├── core/
│       │   ├── models/                  TypeScript interfaces
│       │   ├── services/                API service layer
│       │   └── guards/                  Auth + Admin guards
│       ├── features/
│       │   ├── home/                    Landing page
│       │   ├── products/                Catalog + product detail
│       │   ├── cart/                    Shopping cart
│       │   ├── checkout/                Checkout + order placement
│       │   ├── orders/                  Order history + detail
│       │   ├── auth/                    Login + register
│       │   ├── profile/                 User profile
│       │   └── admin/                   Admin dashboard
│       └── shared/
│           └── components/
│               ├── product-card/        Reusable card (OnPush)
│               ├── ai-chat/             Floating GPT-4 chat widget
│               ├── navbar/              Top nav with cart badge
│               └── footer/             Site footer
│
├── src/
│   ├── EcommerceAI.Core/                Domain — zero dependencies
│   │   ├── Entities/                    10 entities (see below)
│   │   ├── Enums/                       UserRole, OrderStatus, PaymentStatus
│   │   └── Interfaces/                  IRepository<T>, IAIService, ICacheService...
│   │
│   ├── EcommerceAI.Application/         Business logic
│   │   ├── DTOs/                        Request / response models
│   │   ├── Services/                    AuthService, ProductService, CartService...
│   │   └── Mappings/                    AutoMapper profile
│   │
│   ├── EcommerceAI.Infrastructure/      External integrations
│   │   ├── Data/                        AppDbContext + EF Configurations
│   │   ├── Repositories/               EF Core repository implementations
│   │   └── Services/                    TokenService, CacheService, AIService
│   │
│   └── EcommerceAI.API/                 HTTP layer
│       ├── Controllers/                 8 controllers
│       ├── Middleware/                  Global exception handler
│       ├── Extensions/                  DI registration helpers
│       └── Program.cs                   App bootstrap
│
├── .github/workflows/ci-cd.yml          5-job CI/CD pipeline
├── Dockerfile                           4-stage build (restore→build→publish→runtime)
├── docker-compose.yml                   API + SQL Server + Redis + Redis Commander
└── README.md
```

---

## Quick Start

### Option 1 — Docker Compose (Easiest)

> Runs the full stack — API, SQL Server, and Redis — in one command.

```bash
# 1. Clone
git clone https://github.com/Jayakumaran20/Ecommerce-AI.git
cd Ecommerce-AI

# 2. Add your Azure AI keys to docker-compose.yml (see Configuration section)

# 3. Start everything
docker-compose up --build

# API + Swagger: http://localhost:5000
# Redis UI:      http://localhost:8081  (run with --profile dev-tools)
```

---

### Option 2 — Local Backend

**Prerequisites:** .NET 8 SDK · SQL Server · Redis

```bash
# 1. Restore
dotnet restore EcommerceAI.sln

# 2. Configure (edit with your values)
#    src/EcommerceAI.API/appsettings.Development.json

# 3. Run database migrations
cd src/EcommerceAI.API

dotnet ef migrations add InitialCreate \
  --project ../EcommerceAI.Infrastructure

dotnet ef migrations add AddPerformanceIndexes \
  --project ../EcommerceAI.Infrastructure

dotnet ef database update \
  --project ../EcommerceAI.Infrastructure

# 4. Start API
dotnet run

# Swagger UI: https://localhost:5001
```

---

### Option 3 — Local Frontend

**Prerequisites:** Node.js 18+ · Angular CLI 19

```bash
cd frontend

# Install dependencies
npm install

# Start dev server (proxies /api/* to the backend)
ng serve

# App: http://localhost:4200
```

---

## Configuration

`src/EcommerceAI.API/appsettings.json`:

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=localhost,1433;Database=EcommerceAI;User Id=sa;Password=...;TrustServerCertificate=True;",
    "Redis": "localhost:6379"
  },
  "JwtSettings": {
    "Secret": "YourSuperSecretKeyThatIsAtLeast32CharactersLong",
    "Issuer": "EcommerceAI",
    "Audience": "EcommerceAIUsers",
    "ExpiryMinutes": 60,
    "RefreshTokenExpiryDays": 7
  },
  "AzureOpenAI": {
    "Endpoint": "https://YOUR_RESOURCE.openai.azure.com/",
    "ApiKey": "YOUR_AZURE_OPENAI_KEY",
    "DeploymentName": "gpt-4",
    "EmbeddingDeploymentName": "text-embedding-ada-002"
  },
  "AzureCognitiveServices": {
    "Endpoint": "https://YOUR_RESOURCE.cognitiveservices.azure.com/",
    "ApiKey": "YOUR_COGNITIVE_SERVICES_KEY"
  },
  "AllowedOrigins": [
    "http://localhost:4200",
    "https://your-frontend.azurewebsites.net"
  ]
}
```

### GitHub Actions Secrets

| Secret | Description |
|--------|-------------|
| `AZURE_WEBAPP_PUBLISH_PROFILE` | Azure App Service publish profile (production) |
| `AZURE_WEBAPP_STAGING_PUBLISH_PROFILE` | Staging slot publish profile |
| `CODECOV_TOKEN` | Codecov.io token (optional — for coverage reports) |

---

## API Reference

### Authentication — `/api/v1/auth`

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `POST` | `/register` | Public | Create account |
| `POST` | `/login` | Public | Login → JWT + refresh token |
| `POST` | `/refresh` | Public | Rotate refresh token |
| `POST` | `/logout` | Bearer | Revoke refresh token |
| `POST` | `/change-password` | Bearer | Update password |

### Products — `/api/v1/products`

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `GET` | `/` | Public | Paginated + filtered catalog |
| `GET` | `/featured` | Public | Featured products |
| `GET` | `/{id}` | Public | Product detail |
| `POST` | `/` | Admin | Create product |
| `PUT` | `/{id}` | Admin | Update product |
| `DELETE` | `/{id}` | Admin | Soft-delete product |

### Categories — `/api/v1/categories`

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `GET` | `/` | Public | All categories |
| `GET` | `/{id}` | Public | Category detail |
| `POST` | `/` | Admin | Create category |
| `PUT` | `/{id}` | Admin | Update category |
| `DELETE` | `/{id}` | Admin | Delete category |

### Cart — `/api/v1/cart`

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `GET` | `/` | Bearer | Get my cart |
| `POST` | `/items` | Bearer | Add item |
| `PUT` | `/items/{productId}` | Bearer | Update quantity |
| `DELETE` | `/items/{productId}` | Bearer | Remove item |
| `DELETE` | `/` | Bearer | Clear cart |

### Orders — `/api/v1/orders`

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `POST` | `/` | Bearer | Place order from cart |
| `GET` | `/my-orders` | Bearer | My order history |
| `GET` | `/{id}` | Bearer | Order detail |
| `GET` | `/` | Admin | All orders (paginated) |
| `PUT` | `/{id}/status` | Admin | Update order status |

### Reviews — `/api/v1/reviews`

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `GET` | `/product/{productId}` | Public | Reviews for a product |
| `POST` | `/` | Bearer | Submit review |
| `DELETE` | `/{id}` | Bearer/Admin | Delete review |

### AI Features — `/api/v1/ai`

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `POST` | `/chat` | Bearer | GPT-4 shopping chatbot |
| `GET` | `/recommendations` | Bearer | Personalized recommendations |
| `POST` | `/search` | Public | Semantic vector search |
| `POST` | `/generate-description` | Admin | AI product description |
| `POST` | `/suggest-price` | Admin | AI pricing analysis |
| `POST` | `/analyze-sentiment` | Admin | Text sentiment scoring |

### Admin — `/api/v1/admin`

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `GET` | `/dashboard` | Admin | Platform metrics |
| `GET` | `/users` | Admin | All users |
| `PUT` | `/users/{id}/toggle-status` | Admin | Enable / disable user |
| `PUT` | `/users/{id}/make-admin` | Admin | Promote to Admin role |

---

## Database Schema

```
Users
  Id · FirstName · LastName · Email · PasswordHash · Role
  IsActive · RefreshToken · RefreshTokenExpiry · CreatedAt

Categories
  Id · Name · Description · ImageUrl · IsActive

Products
  Id · Name · Description · AIGeneratedDescription · Price · DiscountedPrice
  Stock · CategoryId · ImageUrl · Tags · Brand · SKU
  AverageRating · TotalReviews · IsFeatured · IsActive

Cart                          CartItems
  Id · UserId [index]           Id · CartId [index] · ProductId · Quantity · UnitPrice

Orders                        OrderItems
  Id · UserId · Status          Id · OrderId [index] · ProductId [index]
  PaymentStatus · SubTotal      Quantity · UnitPrice · TotalPrice
  TaxAmount · TotalAmount
  ShippingAddress · CreatedAt

Reviews
  Id · UserId · ProductId [index] · Rating · Comment
  SentimentScore · SentimentLabel · IsVerifiedPurchase · CreatedAt

ChatHistories
  Id · UserId · SessionId · UserMessage · AIResponse · CreatedAt

ProductEmbeddings
  Id · ProductId · EmbeddingJson · UpdatedAt
```

---

## Redis Caching Strategy

```
Request arrives
    │
    ▼
Check Redis ──── HIT ──────────────────────────────▶ Return (~1 ms)
    │
   MISS
    │
    ▼
Query SQL Server
    │
    ▼
Store in Redis ──▶ Return data

Cache Keys & TTL:
  products:list:{page}:{size}:{filters}   →  10 min
  products:detail:{id}                    →  15 min
  products:featured:{count}               →  20 min
  recommendations:user:{userId}           →  30 min
  semantic_search:{queryHash}:{topK}      →  10 min

Invalidation:
  Product CREATE / UPDATE / DELETE  →  evict all products:* keys
```

---

## AI Features — How They Work

### GPT-4 Shopping Chatbot
Conversation history is stored per `sessionId` in the `ChatHistories` table. Each request includes a system prompt with the current date and live featured products, so the assistant gives contextually accurate answers and product suggestions.

### Semantic Search
Every product has a `text-embedding-ada-002` vector embedding stored as JSON in `ProductEmbeddings`. On each search query, the query string is embedded at runtime and compared against all product vectors using cosine similarity. The top-K closest matches are returned regardless of exact keyword matching.

### Personalized Recommendations
GPT-4 receives the user's full purchase history (via `OrderItems`) alongside the product catalog and returns a ranked list of recommended products. Results are cached in Redis for 30 minutes. Falls back to top-rated products if the AI service is unavailable.

### Sentiment Analysis
Every review submission automatically calls Azure Text Analytics. The response (`Positive`, `Negative`, or `Neutral` + a 0.0–1.0 confidence score) is stored on the review record for admin reporting and filtering.

---

## CI/CD Pipeline

```
┌──────────────────────────────────────────────────────┐
│  Push to  main  branch                               │
└──────────────────┬───────────────────────────────────┘
                   │
         ┌─────────▼──────────┐
         │  1. build-and-test  │  dotnet build + xplat coverage → Codecov
         └─────────┬──────────┘
                   │
         ┌─────────▼──────────┐
         │  2. security-scan   │  Trivy (CRITICAL + HIGH) → GitHub Security tab
         └─────────┬──────────┘
                   │
         ┌─────────▼──────────────┐
         │  3. docker-build-push   │  ghcr.io/{repo}/ecommerceai-api
         └─────────┬──────────────┘
                   │
         ┌─────────▼──────────────┐
         │  4. deploy-azure        │  ecommerceai-app (production slot)
         │     + health check      │  GET /health
         └────────────────────────┘

┌──────────────────────────────────────────────────────┐
│  Push to  develop  branch                            │
└──────────────────┬───────────────────────────────────┘
                   │
         ┌─────────▼──────────┐
         │  1. build-and-test  │
         └─────────┬──────────┘
                   │
         ┌─────────▼──────────────┐
         │  5. deploy-staging      │  ecommerceai-app/staging slot
         └────────────────────────┘
```

---

## Security

| Concern | Implementation |
|---------|---------------|
| Passwords | BCrypt with work factor 11 (adaptive cost) |
| Access tokens | JWT HS256 · 60-minute expiry |
| Refresh tokens | 7-day expiry · stored hashed · single-use rotation |
| Authorization | `[Authorize(Roles = "Admin")]` on all admin endpoints |
| Transport | HTTPS enforced in production · HSTS |
| CORS | Domain whitelist in production · open in development |
| SQL Injection | EF Core parameterized queries only |
| XSS | JSON content-type · no server-side HTML rendering |
| Secrets | `appsettings.Production.json` excluded via `.gitignore` |
| Container | Non-root `appuser` in Docker image |

---

## Seeded Admin Account

The database is pre-seeded for immediate testing:

| Field | Value |
|-------|-------|
| Email | `admin@ecommerceai.com` |
| Password | `Admin@123` |
| Role | Admin |

> Change this password immediately in any non-local environment.

---

## Health Check

```bash
curl http://localhost:5000/health

# 200 OK           → database reachable, app healthy
# 503 Unavailable  → database unreachable
```

---

## License

[MIT](LICENSE) — free to use, modify, and distribute.

---

<div align="center">

Built with **ASP.NET Core 8** · **Angular 19** · **Azure OpenAI** · **Azure Cognitive Services** · **Redis** · **SQL Server** · **Docker** · **GitHub Actions**

</div>
