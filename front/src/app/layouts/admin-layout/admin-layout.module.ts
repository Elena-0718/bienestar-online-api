import { NgModule } from '@angular/core';
import { HttpClientModule } from '@angular/common/http';import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { ClipboardModule } from 'ngx-clipboard';

import { AdminLayoutRoutes } from './admin-layout.routing';
import { DashboardComponent } from '../../pages/dashboard/dashboard.component';
import { IconsComponent } from '../../pages/icons/icons.component';
import { MapsComponent } from '../../pages/maps/maps.component';
import { UserProfileComponent } from '../../pages/user-profile/user-profile.component';
import { TablesComponent } from '../../pages/tables/tables.component';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { MyPlansComponent } from 'src/app/pages/planes/my-plans.component';
import { CreateConsultationComponent } from 'src/app/pages/consultation/create-consultation.component';
import { PaymentDetailComponent } from 'src/app/pages/payment/payment-detail.component';
import { MiCarritoComponent } from 'src/app/pages/carrito/mi-carrito.component';
import { MisPedidosComponent } from 'src/app/pages/mis-pedidos/mis-pedidos.component';
import { ProgresoComponent } from 'src/app/pages/progress/progreso.component';
import { SupportComponent } from 'src/app/pages/support/support.component';
import { ProductosComponent } from 'src/app/pages/productos/productos.component';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { SharedModule } from 'src/app/shared/shared.module';
import { UserProfessionalsComponent } from 'src/app/pages/user-professionals/user-professionals.component';


@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(AdminLayoutRoutes),
    FormsModule,
    HttpClientModule,
    NgbModule,
    ClipboardModule, 
    ReactiveFormsModule,
    DragDropModule,
    SharedModule,
  ],
  declarations: [
    DashboardComponent,
    UserProfileComponent,
    TablesComponent,
    IconsComponent,
    MapsComponent,
    MyPlansComponent,
    CreateConsultationComponent,
    ProductosComponent,
    PaymentDetailComponent,
    MiCarritoComponent,
    MisPedidosComponent,
    ProgresoComponent,
    SupportComponent,
    UserProfessionalsComponent
    

  ]
})

export class AdminLayoutModule {}
