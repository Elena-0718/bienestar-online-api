import { Routes } from '@angular/router';

import { DashboardComponent } from '../../pages/dashboard/dashboard.component';
import { IconsComponent } from '../../pages/icons/icons.component';
import { MapsComponent } from '../../pages/maps/maps.component';
import { UserProfileComponent } from '../../pages/user-profile/user-profile.component';
import { TablesComponent } from '../../pages/tables/tables.component';
import { ProductosComponent } from 'src/app/pages/productos/productos.component';
import { MyPlansComponent } from 'src/app/pages/planes/my-plans.component';
import { ConsultationsComponent } from 'src/app/pages/consultation/consultations.component';
import { ProgresoComponent } from 'src/app/pages/progress/progreso.component';
import { PaymentDetailComponent } from 'src/app/pages/payment/payment-detail.component';
import { MiCarritoComponent } from 'src/app/pages/carrito/mi-carrito.component';
import { MisPedidosComponent } from 'src/app/pages/mis-pedidos/mis-pedidos.component';
import { BibliotecaComponent } from 'src/app/pages/biblioteca/biblioteca.component';
import { SupportComponent } from 'src/app/pages/support/support.component';
import { UserProfessionalsComponent } from 'src/app/pages/user-professionals/user-professionals.component';

export const AdminLayoutRoutes: Routes = [
    { path: 'dashboard',      component: DashboardComponent },
    { path: 'productos',      component: ProductosComponent },
    { path: 'user-profile',   component: UserProfileComponent },
    { path: 'tables',         component: TablesComponent },
    { path: 'icons',          component: IconsComponent },
    { path: 'maps',           component: MapsComponent },
    { path: 'my-plans',       component: MyPlansComponent },
    { path: 'user-professionals',       component: UserProfessionalsComponent },
    { path: 'consultas',      component: ConsultationsComponent },
    // ✅ Esta es la ruta que hará match con tu Sidebar
    { path: 'progreso',       component: ProgresoComponent },
    { path: 'payment-detail/:uuid', component: PaymentDetailComponent },
    { path: 'mi-carrito',     component: MiCarritoComponent },
    { path: 'mis-pedidos',    component: MisPedidosComponent }, 

    { path: 'biblioteca',    component: BibliotecaComponent },
    { path: 'support',    component: SupportComponent },


];