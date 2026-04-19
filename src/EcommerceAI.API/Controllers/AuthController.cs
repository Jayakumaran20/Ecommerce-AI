using System.Security.Claims;
using AutoMapper;
using EcommerceAI.Application.DTOs.Auth;
using EcommerceAI.Core.Interfaces.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Swashbuckle.AspNetCore.Annotations;

namespace EcommerceAI.API.Controllers;

[ApiController]
[Route("api/v1/[controller]")]
[Produces("application/json")]
public class AuthController : ControllerBase
{
    private readonly IAuthService _authService;
    private readonly IMapper _mapper;

    public AuthController(IAuthService authService, IMapper mapper)
    {
        _authService = authService;
        _mapper = mapper;
    }

    [HttpPost("register")]
    [SwaggerOperation(Summary = "Register a new customer account")]
    [ProducesResponseType(typeof(TokenDto), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> Register([FromBody] RegisterDto dto)
    {
        if (!ModelState.IsValid) return BadRequest(ModelState);

        var user = await _authService.RegisterAsync(dto.FirstName, dto.LastName, dto.Email, dto.Password, dto.PhoneNumber);
        var (accessToken, refreshToken, _) = await _authService.LoginAsync(dto.Email, dto.Password);

        return CreatedAtAction(nameof(Register), new TokenDto
        {
            AccessToken = accessToken,
            RefreshToken = refreshToken,
            ExpiresAt = DateTime.UtcNow.AddHours(1),
            User = _mapper.Map<UserProfileDto>(user)
        });
    }

    [HttpPost("login")]
    [SwaggerOperation(Summary = "Authenticate and receive JWT tokens")]
    [ProducesResponseType(typeof(TokenDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public async Task<IActionResult> Login([FromBody] LoginDto dto)
    {
        if (!ModelState.IsValid) return BadRequest(ModelState);

        var (accessToken, refreshToken, user) = await _authService.LoginAsync(dto.Email, dto.Password);
        return Ok(new TokenDto
        {
            AccessToken = accessToken,
            RefreshToken = refreshToken,
            ExpiresAt = DateTime.UtcNow.AddHours(1),
            User = _mapper.Map<UserProfileDto>(user)
        });
    }

    [HttpPost("refresh")]
    [SwaggerOperation(Summary = "Obtain a new access token using refresh token")]
    [ProducesResponseType(typeof(TokenDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public async Task<IActionResult> RefreshToken([FromBody] RefreshTokenDto dto)
    {
        var (accessToken, refreshToken) = await _authService.RefreshTokenAsync(dto.RefreshToken);
        return Ok(new { AccessToken = accessToken, RefreshToken = refreshToken, ExpiresAt = DateTime.UtcNow.AddHours(1) });
    }

    [HttpPost("logout")]
    [Authorize]
    [SwaggerOperation(Summary = "Revoke the current user's refresh token")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    public async Task<IActionResult> Logout()
    {
        var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        await _authService.RevokeTokenAsync(userId);
        return Ok(new { Message = "Logged out successfully." });
    }

    [HttpPost("change-password")]
    [Authorize]
    [SwaggerOperation(Summary = "Change the authenticated user's password")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> ChangePassword([FromBody] ChangePasswordDto dto)
    {
        var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        await _authService.ChangePasswordAsync(userId, dto.CurrentPassword, dto.NewPassword);
        return Ok(new { Message = "Password changed successfully." });
    }
}
