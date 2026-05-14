using Backend.Database;
using Backend.Models;
using Npgsql;

namespace Backend.Repositories;

public class UserRepository
{
    private readonly DbConnectionFactory _connectionFactory;

    public UserRepository(DbConnectionFactory connectionFactory)
    {
        _connectionFactory = connectionFactory;
    }

    public async Task<User?> GetByEmailAsync(string email)
    {
        const string sql = "SELECT id, name, email, password_hash, created_at FROM users WHERE email = @Email";

        using var conn = _connectionFactory.Create();
        await conn.OpenAsync();

        using var cmd = new NpgsqlCommand(sql, conn);
        cmd.Parameters.AddWithValue("@Email", email);

        using var reader = await cmd.ExecuteReaderAsync();
        if (await reader.ReadAsync())
        {
            return new User
            {
                Id = reader.GetInt32(0),
                Name = reader.GetString(1),
                Email = reader.GetString(2),
                PasswordHash = reader.GetString(3),
                CreatedAt = reader.GetDateTime(4)
            };
        }

        return null;
    }

    public async Task<User?> GetByIdAsync(int id)
    {
        const string sql = "SELECT id, name, email, password_hash, created_at FROM users WHERE id = @Id";

        using var conn = _connectionFactory.Create();
        await conn.OpenAsync();

        using var cmd = new NpgsqlCommand(sql, conn);
        cmd.Parameters.AddWithValue("@Id", id);

        using var reader = await cmd.ExecuteReaderAsync();
        if (await reader.ReadAsync())
        {
            return new User
            {
                Id = reader.GetInt32(0),
                Name = reader.GetString(1),
                Email = reader.GetString(2),
                PasswordHash = reader.GetString(3),
                CreatedAt = reader.GetDateTime(4)
            };
        }

        return null;
    }

    public async Task<int> InsertAsync(User user)
    {
        const string sql = @"
            INSERT INTO users (name, email, password_hash, created_at)
            VALUES (@Name, @Email, @PasswordHash, @CreatedAt)
            RETURNING id";

        using var conn = _connectionFactory.Create();
        await conn.OpenAsync();

        using var cmd = new NpgsqlCommand(sql, conn);
        cmd.Parameters.AddWithValue("@Name", user.Name);
        cmd.Parameters.AddWithValue("@Email", user.Email);
        cmd.Parameters.AddWithValue("@PasswordHash", user.PasswordHash);
        cmd.Parameters.AddWithValue("@CreatedAt", DateTime.UtcNow);

        return (int)(await cmd.ExecuteScalarAsync())!;
    }
}
