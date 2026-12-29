using EcomarceApi.Data;
using EcomarceApi.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace EcomarceApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class WishlistController : ControllerBase
{
    private readonly AppDbContext _context;

    public WishlistController(AppDbContext context)
    {
        _context = context;
    }

    public record ToggleWishlistRequest(string UserEmail, int ProductId);

    // GET: /api/wishlist/{email}
    [HttpGet("{email}")]
    public async Task<IActionResult> GetWishlist(string email)
    {
        var normalized = email.Trim().ToLowerInvariant();
        var items = await _context.WishlistItems
            .AsNoTracking()
            .Include(w => w.Product)
            .Where(w => w.UserEmail == normalized && w.Product != null)
            .OrderByDescending(w => w.Id)
            .Select(w => w.Product!)
            .ToListAsync();

        return Ok(items);
    }

    // POST: /api/wishlist/toggle
    [HttpPost("toggle")]
    public async Task<IActionResult> ToggleWishlist([FromBody] ToggleWishlistRequest req)
    {
        var normalized = req.UserEmail.Trim().ToLowerInvariant();
        var existing = await _context.WishlistItems
            .FirstOrDefaultAsync(w => w.UserEmail == normalized && w.ProductId == req.ProductId);

        if (existing is not null)
        {
            _context.WishlistItems.Remove(existing);
        }
        else
        {
            _context.WishlistItems.Add(new WishlistItem
            {
                UserEmail = normalized,
                ProductId = req.ProductId
            });
        }

        await _context.SaveChangesAsync();
        return await GetWishlist(normalized);
    }
}