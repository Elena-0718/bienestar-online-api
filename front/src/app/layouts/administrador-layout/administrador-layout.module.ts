import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';

import { ComponentsModule } from 'src/app/components/components.module';
import { AdministradorLayoutRoutes } from './administrador-layout.routing';

import { AdministradorLayoutComponent } from './administrador-layout.component';

// Páginas admin

import { AdminUsersComponent } from 'src/app/pages/admin/admin-users/admin-users.component';
import { AdminCredentialsComponent } from 'src/app/pages/admin/admin-credentials/admin-credentials.component';
import { AdminCategoriesComponent } from 'src/app/pages/admin/admin-categories/admin-categories.component';
import { AdminProductsComponent } from 'src/app/pages/admin/admin-products/admin-products.component';
import { AdminDeliveriesComponent } from 'src/app/pages/admin/admin-deliveries/admin-deliveries.component';
import { AdminCartsComponent } from 'src/app/pages/admin/admin-carts/admin-carts.component';
import { AdminOrdersComponent } from 'src/app/pages/admin/admin-orders/admin-orders.component';
import { AdminPaymentsComponent } from 'src/app/pages/admin/admin-payments/admin-payments.component';
import { AdminSubscriptionsComponent } from 'src/app/pages/admin/admin-subscriptions/admin-subscriptions.component';
import { AdminPlansComponent } from 'src/app/pages/admin/admin-plans/admin-plans.component';
import { AdminProfessionalsComponent } from 'src/app/pages/admin/admin-professionals/admin-professionals.component';
import { AdminConsultationsComponent } from 'src/app/pages/admin/admin-consultations/admin-consultations.component';


@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(AdministradorLayoutRoutes),
    FormsModule,
    ReactiveFormsModule,
    HttpClientModule,
    NgbModule,
    ComponentsModule,
  ],
  declarations: [
    AdministradorLayoutComponent,
    AdminUsersComponent,
    AdminCredentialsComponent,
    AdminProductsComponent,
    AdminCategoriesComponent,
     AdminCartsComponent,
    AdminDeliveriesComponent,
     AdminOrdersComponent,
     AdminPaymentsComponent,
     AdminSubscriptionsComponent,
     AdminPlansComponent,
     AdminProfessionalsComponent,
     AdminConsultationsComponent 
   
  ],
})
export class AdministradorLayoutModule {}