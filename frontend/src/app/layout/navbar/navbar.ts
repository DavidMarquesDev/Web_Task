import { Component, inject } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../core/auth/auth';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterModule],
  template: `
    <nav>
      <a routerLink="/tasks" class="logo">Task Manager</a>
      <div class="nav-links">
        @if (authService.isAuthenticated()) {
          <button (click)="logout()">Sair</button>
        } @else {
          <a routerLink="/login">Login</a>
          <a routerLink="/register">Cadastro</a>
        }
      </div>
    </nav>
  `,
  styles: [`
    nav { display: flex; justify-content: space-between; align-items: center; padding: 1rem 2rem; background: #1e293b; color: white; }
    .logo { font-weight: bold; text-decoration: none; color: white; }
    .nav-links { display: flex; gap: 1rem; align-items: center; }
    a { color: white; text-decoration: none; }
    button { background: none; border: 1px solid white; color: white; padding: 0.25rem 1rem; cursor: pointer; }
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
