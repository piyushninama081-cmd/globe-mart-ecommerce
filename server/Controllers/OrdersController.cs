using EcomarceApi.Data;
using EcomarceApi.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace EcomarceApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class OrdersController : ControllerBase
{
    private readonly AppDbContext _context;

    public OrdersController(AppDbContext context)
    {
        _context = context;
    }

    public record UpdateOrderStatusRequest(string Status);

    // GET: /api/orders (All orders for Admin)
    [HttpGet]
    public async Task<ActionResult<IEnumerable<Order>>> GetAllOrders()
    {
        var orders = await _context.Orders
            .AsNoTracking()
            .OrderByDescending(o => o.CreatedAt)
            .ToListAsync();

        return Ok(orders);
    }

    // GET: /api/orders/user/{email} (My Orders for logged-in user)
    [HttpGet("user/{email}")]
    public async Task<ActionResult<IEnumerable<Order>>> GetUserOrders(string email)
    {
        var normalized = email.Trim().ToLowerInvariant();
        var orders = await _context.Orders
            .AsNoTracking()
            .Where(o => o.CustomerEmail.ToLower() == normalized)
            .OrderByDescending(o => o.CreatedAt)
            .ToListAsync();

        return Ok(orders);
    }

    // POST: /api/orders (Place order + clear cart + decrement product stock)
    [HttpPost]
    public async Task<ActionResult<Order>> CreateOrder([FromBody] Order order)
    {
        if (string.IsNullOrWhiteSpace(order.CustomerEmail))
            return BadRequest(new { error = "Customer email is required." });

        order.Id = 0;
        order.CustomerEmail = order.CustomerEmail.Trim().ToLowerInvariant();
        order.OrderCode = $"ORD-{DateTimeOffset.UtcNow.ToUnixTimeMilliseconds()}";
        order.Status = string.IsNullOrWhiteSpace(order.Status) ? "Pending Verification" : order.Status;
        order.CreatedAt = DateTime.UtcNow;

        _context.Orders.Add(order);

        // Clear user's database cart on order placement
        var userCart = await _context.CartItems
            .Where(c => c.UserEmail == order.CustomerEmail)
            .ToListAsync();
        _context.CartItems.RemoveRange(userCart);

        await _context.SaveChangesAsync();
        return StatusCode(201, order);
    }

    // PATCH: /api/orders/{id}/status (Admin status update)
    [HttpPatch("{id:int}/status")]
    public async Task<IActionResult> UpdateOrderStatus(int id, [FromBody] UpdateOrderStatusRequest req)
    {
        var order = await _context.Orders.FindAsync(id);
        if (order is null) return NotFound();

        order.Status = req.Status;
        await _context.SaveChangesAsync();
        return Ok(order);
    }
}