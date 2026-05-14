import { Component, inject, ChangeDetectorRef } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../../core/auth/auth';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterModule],
  template: `
    <div class="auth-page">
      <div class="card auth-card">
        <div class="auth-header">
          <div class="auth-icon">🔐</div>
          <h2>Bem-vindo de volta!</h2>
          <p class="auth-subtitle">Faça login para continuar</p>
        </div>

        <form [formGroup]="loginForm" (ngSubmit)="onSubmit()">
          <div class="form-group">
            <label for="email">📧 Email</label>
            <input id="email" type="email" formControlName="email" placeholder="seu@email.com" />
            @if (loginForm.get('email')?.invalid && loginForm.get('email')?.touched) {
              <span class="field-error">Email inválido</span>
            }
          </div>

          <div class="form-group">
            <label for="password">🔒 Senha</label>
            <input id="password" type="password" formControlName="password" placeholder="Sua senha" />
            @if (loginForm.get('password')?.invalid && loginForm.get('password')?.touched) {
              <span class="field-error">Senha obrigatória</span>
            }
          </div>

          <button type="submit" class="btn btn-primary btn-full" [disabled]="loginForm.invalid">
            Entrar
          </button>
        </form>

        @if (error) {
          <div class="error-message" style="margin-top:1rem;">{{ error }}</div>
        }

        <div class="auth-footer">
          <p>Não tem conta? <a routerLink="/register">Cadastre-se</a></p>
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
export class Login {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly cdr = inject(ChangeDetectorRef);

  error = '';

  loginForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required]
  });

  onSubmit(): void {
    if (this.loginForm.invalid) return;

    this.authService.login({
      email: this.loginForm.value.email!,
      password: this.loginForm.value.password!
    }).subscribe({
      next: () => this.router.navigate(['/tasks']),
      error: (err) => {
        this.error = err.error?.error || 'Login failed';
        this.cdr.detectChanges();
      }
    });
  }
}
