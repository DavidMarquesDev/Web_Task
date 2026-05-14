import { Component, inject, OnInit } from '@angular/core';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TaskService } from '../../../core/task/task.service';

@Component({
  selector: 'app-task-form',
  standalone: true,
  imports: [ReactiveFormsModule, RouterModule],
  template: `
    <div class="form-container">
      <h2>{{ isEdit ? 'Editar' : 'Nova' }} Tarefa</h2>
      <form [formGroup]="taskForm" (ngSubmit)="onSubmit()">
        <div>
          <label for="title">Título</label>
          <input id="title" type="text" formControlName="title" required />
        </div>
        <div>
          <label for="description">Descrição</label>
          <textarea id="description" formControlName="description" rows="4"></textarea>
        </div>
        @if (isEdit) {
          <div>
            <label for="status">Status</label>
            <select id="status" formControlName="status">
              <option value="pending">Pendente</option>
              <option value="in_progress">Em Andamento</option>
              <option value="done">Concluída</option>
            </select>
          </div>
        }
        <div>
          <label for="dueDate">Data de Vencimento</label>
          <input id="dueDate" type="date" formControlName="dueDate" />
        </div>
        <div class="actions">
          <button type="submit" [disabled]="taskForm.invalid">
            {{ isEdit ? 'Atualizar' : 'Criar' }}
          </button>
          <button type="button" routerLink="/tasks">Cancelar</button>
        </div>
      </form>
      @if (error) {
        <p class="error">{{ error }}</p>
      }
    </div>
  `,
  styles: [`
    .form-container { max-width: 500px; margin: 2rem auto; padding: 1rem; }
    label { display: block; margin: 0.5rem 0; }
    input, textarea, select { width: 100%; padding: 0.5rem; margin-bottom: 1rem; }
    .actions { display: flex; gap: 1rem; }
    .error { color: red; }
  `]
})
export class TaskForm implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly taskService = inject(TaskService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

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
      },
      error: () => this.error = 'Erro ao carregar tarefa'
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
        error: () => this.error = 'Erro ao atualizar tarefa'
      });
    } else {
      this.taskService.create(request).subscribe({
        next: () => this.router.navigate(['/tasks']),
        error: () => this.error = 'Erro ao criar tarefa'
      });
    }
  }
}
