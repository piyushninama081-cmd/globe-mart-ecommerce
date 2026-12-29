using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json;
using System.Text.Json.Serialization;

namespace EcomarceApi.Models;

[Table("orders")]
public class Order
{
    [Key]
    [Column("id")]
    [JsonPropertyName("id")]
    public int Id { get; set; }

    [Column("order_code")]
    [JsonPropertyName("order_code")]
    public string OrderCode { get; set; } = string.Empty;

    [Required]
    [Column("customer_name")]
    [JsonPropertyName("customer_name")]
    public string CustomerName { get; set; } = string.Empty;

    [Required]
    [Column("customer_email")]
    [JsonPropertyName("customer_email")]
    public string CustomerEmail { get; set; } = string.Empty;

    [Column("total")]
    [JsonPropertyName("total")]
    public decimal Total { get; set; }

    [Column("status")]
    [JsonPropertyName("status")]
    public string Status { get; set; } = "Pending Verification";

    [Column("payment_method")]
    [JsonPropertyName("payment_method")]
    public string PaymentMethod { get; set; } = "UPI";

    [Column("utr_number")]
    [JsonPropertyName("utr_number")]
    public string UtrNumber { get; set; } = string.Empty;

    [Column("shipping_address")]
    [JsonPropertyName("shipping_address")]
    public string ShippingAddress { get; set; } = string.Empty;

    [Required]
    [Column("items", TypeName = "jsonb")]
    [JsonPropertyName("items")]
    public JsonElement Items { get; set; }

    [Column("created_at")]
    [JsonPropertyName("created_at")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}