import { Component, inject } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../core/auth/auth';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterModule],
  template: `
    <nav>
      <a routerLink="/tasks" class="logo">📋 Task Manager</a>
      <div class="nav-links">
        @if (authService.isAuthenticated()) {
          <button class="btn-logout" (click)="logout()">🚪 Sair</button>
        } @else {
          <a routerLink="/login" class="nav-link">Entrar</a>
          <a routerLink="/register" class="nav-link btn-register">Cadastrar</a>
        }
      </div>
    </nav>
  `,
  styles: [`
    nav {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0 2rem;
      height: 64px;
      background: linear-gradient(135deg, #1e293b 0%, #334155 100%);
      color: #fff;
      box-shadow: 0 1px 3px rgba(0,0,0,0.12);
      position: sticky;
      top: 0;
      z-index: 100;
    }
    .logo {
      font-weight: 700;
      font-size: 1.2rem;
      text-decoration: none;
      color: #fff;
      letter-spacing: -0.02em;
    }
    .nav-links { display: flex; gap: 0.75rem; align-items: center; }
    .nav-link {
      color: #e2e8f0;
      text-decoration: none;
      font-size: 0.9rem;
      font-weight: 500;
      padding: 0.4rem 0.8rem;
      border-radius: 6px;
      transition: all 0.2s;
    }
    .nav-link:hover { background: rgba(255,255,255,0.1); color: #fff; text-decoration: none; }
    .btn-register {
      background: #4f46e5;
      color: #fff;
    }
    .btn-register:hover { background: #4338ca; color: #fff; }
    .btn-logout {
      background: transparent;
      color: #e2e8f0;
      border: 1px solid #475569;
      padding: 0.4rem 1rem;
      border-radius: 6px;
      cursor: pointer;
      font-size: 0.875rem;
      font-weight: 500;
      transition: all 0.2s;
    }
    .btn-logout:hover { background: rgba(255,255,255,0.1); color: #fff; border-color: #64748b; }
  `]
})
export class Navbar {
  protected readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
