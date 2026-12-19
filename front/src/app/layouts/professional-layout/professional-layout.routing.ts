import { Routes } from '@angular/router';
import { ProfessionalProfileComponent } from '../../pages/professional/professional-profile.component';
import { MyPatientsComponent } from '../../pages/professional/my-patients/my-patients.component';
import { PatientEvolutionPageComponent } from '../../pages/professional/patient-evolution-page/patient-evolution-page.component';
import { PatientPlansPageComponent } from 'src/app/pages/professional/patient-plans-page/patient-plans-page.component';
import { ProfessionalAgendaComponent } from 'src/app/pages/professional/professional-agenda/professional-agenda.component';
import { BibliotecaComponent } from 'src/app/pages/biblioteca/biblioteca.component';

export const ProfessionalLayoutRoutes: Routes = [

    // 1️⃣ Redirección por defecto
    { 
        path: '', 
        redirectTo: 'my-patients', 
        pathMatch: 'full' 
    },

    // 2️⃣ Perfil Profesional
    { 
        path: 'profile', 
        component: ProfessionalProfileComponent 
    },

    // 3️⃣ Lista de Pacientes
    { 
        path: 'my-patients', 
        component: MyPatientsComponent 
    },

    // 4️⃣ 🔥 NUEVA RUTA: Historial + Formulario de Evolución
    { 
        path: 'patients/:uuid/evolution',
        component: PatientEvolutionPageComponent
    },

    { path: 'patients/:uuid/plans', component: PatientPlansPageComponent },

   {
  path: 'agenda',
  component: ProfessionalAgendaComponent
},
{ path: 'biblioteca',    component: BibliotecaComponent },

    // 5️⃣ Fallback
    { 
        path: '**', 
        redirectTo: 'my-patients' 
    }
];