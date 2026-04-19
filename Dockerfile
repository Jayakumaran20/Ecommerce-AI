# ─── Stage 1: Restore ────────────────────────────────────────────────────────
FROM mcr.microsoft.com/dotnet/sdk:6.0 AS restore
WORKDIR /src

COPY ["src/EcommerceAI.API/EcommerceAI.API.csproj", "EcommerceAI.API/"]
COPY ["src/EcommerceAI.Application/EcommerceAI.Application.csproj", "EcommerceAI.Application/"]
COPY ["src/EcommerceAI.Core/EcommerceAI.Core.csproj", "EcommerceAI.Core/"]
COPY ["src/EcommerceAI.Infrastructure/EcommerceAI.Infrastructure.csproj", "EcommerceAI.Infrastructure/"]

RUN dotnet restore "EcommerceAI.API/EcommerceAI.API.csproj"

# ─── Stage 2: Build ──────────────────────────────────────────────────────────
FROM restore AS build
WORKDIR /src

COPY src/ .

RUN dotnet build "EcommerceAI.API/EcommerceAI.API.csproj" \
    -c Release \
    -o /app/build \
    --no-restore

# ─── Stage 3: Publish ────────────────────────────────────────────────────────
FROM build AS publish
RUN dotnet publish "EcommerceAI.API/EcommerceAI.API.csproj" \
    -c Release \
    -o /app/publish \
    --no-restore \
    /p:UseAppHost=false

# ─── Stage 4: Runtime ────────────────────────────────────────────────────────
FROM mcr.microsoft.com/dotnet/aspnet:6.0 AS runtime
WORKDIR /app

# Install curl for health checks
RUN apt-get update && apt-get install -y curl && rm -rf /var/lib/apt/lists/*

# Create non-root user
RUN groupadd -r appuser && useradd -r -g appuser appuser

# Create logs directory
RUN mkdir -p /app/logs && chown appuser:appuser /app/logs

COPY --from=publish /app/publish .
RUN chown -R appuser:appuser /app

USER appuser

EXPOSE 80
EXPOSE 443

ENV ASPNETCORE_URLS="http://+:80"
ENV ASPNETCORE_ENVIRONMENT="Production"
ENV DOTNET_RUNNING_IN_CONTAINER=true

HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
    CMD curl -f http://localhost:80/health || exit 1

ENTRYPOINT ["dotnet", "EcommerceAI.API.dll"]
