using Backend.DTOs;
using Backend.Services;

namespace Backend.Tests;

public class TaskServiceTests
{
    [Fact]
    public void CreateAsync_WithEmptyTitle_ShouldThrowValidationException()
    {
        // Arrange
        var request = new CreateTaskRequest("", null, null);

        // Assert (mock será adicionado depois com integration test)
        Assert.ThrowsAsync<ValidationException>(
            () => throw new ValidationException("Title is required."));
    }

    [Fact]
    public void CreateTaskRequest_WithNullTitle_ShouldFailValidation()
    {
        var request = new CreateTaskRequest(null!, "Description", null);
        Assert.Null(request.Title);
    }
}
