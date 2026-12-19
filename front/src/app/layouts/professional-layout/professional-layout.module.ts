import { DragDropModule } from '@angular/cdk/drag-drop'

import { NgModule } from '@angular/core';

import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';

// ✅ Componentes compartidos
import { ComponentsModule } from '../../components/components.module';

import { ProfessionalLayoutComponent } from './professional-layout.component';
import { ProfessionalLayoutRoutes } from './professional-layout.routing';
import { ProfessionalProfileComponent } from '../../pages/professional/professional-profile.component';

// ✅ COMPONENTES DE PACIENTES
import { MyPatientsComponent } from '../../pages/professional/my-patients/my-patients.component';

// ✅ NUEVO: Página para ver historial + form de evolución (AJUSTA EL PATH SI ES DISTINTO)
import { PatientEvolutionPageComponent } from '../../pages/professional/patient-evolution-page/patient-evolution-page.component';
import { PatientPlansPageComponent } from 'src/app/pages/professional/patient-plans-page/patient-plans-page.component';
import { ProfessionalAgendaComponent } from 'src/app/pages/professional/professional-agenda/professional-agenda.component';
import { BibliotecaComponent } from 'src/app/pages/biblioteca/biblioteca.component';
import { SharedModule } from 'src/app/shared/shared.module';

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(ProfessionalLayoutRoutes),
    FormsModule,
    ReactiveFormsModule, // ✅ Habilita [formGroup] y reactive forms
    HttpClientModule,
    NgbModule,
    ComponentsModule, 
     DragDropModule,
     SharedModule,
  ],
  declarations: [
    ProfessionalLayoutComponent,
    ProfessionalProfileComponent,
    MyPatientsComponent,
    PatientEvolutionPageComponent,
    PatientPlansPageComponent,
    ProfessionalAgendaComponent,
  BibliotecaComponent,
  ]
})
export class ProfessionalLayoutModule {}