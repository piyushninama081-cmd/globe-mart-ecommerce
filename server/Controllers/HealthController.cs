using EcomarceApi.Data;
using Microsoft.AspNetCore.Mvc;

namespace EcomarceApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class HealthController : ControllerBase
{
    private readonly AppDbContext _context;

    public HealthController(AppDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    public async Task<IActionResult> GetHealth()
    {
        var canConnect = await _context.Database.CanConnectAsync();
        if (!canConnect)
        {
            return StatusCode(500, new { status = "error", message = "Cannot connect to PostgreSQL" });
        }

        return Ok(new { status = "ok", database = "globemart_db", serverTime = DateTime.UtcNow });
    }
}