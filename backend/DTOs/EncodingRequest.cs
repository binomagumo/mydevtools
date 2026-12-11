using System.ComponentModel.DataAnnotations;

namespace Backend.DTOs;

public class EncodingRequest
{
    [Required]
    public string Value { get; set; } = string.Empty;
}