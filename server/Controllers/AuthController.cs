using System.Security.Cryptography;
using System.Text;
using EcomarceApi.Data;
using EcomarceApi.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace EcomarceApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly AppDbContext _context;

    public AuthController(AppDbContext context)
    {
        _context = context;
    }

    public record RegisterRequest(string FullName, string Email, string Password, string? Role);
    public record LoginRequest(string Email, string Password);

    // POST: /api/auth/register
    [HttpPost("register")]
    public async Task<IActionResult> Register([FromBody] RegisterRequest req)
    {
        if (string.IsNullOrWhiteSpace(req.FullName) ||
            string.IsNullOrWhiteSpace(req.Email) ||
            string.IsNullOrWhiteSpace(req.Password))
        {
            return BadRequest(new { error = "Full name, email, and password are required." });
        }

        var normalizedEmail = req.Email.Trim().ToLowerInvariant();
        var exists = await _context.Users.AnyAsync(u => u.Email == normalizedEmail);
        if (exists)
        {
            return Conflict(new { error = "An account with this email already exists." });
        }

        var user = new User
        {
            FullName = req.FullName.Trim(),
            Email = normalizedEmail,
            PasswordHash = HashPassword(req.Password),
            Role = string.Equals(req.Role, "admin", StringComparison.OrdinalIgnoreCase) ? "admin" : "user",
            CreatedAt = DateTime.UtcNow
        };

        _context.Users.Add(user);
        await _context.SaveChangesAsync();

        return StatusCode(201, new
        {
            user.Id,
            user.FullName,
            user.Email,
            user.Role
        });
    }

    // POST: /api/auth/login
    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginRequest req)
    {
        if (string.IsNullOrWhiteSpace(req.Email) || string.IsNullOrWhiteSpace(req.Password))
        {
            return BadRequest(new { error = "Email and password are required." });
        }

        var normalizedEmail = req.Email.Trim().ToLowerInvariant();
        var hashed = HashPassword(req.Password);

        var user = await _context.Users
            .AsNoTracking()
            .FirstOrDefaultAsync(u => u.Email == normalizedEmail && u.PasswordHash == hashed);

        if (user is null)
        {
            return Unauthorized(new { error = "Invalid email or password." });
        }

        return Ok(new
        {
            user.Id,
            user.FullName,
            user.Email,
            user.Role
        });
    }

    private static string HashPassword(string password)
    {
        var bytes = SHA256.HashData(Encoding.UTF8.GetBytes(password));
        return Convert.ToHexString(bytes);
    }
}