import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TaskService } from '../../../core/task/task.service';

@Component({
  selector: 'app-task-form',
  standalone: true,
  imports: [ReactiveFormsModule, RouterModule],
  template: `
    <div class="form-page">
      <div class="card form-card">
        <h2>{{ isEdit ? '✏️ Editar' : '➕ Nova' }} Tarefa</h2>
        <form [formGroup]="taskForm" (ngSubmit)="onSubmit()">
          <div class="form-group">
            <label for="title">Título <span class="required">*</span></label>
            <input id="title" type="text" formControlName="title" placeholder="Digite o título da tarefa" />
            @if (taskForm.get('title')?.invalid && taskForm.get('title')?.touched) {
              <span class="field-error">O título é obrigatório</span>
            }
          </div>

          <div class="form-group">
            <label for="description">Descrição</label>
            <textarea id="description" formControlName="description" rows="4" placeholder="Descreva sua tarefa (opcional)"></textarea>
          </div>

          @if (isEdit) {
            <div class="form-group">
              <label for="status">Status</label>
              <select id="status" formControlName="status">
                <option value="pending">⏳ Pendente</option>
                <option value="in_progress">🔄 Em Andamento</option>
                <option value="done">✅ Concluída</option>
              </select>
            </div>
          }

          <div class="form-group">
            <label for="dueDate">📅 Data de Vencimento</label>
            <input id="dueDate" type="date" formControlName="dueDate" />
          </div>

          <div class="form-actions">
            <button type="submit" class="btn btn-primary" [disabled]="taskForm.invalid">
              {{ isEdit ? '✏️ Atualizar' : '➕ Criar' }}
            </button>
            <button type="button" class="btn btn-secondary" routerLink="/tasks">Cancelar</button>
          </div>
        </form>
        @if (error) {
          <div class="error-message">{{ error }}</div>
        }
      </div>
    </div>
  `,
  styles: [`
    .form-page { max-width: 560px; margin: 0 auto; }
    .form-card { padding: 2rem; }
    .form-card h2 { font-size: 1.4rem; font-weight: 700; color: #1e293b; margin-bottom: 1.5rem; }

    .form-group { margin-bottom: 1.25rem; }
    .form-group label {
      display: block;
      font-size: 0.875rem;
      font-weight: 600;
      color: #374151;
      margin-bottom: 0.4rem;
    }
    .required { color: #ef4444; }

    .form-group input,
    .form-group textarea,
    .form-group select {
      width: 100%;
      padding: 0.65rem 0.75rem;
      border: 1px solid #d1d5db;
      border-radius: 8px;
      font-size: 0.9rem;
      color: #1e293b;
      background: #fff;
      transition: border-color 0.2s, box-shadow 0.2s;
      font-family: inherit;
    }
    .form-group input:focus,
    .form-group textarea:focus,
    .form-group select:focus {
      outline: none;
      border-color: #4f46e5;
      box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.1);
    }
    .form-group textarea { resize: vertical; min-height: 100px; }

    .field-error {
      display: block;
      font-size: 0.8rem;
      color: #ef4444;
      margin-top: 0.3rem;
    }

    .form-actions {
      display: flex;
      gap: 0.75rem;
      margin-top: 1.5rem;
    }
  `]
})
export class TaskForm implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly taskService = inject(TaskService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly cdr = inject(ChangeDetectorRef);

  isEdit = false;
  taskId?: number;
  error = '';

  taskForm = this.fb.group({
    title: ['', Validators.required],
    description: [''],
    status: ['pending'],
    dueDate: ['']
  });

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEdit = true;
      this.taskId = +id;
      this.loadTask(this.taskId);
    }
  }

  loadTask(id: number): void {
    this.taskService.getById(id).subscribe({
      next: (task) => {
        this.taskForm.patchValue({
          title: task.title,
          description: task.description || '',
          status: task.status,
          dueDate: task.dueDate ? task.dueDate.split('T')[0] : ''
        });
        this.cdr.detectChanges();
      },
      error: () => {
        this.error = 'Erro ao carregar tarefa';
        this.cdr.detectChanges();
      }
    });
  }

  onSubmit(): void {
    if (this.taskForm.invalid) return;

    const value = this.taskForm.value;
    const request = {
      title: value.title!,
      description: value.description || null,
      dueDate: value.dueDate ? new Date(value.dueDate).toISOString() : null
    };

    if (this.isEdit && this.taskId) {
      this.taskService.update(this.taskId, { ...request, status: value.status as any }).subscribe({
        next: () => this.router.navigate(['/tasks']),
        error: () => {
          this.error = 'Erro ao atualizar tarefa';
          this.cdr.detectChanges();
        }
      });
    } else {
      this.taskService.create(request).subscribe({
        next: () => this.router.navigate(['/tasks']),
        error: () => {
          this.error = 'Erro ao criar tarefa';
          this.cdr.detectChanges();
        }
      });
    }
  }
}
