namespace Backend.DTOs;

public record RegisterRequest(string Name, string Email, string Password);

public record LoginRequest(string Email, string Password);

public record AuthResponse(int Id, string Name, string Email, string Token);

public record UserResponse(int Id, string Name, string Email);
