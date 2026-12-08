using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json.Serialization;

namespace EcomarceApi.Models;

[Table("products")]
public class Product
{
    [Key]
    [Column("id")]
    [JsonPropertyName("id")]
    public int Id { get; set; }

    [Required]
    [Column("title")]
    [JsonPropertyName("title")]
    public string Title { get; set; } = string.Empty;

    [Required]
    [Column("category")]
    [JsonPropertyName("category")]
    public string Category { get; set; } = string.Empty;

    [Required]
    [Column("sub_category")]
    [JsonPropertyName("sub_category")]
    public string SubCategory { get; set; } = string.Empty;

    [Column("price")]
    [JsonPropertyName("price")]
    public decimal Price { get; set; }

    [Column("original_price")]
    [JsonPropertyName("original_price")]
    public decimal? OriginalPrice { get; set; }

    [Column("stock")]
    [JsonPropertyName("stock")]
    public int Stock { get; set; }

    [Column("rating")]
    [JsonPropertyName("rating")]
    public decimal Rating { get; set; } = 4.5m;

    [Column("promo_tag")]
    [JsonPropertyName("promo_tag")]
    public string? PromoTag { get; set; }

    [Column("color")]
    [JsonPropertyName("color")]
    public string Color { get; set; } = "2563eb";

    [Required]
    [Column("image")]
    [JsonPropertyName("image")]
    public string Image { get; set; } = string.Empty;

    [Column("description")]
    [JsonPropertyName("description")]
    public string? Description { get; set; }

    [Column("created_at")]
    [JsonPropertyName("created_at")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}