using Backend.DTOs;
using Backend.Models;
using Backend.Repositories;

namespace Backend.Services;

public class TaskService
{
    private readonly TaskRepository _taskRepository;

    public TaskService(TaskRepository taskRepository)
    {
        _taskRepository = taskRepository;
    }

    public async Task<IEnumerable<TaskResponse>> GetAllAsync(int userId)
    {
        var tasks = await _taskRepository.GetAllByUserIdAsync(userId);
        return tasks.Select(MapToResponse);
    }

    public async Task<TaskResponse> GetByIdAsync(int id, int userId)
    {
        var task = await _taskRepository.GetByIdAsync(id, userId);
        if (task == null)
            throw new NotFoundException("Task not found.");

        return MapToResponse(task);
    }

    public async Task<TaskResponse> CreateAsync(int userId, CreateTaskRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Title))
            throw new ValidationException("Title is required.");

        var task = new TaskItem
        {
            UserId = userId,
            Title = request.Title.Trim(),
            Description = request.Description?.Trim(),
            Status = "pending",
            DueDate = request.DueDate
        };

        var created = await _taskRepository.InsertAsync(task);
        return MapToResponse(created);
    }

    public async Task<TaskResponse> UpdateAsync(int id, int userId, UpdateTaskRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Title))
            throw new ValidationException("Title is required.");

        var existing = await _taskRepository.GetByIdAsync(id, userId);
        if (existing == null)
            throw new NotFoundException("Task not found.");

        existing.Title = request.Title.Trim();
        existing.Description = request.Description?.Trim();
        existing.Status = request.Status;
        existing.DueDate = request.DueDate;

        await _taskRepository.UpdateAsync(existing);
        return MapToResponse(existing);
    }

    public async Task DeleteAsync(int id, int userId)
    {
        var deleted = await _taskRepository.DeleteAsync(id, userId);
        if (!deleted)
            throw new NotFoundException("Task not found.");
    }

    private static TaskResponse MapToResponse(TaskItem task)
    {
        return new TaskResponse(
            task.Id, task.Title, task.Description, task.Status,
            task.DueDate, task.CreatedAt, task.UpdatedAt
        );
    }
}
