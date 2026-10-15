import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { Component, computed, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatMenuModule } from '@angular/material/menu';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { map } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';
import { corAvatarClasse, obterIniciais } from '../../utils/avatar.util';

interface NavItem {
  label: string;
  icon: string;
  path: string;
  adminOnly?: boolean;
}

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [
    MatButtonModule,
    MatDividerModule,
    MatIconModule,
    MatListModule,
    MatMenuModule,
    MatSidenavModule,
    MatToolbarModule,
    MatTooltipModule,
    RouterLink,
    RouterLinkActive,
    RouterOutlet
  ],
  templateUrl: './layout.component.html',
  styleUrl: './layout.component.scss'
})
export class LayoutComponent {
  private readonly authService = inject(AuthService);

  readonly usuario = this.authService.usuario;
  readonly isAdmin = this.authService.isAdmin;

  readonly iniciais = computed(() => obterIniciais(this.usuario()?.nome));
  readonly avatarClasse = computed(() => corAvatarClasse(this.usuario()?.nome));

  private readonly isHandsetSignal = signal(false);
  readonly isHandset = this.isHandsetSignal.asReadonly();
  readonly sidenavMode = computed(() => (this.isHandset() ? 'over' : 'side'));
  readonly sidenavOpened = computed(() => !this.isHandset());

  readonly navItems: NavItem[] = [
    { label: 'Dashboard', icon: 'dashboard', path: '/dashboard' },
    { label: 'Atendimento', icon: 'contact_page', path: '/perfil-aluno' },
    { label: 'Livros', icon: 'menu_book', path: '/livros' },
    { label: 'Turmas', icon: 'groups', path: '/turmas' },
    { label: 'Alunos', icon: 'school', path: '/alunos' },
    { label: 'Distribuições', icon: 'assignment_turned_in', path: '/distribuicoes' },
    { label: 'Devoluções', icon: 'assignment_return', path: '/devolucoes' },
    { label: 'Relatórios', icon: 'summarize', path: '/relatorios' },
    { label: 'Cursos', icon: 'account_balance', path: '/cursos', adminOnly: true },
    { label: 'Anos/Séries', icon: 'sort', path: '/anos-series', adminOnly: true },
    { label: 'Importar Alunos', icon: 'upload_file', path: '/alunos/importar', adminOnly: true },
    { label: 'Novo usuário', icon: 'person_add', path: '/auth/usuarios/novo', adminOnly: true }
  ];

  constructor(breakpointObserver: BreakpointObserver) {
    breakpointObserver
      .observe([Breakpoints.Handset, Breakpoints.Small])
      .pipe(map((result) => result.matches))
      .subscribe((isHandset) => this.isHandsetSignal.set(isHandset));
  }

  get visibleNavItems(): NavItem[] {
    return this.navItems.filter((item) => !item.adminOnly || this.isAdmin());
  }

  logout(): void {
    this.authService.logout();
  }
}
