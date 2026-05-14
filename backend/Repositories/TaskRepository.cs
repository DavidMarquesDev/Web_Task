using Backend.Database;
using Backend.Models;
using Npgsql;

namespace Backend.Repositories;

public class TaskRepository
{
    private readonly DbConnectionFactory _connectionFactory;

    public TaskRepository(DbConnectionFactory connectionFactory)
    {
        _connectionFactory = connectionFactory;
    }

    public async Task<IEnumerable<TaskItem>> GetAllByUserIdAsync(int userId)
    {
        const string sql = @"
            SELECT id, user_id, title, description, status, due_date, created_at, updated_at
            FROM tasks
            WHERE user_id = @UserId
            ORDER BY created_at DESC";

        using var conn = _connectionFactory.Create();
        await conn.OpenAsync();

        using var cmd = new NpgsqlCommand(sql, conn);
        cmd.Parameters.AddWithValue("@UserId", userId);

        using var reader = await cmd.ExecuteReaderAsync();

        var tasks = new List<TaskItem>();
        while (await reader.ReadAsync())
        {
            tasks.Add(MapTask(reader));
        }

        return tasks;
    }

    public async Task<TaskItem?> GetByIdAsync(int id, int userId)
    {
        const string sql = @"
            SELECT id, user_id, title, description, status, due_date, created_at, updated_at
            FROM tasks
            WHERE id = @Id AND user_id = @UserId";

        using var conn = _connectionFactory.Create();
        await conn.OpenAsync();

        using var cmd = new NpgsqlCommand(sql, conn);
        cmd.Parameters.AddWithValue("@Id", id);
        cmd.Parameters.AddWithValue("@UserId", userId);

        using var reader = await cmd.ExecuteReaderAsync();
        if (await reader.ReadAsync())
        {
            return MapTask(reader);
        }

        return null;
    }

    public async Task<TaskItem> InsertAsync(TaskItem task)
    {
        const string sql = @"
            INSERT INTO tasks (user_id, title, description, status, due_date, created_at, updated_at)
            VALUES (@UserId, @Title, @Description, @Status, @DueDate, @CreatedAt, @UpdatedAt)
            RETURNING id";

        using var conn = _connectionFactory.Create();
        await conn.OpenAsync();

        using var cmd = new NpgsqlCommand(sql, conn);
        cmd.Parameters.AddWithValue("@UserId", task.UserId);
        cmd.Parameters.AddWithValue("@Title", task.Title);
        cmd.Parameters.AddWithValue("@Description", (object?)task.Description ?? DBNull.Value);
        cmd.Parameters.AddWithValue("@Status", task.Status);
        cmd.Parameters.AddWithValue("@DueDate", (object?)task.DueDate ?? DBNull.Value);
        cmd.Parameters.AddWithValue("@CreatedAt", DateTime.UtcNow);
        cmd.Parameters.AddWithValue("@UpdatedAt", DateTime.UtcNow);

        task.Id = (int)(await cmd.ExecuteScalarAsync())!;
        return task;
    }

    public async Task<bool> UpdateAsync(TaskItem task)
    {
        const string sql = @"
            UPDATE tasks
            SET title = @Title, description = @Description, status = @Status,
                due_date = @DueDate, updated_at = @UpdatedAt
            WHERE id = @Id AND user_id = @UserId";

        using var conn = _connectionFactory.Create();
        await conn.OpenAsync();

        using var cmd = new NpgsqlCommand(sql, conn);
        cmd.Parameters.AddWithValue("@Id", task.Id);
        cmd.Parameters.AddWithValue("@UserId", task.UserId);
        cmd.Parameters.AddWithValue("@Title", task.Title);
        cmd.Parameters.AddWithValue("@Description", (object?)task.Description ?? DBNull.Value);
        cmd.Parameters.AddWithValue("@Status", task.Status);
        cmd.Parameters.AddWithValue("@DueDate", (object?)task.DueDate ?? DBNull.Value);
        cmd.Parameters.AddWithValue("@UpdatedAt", DateTime.UtcNow);

        return await cmd.ExecuteNonQueryAsync() > 0;
    }

    public async Task<bool> DeleteAsync(int id, int userId)
    {
        const string sql = "DELETE FROM tasks WHERE id = @Id AND user_id = @UserId";

        using var conn = _connectionFactory.Create();
        await conn.OpenAsync();

        using var cmd = new NpgsqlCommand(sql, conn);
        cmd.Parameters.AddWithValue("@Id", id);
        cmd.Parameters.AddWithValue("@UserId", userId);

        return await cmd.ExecuteNonQueryAsync() > 0;
    }

    private static TaskItem MapTask(NpgsqlDataReader reader)
    {
        return new TaskItem
        {
            Id = reader.GetInt32(0),
            UserId = reader.GetInt32(1),
            Title = reader.GetString(2),
            Description = reader.IsDBNull(3) ? null : reader.GetString(3),
            Status = reader.GetString(4),
            DueDate = reader.IsDBNull(5) ? null : reader.GetDateTime(5),
            CreatedAt = reader.GetDateTime(6),
            UpdatedAt = reader.GetDateTime(7)
        };
    }
}
