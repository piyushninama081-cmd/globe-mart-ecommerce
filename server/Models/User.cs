using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json.Serialization;

namespace EcomarceApi.Models;

[Table("users")]
public class User
{
    [Key]
    [Column("id")]
    [JsonPropertyName("id")]
    public int Id { get; set; }

    [Required]
    [Column("full_name")]
    [JsonPropertyName("full_name")]
    public string FullName { get; set; } = string.Empty;

    [Required]
    [Column("email")]
    [JsonPropertyName("email")]
    public string Email { get; set; } = string.Empty;

    [Required]
    [Column("password_hash")]
    [JsonIgnore]
    public string PasswordHash { get; set; } = string.Empty;

    [Column("role")]
    [JsonPropertyName("role")]
    public string Role { get; set; } = "user";

    [Column("phone")]
    [JsonPropertyName("phone")]
    public string Phone { get; set; } = string.Empty;

    [Column("address")]
    [JsonPropertyName("address")]
    public string Address { get; set; } = string.Empty;

    [Column("avatar")]
    [JsonPropertyName("avatar")]
    public string Avatar { get; set; } = string.Empty;

    [Column("created_at")]
    [JsonPropertyName("created_at")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}   