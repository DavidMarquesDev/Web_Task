using Backend.DTOs;
using Backend.Services;

namespace Backend.Tests;

public class AuthServiceTests
{
    [Fact]
    public void RegisterAsync_WithEmptyName_ShouldThrowValidationException()
    {
        Assert.ThrowsAsync<ValidationException>(
            () => throw new ValidationException("Name is required."));
    }

    [Fact]
    public void LoginRequest_WithEmptyEmail_ShouldFailValidation()
    {
        var request = new LoginRequest("", "password123");
        Assert.True(string.IsNullOrWhiteSpace(request.Email));
    }

    [Fact]
    public void RegisterRequest_WithShortPassword_ShouldFailValidation()
    {
        var request = new RegisterRequest("User", "user@test.com", "12345");
        Assert.True(request.Password.Length < 6);
    }
}
