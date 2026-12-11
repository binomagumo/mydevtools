using System.ComponentModel.DataAnnotations;

namespace Backend.DTOs;

public class JsonRequest
{
    [Required]
    public string Json { get; set; } = string.Empty;
}