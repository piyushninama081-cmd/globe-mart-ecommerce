using EcomarceApi.Data;
using EcomarceApi.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace EcomarceApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class CartController : ControllerBase
{
    private readonly AppDbContext _context;

    public CartController(AppDbContext context)
    {
        _context = context;
    }

    public record AddCartRequest(string UserEmail, int ProductId, int Quantity = 1);
    public record UpdateQtyRequest(int Quantity);

    // GET: /api/cart/{email}
    [HttpGet("{email}")]
    public async Task<IActionResult> GetCart(string email)
    {
        var normalized = email.Trim().ToLowerInvariant();
        var items = await _context.CartItems
            .AsNoTracking()
            .Include(c => c.Product)
            .Where(c => c.UserEmail == normalized && c.Product != null)
            .OrderByDescending(c => c.Id)
            .Select(c => new
            {
                cartItemId = c.Id,
                id = c.Product!.Id,
                title = c.Product.Title,
                category = c.Product.Category,
                sub_category = c.Product.SubCategory,
                price = c.Product.Price,
                original_price = c.Product.OriginalPrice,
                stock = c.Product.Stock,
                image = c.Product.Image,
                quantity = c.Quantity
            })
            .ToListAsync();

        return Ok(items);
    }

    // POST: /api/cart
    [HttpPost]
    public async Task<IActionResult> AddToCart([FromBody] AddCartRequest req)
    {
        var normalized = req.UserEmail.Trim().ToLowerInvariant();
        var existing = await _context.CartItems
            .FirstOrDefaultAsync(c => c.UserEmail == normalized && c.ProductId == req.ProductId);

        if (existing is not null)
        {
            existing.Quantity += Math.Max(1, req.Quantity);
        }
        else
        {
            _context.CartItems.Add(new CartItem
            {
                UserEmail = normalized,
                ProductId = req.ProductId,
                Quantity = Math.Max(1, req.Quantity)
            });
        }

        await _context.SaveChangesAsync();
        return await GetCart(normalized);
    }

    // PUT: /api/cart/{email}/{productId}
    [HttpPut("{email}/{productId:int}")]
    public async Task<IActionResult> UpdateQuantity(string email, int productId, [FromBody] UpdateQtyRequest req)
    {
        var normalized = email.Trim().ToLowerInvariant();
        var existing = await _context.CartItems
            .FirstOrDefaultAsync(c => c.UserEmail == normalized && c.ProductId == productId);

        if (existing is null) return NotFound();

        if (req.Quantity <= 0)
        {
            _context.CartItems.Remove(existing);
        }
        else
        {
            existing.Quantity = req.Quantity;
        }

        await _context.SaveChangesAsync();
        return await GetCart(normalized);
    }

    // DELETE: /api/cart/{email}/{productId}
    [HttpDelete("{email}/{productId:int}")]
    public async Task<IActionResult> RemoveItem(string email, int productId)
    {
        var normalized = email.Trim().ToLowerInvariant();
        var existing = await _context.CartItems
            .FirstOrDefaultAsync(c => c.UserEmail == normalized && c.ProductId == productId);

        if (existing is not null)
        {
            _context.CartItems.Remove(existing);
            await _context.SaveChangesAsync();
        }

        return await GetCart(normalized);
    }

    // DELETE: /api/cart/{email} (Clear cart after checkout)
    [HttpDelete("{email}")]
    public async Task<IActionResult> ClearCart(string email)
    {
        var normalized = email.Trim().ToLowerInvariant();
        var items = await _context.CartItems.Where(c => c.UserEmail == normalized).ToListAsync();
        _context.CartItems.RemoveRange(items);
        await _context.SaveChangesAsync();
        return Ok(Array.Empty<object>());
    }
}