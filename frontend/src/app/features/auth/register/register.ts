import { Component, inject } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../../core/auth/auth';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [ReactiveFormsModule, RouterModule],
  template: `
    <div class="auth-container">
      <h2>Cadastro</h2>
      <form [formGroup]="registerForm" (ngSubmit)="onSubmit()">
        <div>
          <label for="name">Nome</label>
          <input id="name" type="text" formControlName="name" required />
        </div>
        <div>
          <label for="email">Email</label>
          <input id="email" type="email" formControlName="email" required />
        </div>
        <div>
          <label for="password">Senha (mín. 6 caracteres)</label>
          <input id="password" type="password" formControlName="password" required />
        </div>
        <button type="submit" [disabled]="registerForm.invalid">Cadastrar</button>
        <p><a routerLink="/login">Já tem conta? Login</a></p>
      </form>
      @if (error) {
        <p class="error">{{ error }}</p>
      }
    </div>
  `,
  styles: [`
    .auth-container { max-width: 400px; margin: 2rem auto; padding: 2rem; }
    .error { color: red; }
    label { display: block; margin: 0.5rem 0; }
    input { width: 100%; padding: 0.5rem; margin-bottom: 1rem; }
    button { padding: 0.5rem 2rem; }
  `]
})
export class Register {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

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
      error: (err) => this.error = err.error?.error || 'Registration failed'
    });
  }
}
