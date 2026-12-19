import { Component, OnInit, ElementRef } from '@angular/core';
import { USER_ROUTES, PROFESSIONAL_ROUTES, ADMIN_ROUTES } from '../sidebar/sidebar.component';
import { Location } from '@angular/common';
import { Router, NavigationEnd } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.scss']
})
export class NavbarComponent implements OnInit {

  public focus: boolean = false;
  public listTitles: any[] = [];
  public currentUser: any;
  public pageTitle: string = '';

  constructor(
    private location: Location,
    private element: ElementRef,
    private router: Router,
    public authService: AuthService
  ) {}

  ngOnInit(): void {

    // ✅ Unimos rutas de usuario + profesional + admin
    this.listTitles = [...USER_ROUTES, ...PROFESSIONAL_ROUTES, ...ADMIN_ROUTES];

    // Usuario actual reactivo
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
    });

    // Detectar cambio de ruta para actualizar título
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe(() => {
        this.pageTitle = this.getTitle();
      });

    this.pageTitle = this.getTitle();
  }

  /**
   * Obtiene el título según la ruta actual
   * ✅ FIX: compara por "endsWith" para rutas con prefijo (/admin/xxx, /professional/xxx)
   */
  getTitle(): string {
    let path = this.location.path();

    if (!path) return 'Dashboard';

    // hash routing: "/#/admin/dashboard" -> location.path() suele devolver "/admin/dashboard"
    // aseguramos formato consistente
    if (path.charAt(0) !== '/') path = '/' + path;

    // quita query params si hubiera
    const cleanPath = path.split('?')[0];

    for (const item of this.listTitles) {
      // item.path viene como "/admin/dashboard"
      if (cleanPath === item.path || cleanPath.endsWith(item.path)) {
        return item.title;
      }
    }

    return 'Dashboard';
  }

  /**
   * 🔥 Obtener rol correctamente desde credential
   */
  private getUserRole(): string {
    return (this.currentUser?.credential?.role || this.currentUser?.role || 'USER').toUpperCase();
  }

  /**
   * Dashboard según rol
   */
  getDashboardRoute(): string {
    const role = this.getUserRole();

    if (role === 'PROFESSIONAL') {
      return '/professional/professional-dashboard';
    }

    if (role === 'ADMIN') {
      return '/admin/dashboard';
    }

    return '/dashboard'; // USER
  }

  /**
   * Perfil según rol
   * ⚠️ Ajusta si tú ya tienes una ruta de perfil admin real
   */
  getProfileRoute(): string {
    const role = this.getUserRole();

    if (role === 'PROFESSIONAL') {
      return '/professional/profile';
    }

    if (role === 'ADMIN') {
      // si todavía no existe admin-profile, puedes mandar a users por ahora
      return '/admin/users';
      // o si creas perfil: return '/admin/profile';
    }

    return '/user-profile';
  }

  /**
   * Cerrar sesión
   */
  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}