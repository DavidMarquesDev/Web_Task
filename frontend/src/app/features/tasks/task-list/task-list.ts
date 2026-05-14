import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { TaskService } from '../../../core/task/task.service';
import { Task } from '../../../core/task/task.model';

@Component({
  selector: 'app-task-list',
  standalone: true,
  imports: [RouterModule],
  template: `
    <div class="tasks-page">
      <div class="tasks-header card">
        <div>
          <h2>📌 Minhas Tarefas</h2>
          <p class="subtitle">{{ tasks.length }} tarefa(s) encontrada(s)</p>
        </div>
        <button class="btn btn-primary" routerLink="/tasks/new">➕ Nova Tarefa</button>
      </div>

      @if (loading) {
        <div class="loading"><div class="spinner"></div></div>
      } @else if (tasks.length === 0) {
        <div class="card empty-state">
          <div class="empty-icon">📝</div>
          <p>Nenhuma tarefa encontrada</p>
          <p style="font-size:0.9rem; margin-top:0.5rem;">Crie sua primeira tarefa para começar!</p>
          <button class="btn btn-primary" style="margin-top:1.5rem;" routerLink="/tasks/new">➕ Nova Tarefa</button>
        </div>
      } @else {
        <div class="card table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Título</th>
                <th>Status</th>
                <th>📅 Vencimento</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              @for (task of tasks; track task.id) {
                <tr>
                  <td class="task-title">{{ task.title }}</td>
                  <td>
                    <span [class]="'badge badge-' + task.status">
                      {{ statusIcon(task.status) }} {{ statusLabel(task.status) }}
                    </span>
                  </td>
                  <td class="task-date">{{ formatDate(task.dueDate) }}</td>
                  <td class="task-actions">
                    <button class="btn btn-secondary btn-sm" (click)="editTask(task.id)">✏️ Editar</button>
                    <button class="btn btn-danger btn-sm" (click)="deleteTask(task.id)">🗑️ Excluir</button>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }

      @if (error) {
        <div class="error-message">{{ error }}</div>
      }
    </div>
  `,
  styles: [`
    .tasks-page { max-width: 900px; margin: 0 auto; }
    .tasks-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 1.5rem 2rem;
      margin-bottom: 1.5rem;
    }
    .tasks-header h2 { font-size: 1.5rem; font-weight: 700; color: #1e293b; margin: 0; }
    .subtitle { font-size: 0.85rem; color: #94a3b8; margin-top: 0.25rem; }

    .table-wrapper {
      overflow: hidden;
      padding: 0;
    }
    table {
      width: 100%;
      border-collapse: collapse;
    }
    thead {
      background: #f8fafc;
    }
    th {
      padding: 1rem 1.5rem;
      text-align: left;
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: #64748b;
      border-bottom: 2px solid #e2e8f0;
    }
    td {
      padding: 1rem 1.5rem;
      border-bottom: 1px solid #f1f5f9;
      vertical-align: middle;
    }
    tr:last-child td { border-bottom: none; }
    tr:hover td { background: #f8fafc; }

    .task-title { font-weight: 500; color: #1e293b; }
    .task-date { color: #64748b; font-size: 0.875rem; }
    .task-actions { display: flex; gap: 0.5rem; }

    .badge {
      display: inline-flex;
      align-items: center;
      gap: 0.3rem;
      padding: 0.25rem 0.75rem;
      border-radius: 20px;
      font-size: 0.8rem;
      font-weight: 500;
    }
    .badge-pending { background: #fef3c7; color: #92400e; }
    .badge-in_progress { background: #dbeafe; color: #1e40af; }
    .badge-done { background: #dcfce7; color: #166534; }
  `]
})
export class TaskList implements OnInit {
  private readonly taskService = inject(TaskService);
  private readonly router = inject(Router);
  private readonly cdr = inject(ChangeDetectorRef);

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
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.error = 'Erro ao carregar tarefas';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  editTask(id: number): void {
    this.router.navigate(['/tasks', id, 'edit']);
  }

  deleteTask(id: number): void {
    if (confirm('Excluir esta tarefa?')) {
      this.taskService.delete(id).subscribe({
        next: () => {
          this.loadTasks();
          this.cdr.detectChanges();
        },
        error: () => {
          this.error = 'Erro ao excluir tarefa';
          this.cdr.detectChanges();
        }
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

  formatDate(date: string | null): string {
    if (!date) return '—';
    const d = new Date(date);
    return d.toLocaleDateString('pt-BR');
  }

  statusIcon(status: string): string {
    const icons: Record<string, string> = {
      pending: '⏳',
      in_progress: '🔄',
      done: '✅'
    };
    return icons[status] || '';
  }
}
