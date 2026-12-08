using EcomarceApi.Data;
using EcomarceApi.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace EcomarceApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ProductsController : ControllerBase
{
    private readonly AppDbContext _context;

    public ProductsController(AppDbContext context)
    {
        _context = context;
    }

    // GET: /api/products?category=...&search=...
    [HttpGet]
    public async Task<ActionResult<IEnumerable<Product>>> GetProducts(
        [FromQuery] string? category,
        [FromQuery] string? search)
    {
        var query = _context.Products.AsNoTracking().AsQueryable();

        if (!string.IsNullOrWhiteSpace(category) && !category.Equals("All", StringComparison.OrdinalIgnoreCase))
        {
            query = query.Where(p => p.Category == category);
        }

        if (!string.IsNullOrWhiteSpace(search))
        {
            var pattern = $"%{search.Trim()}%";
            query = query.Where(p =>
                EF.Functions.ILike(p.Title, pattern) ||
                EF.Functions.ILike(p.SubCategory, pattern) ||
                (p.Description != null && EF.Functions.ILike(p.Description, pattern)));
        }

        var products = await query.OrderByDescending(p => p.Id).ToListAsync();
        return Ok(products);
    }

    // POST: /api/products (Admin Add Product)
    [HttpPost]
    public async Task<ActionResult<Product>> CreateProduct([FromBody] Product product)
    {
        if (string.IsNullOrWhiteSpace(product.Title) || string.IsNullOrWhiteSpace(product.Category))
        {
            return BadRequest(new { error = "Title and Category are required." });
        }

        product.Id = 0;
        product.SubCategory = string.IsNullOrWhiteSpace(product.SubCategory) ? "General" : product.SubCategory;
        product.Image = string.IsNullOrWhiteSpace(product.Image)
            ? "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=500&q=80"
            : product.Image;
        product.CreatedAt = DateTime.UtcNow;

        _context.Products.Add(product);
        await _context.SaveChangesAsync();

        return StatusCode(201, product);
    }

    // PUT: /api/products/5 (Admin Edit Product)
    [HttpPut("{id:int}")]
    public async Task<ActionResult<Product>> UpdateProduct(int id, [FromBody] Product updated)
    {
        var existing = await _context.Products.FindAsync(id);
        if (existing is null)
        {
            return NotFound(new { error = "Product not found." });
        }

        existing.Title = updated.Title;
        existing.Category = updated.Category;
        existing.SubCategory = string.IsNullOrWhiteSpace(updated.SubCategory) ? existing.SubCategory : updated.SubCategory;
        existing.Price = updated.Price;
        existing.OriginalPrice = updated.OriginalPrice;
        existing.Stock = updated.Stock;
        existing.PromoTag = updated.PromoTag;
        existing.Description = updated.Description;
        if (!string.IsNullOrWhiteSpace(updated.Image))
        {
            existing.Image = updated.Image;
        }

        await _context.SaveChangesAsync();
        return Ok(existing);
    }

    // PATCH: /api/products/5/stock (Admin Live Stock Update)
    [HttpPatch("{id:int}/stock")]
    public async Task<ActionResult<Product>> UpdateStock(int id, [FromBody] StockUpdateRequest req)
    {
        var existing = await _context.Products.FindAsync(id);
        if (existing is null)
        {
            return NotFound(new { error = "Product not found." });
        }

        existing.Stock = Math.Max(0, req.Stock);
        await _context.SaveChangesAsync();
        return Ok(existing);
    }

    // DELETE: /api/products/5 (Admin Delete Product)
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> DeleteProduct(int id)
    {
        var product = await _context.Products.FindAsync(id);
        if (product is null)
        {
            return NotFound(new { error = "Product not found." });
        }

        _context.Products.Remove(product);
        await _context.SaveChangesAsync();
        return NoContent();
    }

    public record StockUpdateRequest(int Stock);
}