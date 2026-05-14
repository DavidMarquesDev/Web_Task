import { Component, inject, OnInit } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { DatePipe } from '@angular/common';
import { TaskService } from '../../../core/task/task.service';
import { Task } from '../../../core/task/task.model';

@Component({
  selector: 'app-task-list',
  standalone: true,
  imports: [RouterModule, DatePipe],
  template: `
    <div class="tasks-container">
      <div class="header">
        <h2>Minhas Tarefas</h2>
        <button routerLink="/tasks/new">+ Nova Tarefa</button>
      </div>

      @if (loading) {
        <p>Carregando...</p>
      } @else if (tasks.length === 0) {
        <p>Nenhuma tarefa encontrada. Crie uma nova tarefa!</p>
      } @else {
        <table>
          <thead>
            <tr>
              <th>Título</th>
              <th>Status</th>
              <th>Vencimento</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            @for (task of tasks; track task.id) {
              <tr>
                <td>{{ task.title }}</td>
                <td>
                  <span [class]="'status-' + task.status">
                    {{ statusLabel(task.status) }}
                  </span>
                </td>
                <td>{{ task.dueDate | date:'dd/MM/yyyy' }}</td>
                <td>
                  <button (click)="editTask(task.id)">Editar</button>
                  <button (click)="deleteTask(task.id)">Excluir</button>
                </td>
              </tr>
            }
          </tbody>
        </table>
      }

      @if (error) {
        <p class="error">{{ error }}</p>
      }
    </div>
  `,
  styles: [`
    .tasks-container { max-width: 800px; margin: 2rem auto; padding: 1rem; }
    .header { display: flex; justify-content: space-between; align-items: center; }
    table { width: 100%; border-collapse: collapse; margin-top: 1rem; }
    th, td { padding: 0.5rem; text-align: left; border-bottom: 1px solid #ddd; }
    .status-pending { color: #f59e0b; }
    .status-in_progress { color: #3b82f6; }
    .status-done { color: #22c55e; }
    .error { color: red; }
    button { margin-right: 0.5rem; }
  `]
})
export class TaskList implements OnInit {
  private readonly taskService = inject(TaskService);
  private readonly router = inject(Router);

  tasks: Task[] = [];
  loading = true;
  error = '';

  ngOnInit(): void {
    this.loadTasks();
  }

  loadTasks(): void {
    this.taskService.getAll().subscribe({
      next: (tasks) => {
        this.tasks = tasks;
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Erro ao carregar tarefas';
        this.loading = false;
      }
    });
  }

  editTask(id: number): void {
    this.router.navigate(['/tasks', id, 'edit']);
  }

  deleteTask(id: number): void {
    if (confirm('Excluir esta tarefa?')) {
      this.taskService.delete(id).subscribe({
        next: () => this.loadTasks(),
        error: () => this.error = 'Erro ao excluir tarefa'
      });
    }
  }

  statusLabel(status: string): string {
    const labels: Record<string, string> = {
      pending: 'Pendente',
      in_progress: 'Em Andamento',
      done: 'Concluída'
    };
    return labels[status] || status;
  }
}
