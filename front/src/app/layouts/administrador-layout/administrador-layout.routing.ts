import { Routes } from '@angular/router';
import { AdminCartsComponent } from 'src/app/pages/admin/admin-carts/admin-carts.component';
import { AdminCategoriesComponent } from 'src/app/pages/admin/admin-categories/admin-categories.component';
import { AdminConsultationsComponent } from 'src/app/pages/admin/admin-consultations/admin-consultations.component';
import { AdminCredentialsComponent } from 'src/app/pages/admin/admin-credentials/admin-credentials.component';
import { AdminDeliveriesComponent } from 'src/app/pages/admin/admin-deliveries/admin-deliveries.component';
import { AdminOrdersComponent } from 'src/app/pages/admin/admin-orders/admin-orders.component';
import { AdminPaymentsComponent } from 'src/app/pages/admin/admin-payments/admin-payments.component';
import { AdminPlansComponent } from 'src/app/pages/admin/admin-plans/admin-plans.component';
import { AdminProductsComponent } from 'src/app/pages/admin/admin-products/admin-products.component';
import { AdminProfessionalsComponent } from 'src/app/pages/admin/admin-professionals/admin-professionals.component';
import { AdminSubscriptionsComponent } from 'src/app/pages/admin/admin-subscriptions/admin-subscriptions.component';
import { AdminUsersComponent } from 'src/app/pages/admin/admin-users/admin-users.component';


export const AdministradorLayoutRoutes: Routes = [
 

  { path: 'users', component: AdminUsersComponent },
  { path: 'credentials', component: AdminCredentialsComponent },

  { path: 'categories', component: AdminCategoriesComponent },
  { path: 'products', component: AdminProductsComponent },
  { path: 'carts', component: AdminCartsComponent },
{ path: 'deliveries', component: AdminDeliveriesComponent },
{ path: 'orders', component: AdminOrdersComponent },
{ path: 'payments', component: AdminPaymentsComponent },
{ path: 'subscriptions', component: AdminSubscriptionsComponent },
{ path: 'plans', component: AdminPlansComponent },
{ path: 'professionals', component: AdminProfessionalsComponent },
{ path: 'consultations', component: AdminConsultationsComponent },



  { path: '**', redirectTo: 'users' },
];