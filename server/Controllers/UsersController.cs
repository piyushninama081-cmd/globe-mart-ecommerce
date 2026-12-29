using EcomarceApi.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace EcomarceApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class UsersController : ControllerBase
{
    private readonly AppDbContext _context;

    public UsersController(AppDbContext context)
    {
        _context = context;
    }

    public record UpdateProfileRequest(string FullName, string? Phone, string? Address, string? Avatar);

    // GET: /api/users/{email}
    [HttpGet("{email}")]
    public async Task<IActionResult> GetProfile(string email)
    {
        var normalized = email.Trim().ToLowerInvariant();
        var user = await _context.Users.AsNoTracking().FirstOrDefaultAsync(u => u.Email == normalized);
        if (user is null) return NotFound(new { error = "User not found." });

        return Ok(new
        {
            user.Id,
            user.FullName,
            user.Email,
            user.Role,
            user.Phone,
            user.Address,
            user.Avatar
        });
    }

    // PUT: /api/users/{email}
    [HttpPut("{email}")]
    public async Task<IActionResult> UpdateProfile(string email, [FromBody] UpdateProfileRequest req)
    {
        var normalized = email.Trim().ToLowerInvariant();
        var user = await _context.Users.FirstOrDefaultAsync(u => u.Email == normalized);
        if (user is null) return NotFound(new { error = "User not found." });

        if (!string.IsNullOrWhiteSpace(req.FullName))
            user.FullName = req.FullName.Trim();

        user.Phone = req.Phone?.Trim() ?? user.Phone;
        user.Address = req.Address?.Trim() ?? user.Address;
        user.Avatar = req.Avatar?.Trim() ?? user.Avatar;

        await _context.SaveChangesAsync();

        return Ok(new
        {
            user.Id,
            user.FullName,
            user.Email,
            user.Role,
            user.Phone,
            user.Address,
            user.Avatar
        });
    }
}