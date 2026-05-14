namespace Backend.DTOs;

public record CreateTaskRequest(string Title, string? Description, DateTime? DueDate);

public record UpdateTaskRequest(string Title, string? Description, string Status, DateTime? DueDate);

public record TaskResponse(int Id, string Title, string? Description, string Status, DateTime? DueDate, DateTime CreatedAt, DateTime UpdatedAt);
