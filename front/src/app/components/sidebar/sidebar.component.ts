import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

declare interface RouteInfo {
  path: string;
  title: string;
  icon: string;
  class: string;
}

// ✅ RUTAS PARA USUARIOS/PACIENTES
export const USER_ROUTES: RouteInfo[] = [
  { path: '/user-profile', title: 'Mi Perfil', icon: 'ni-single-02 text-yellow', class: '' },
  { path: '/my-plans', title: 'Mis Planes', icon: 'ni-calendar-grid-58 text-info', class: '' },
  { path: '/user-professionals', title: 'Profesionales', icon: 'ni-user-run text-info', class: '' },
  { path: '/consultas', title: 'Consultas', icon: 'ni-chat-round text-success', class: '' },
  { path: '/progreso', title: 'Mi Progreso', icon: 'ni-chart-bar-32 text-danger', class: '' },
  { path: '/productos', title: 'Mis Productos', icon: 'ni-chart-bar-32 text-danger', class: '' },
  { path: '/biblioteca', title: 'Biblioteca', icon: 'ni-books text-success', class: '' },
  { path: '/support', title: 'Soporte', icon: 'ni-support-16 text-info', class: '' },
];

// ✅ RUTAS PARA PROFESIONALES (Ajustadas con el prefijo /professional)
export const PROFESSIONAL_ROUTES: RouteInfo[] = [
  { path: '/professional/professional-dashboard', title: 'Panel Especialista', icon: 'ni-tv-2 text-primary', class: '' },
  { path: '/professional/profile', title: 'Mi Perfil Profesional', icon: 'ni-single-02 text-yellow', class: '' },
  { path: '/professional/my-patients', title: 'Mis Pacientes', icon: 'ni-bullet-list-67 text-red', class: '' },
  { path: '/professional/agenda', title: 'Mi Agenda', icon: 'ni-calendar-grid-58 text-info', class: '' },
  { path: '/professional/biblioteca', title: 'Biblioteca', icon: 'ni-books text-success', class: '' },
];

// ✅ RUTAS PARA ADMIN (prefijo /admin)
export const ADMIN_ROUTES: RouteInfo[] = [

  { path: '/admin/users', title: 'Gestión de Usuarios', icon: 'ni-single-02 text-yellow', class: '' },
  { path: '/admin/credentials', title: 'Credenciales', icon: 'ni-key-25 text-info', class: '' },
    { path: '/admin/categories', title: 'Categorías', icon: 'ni-tag text-info', class: '' },
  { path: '/admin/products', title: 'Productos', icon: 'ni-basket text-success', class: '' },
 { path: '/admin/carts', title: 'Carritos', icon: 'ni-cart text-info', class: '' },
{ path: '/admin/deliveries', title: 'Deliveries', icon: 'ni-delivery-fast text-success', class: '' },
{ path: '/admin/orders', title: 'Órdenes', icon: 'ni-bag-17 text-warning', class: '' },
{ path: '/admin/payments', title: 'Pagos', icon: 'ni-credit-card text-success', class: '' },
{ path: '/admin/subscriptions', title: 'Suscripciones', icon: 'ni-bullet-list-67 text-info', class: '' },
{ path: '/admin/plans', title: 'Planes', icon: 'ni-collection text-purple', class: '' },
{ path: '/admin/professionals', title: 'Profesionales', icon: 'ni-single-02 text-yellow', class: '' },
{ path: '/admin/consultations', title: 'Consultas', icon: 'ni-chat-round text-success', class: '' },
];

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.scss']
})
export class SidebarComponent implements OnInit {

  public menuItems: any[];
  public isCollapsed = true;
  public currentUser: any;

  constructor(
    private router: Router,
    private authService: AuthService
  ) {}

  ngOnInit() {
    // Escuchamos al usuario actual de forma reactiva
    this.authService.currentUser$.subscribe(user => {
      if (user) {
        this.currentUser = user;
        this.setMenuByRole(user);
      }
    });

    this.router.events.subscribe(() => {
      this.isCollapsed = true;
    });
  }

  private setMenuByRole(user: any) {
    // Validamos el rol que viene de la base de datos
    const role = (user.role || user.credential?.role || '').toUpperCase();

    if (role === 'ADMIN') {
      console.log('Cargando menú de Admin');
      this.menuItems = ADMIN_ROUTES.filter(menuItem => menuItem);
      return;
    }

    if (role === 'PROFESSIONAL') {
      console.log('Cargando menú de Especialista');
      this.menuItems = PROFESSIONAL_ROUTES.filter(menuItem => menuItem);
      return;
    }

    console.log('Cargando menú de Paciente');
    this.menuItems = USER_ROUTES.filter(menuItem => menuItem);
  }

  onLogout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}