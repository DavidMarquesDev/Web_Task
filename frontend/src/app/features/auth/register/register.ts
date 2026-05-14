import { Component, inject, ChangeDetectorRef } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../../core/auth/auth';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [ReactiveFormsModule, RouterModule],
  template: `
    <div class="auth-page">
      <div class="card auth-card">
        <div class="auth-header">
          <div class="auth-icon">📝</div>
          <h2>Criar Conta</h2>
          <p class="auth-subtitle">Cadastre-se para gerenciar suas tarefas</p>
        </div>

        <form [formGroup]="registerForm" (ngSubmit)="onSubmit()">
          <div class="form-group">
            <label for="name">👤 Nome</label>
            <input id="name" type="text" formControlName="name" placeholder="Seu nome completo" />
            @if (registerForm.get('name')?.invalid && registerForm.get('name')?.touched) {
              <span class="field-error">Nome obrigatório</span>
            }
          </div>

          <div class="form-group">
            <label for="email">📧 Email</label>
            <input id="email" type="email" formControlName="email" placeholder="seu@email.com" />
            @if (registerForm.get('email')?.invalid && registerForm.get('email')?.touched) {
              <span class="field-error">Email inválido</span>
            }
          </div>

          <div class="form-group">
            <label for="password">🔒 Senha</label>
            <input id="password" type="password" formControlName="password" placeholder="Mínimo 6 caracteres" />
            @if (registerForm.get('password')?.invalid && registerForm.get('password')?.touched) {
              <span class="field-error">Mínimo de 6 caracteres</span>
            }
          </div>

          <button type="submit" class="btn btn-primary btn-full" [disabled]="registerForm.invalid">
            Criar Conta
          </button>
        </form>

        @if (error) {
          <div class="error-message" style="margin-top:1rem;">{{ error }}</div>
        }

        <div class="auth-footer">
          <p>Já tem conta? <a routerLink="/login">Faça login</a></p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .auth-page {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: calc(100vh - 64px - 4rem);
    }
    .auth-card {
      width: 100%;
      max-width: 420px;
      padding: 2.5rem;
    }
    .auth-header { text-align: center; margin-bottom: 2rem; }
    .auth-icon { font-size: 2.5rem; margin-bottom: 0.5rem; }
    .auth-header h2 { font-size: 1.5rem; font-weight: 700; color: #1e293b; }
    .auth-subtitle { color: #94a3b8; font-size: 0.9rem; margin-top: 0.3rem; }

    .auth-card .form-group { margin-bottom: 1.25rem; }
    .auth-card .form-group label {
      display: block;
      font-size: 0.875rem;
      font-weight: 600;
      color: #374151;
      margin-bottom: 0.4rem;
    }
    .auth-card .form-group input {
      width: 100%;
      padding: 0.65rem 0.75rem;
      border: 1px solid #d1d5db;
      border-radius: 8px;
      font-size: 0.9rem;
      transition: border-color 0.2s, box-shadow 0.2s;
    }
    .auth-card .form-group input:focus {
      outline: none;
      border-color: #4f46e5;
      box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.1);
    }

    .field-error {
      display: block;
      font-size: 0.8rem;
      color: #ef4444;
      margin-top: 0.3rem;
    }

    .btn-full { width: 100%; justify-content: center; padding: 0.75rem; font-size: 1rem; }

    .auth-footer {
      text-align: center;
      margin-top: 1.5rem;
      padding-top: 1.5rem;
      border-top: 1px solid #f1f5f9;
    }
    .auth-footer p { color: #64748b; font-size: 0.9rem; }
  `]
})
export class Register {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly cdr = inject(ChangeDetectorRef);

  error = '';

  registerForm = this.fb.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]]
  });

  onSubmit(): void {
    if (this.registerForm.invalid) return;

    this.authService.register({
      name: this.registerForm.value.name!,
      email: this.registerForm.value.email!,
      password: this.registerForm.value.password!
    }).subscribe({
      next: () => this.router.navigate(['/tasks']),
      error: (err) => {
        this.error = err.error?.error || 'Registration failed';
        this.cdr.detectChanges();
      }
    });
  }
}
