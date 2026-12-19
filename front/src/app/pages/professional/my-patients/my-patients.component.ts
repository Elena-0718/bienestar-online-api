import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ProfessionalService } from 'src/app/services/professional.service';
import { Patient } from 'src/app/models/patient.model';

@Component({
  selector: 'app-my-patients',
  templateUrl: './my-patients.component.html',
  styleUrls: ['./my-patients.component.scss']
})
export class MyPatientsComponent implements OnInit {

  patients: Patient[] = [];
  filteredPatients: Patient[] = [];
  loading: boolean = true;
  searchTerm: string = '';

  constructor(
    private professionalService: ProfessionalService,
    private router: Router,
    private modalService: NgbModal // (opcional) si ya no usarás modales, puedes eliminarlo
  ) {}

  ngOnInit(): void {
    this.loadPatients();
  }

  loadPatients(): void {
    this.loading = true;

    this.professionalService.getMyPatients().subscribe({
      next: (response: any) => {
        // Tu API puede devolver response.data o un array directo
        this.patients = response?.data ?? response ?? [];
        this.filteredPatients = [...this.patients];
        this.loading = false;
      },
      error: (err) => {
        console.error('Error al obtener pacientes', err);
        this.loading = false;
      }
    });
  }

  onSearch(): void {
    const term = (this.searchTerm || '').toLowerCase().trim();
    if (!term) {
      this.filteredPatients = [...this.patients];
      return;
    }

    this.filteredPatients = this.patients.filter(p =>
      (p.fullName || '').toLowerCase().includes(term) ||
      (p.email || '').toLowerCase().includes(term)
    );
  }

  /** ✅ Navega a la nueva página de evolución del paciente */
  goToEvolution(patient: Patient): void {
    const uuid = (patient as any)?.uuid || (patient as any)?.userUuid || (patient as any)?.user_uuid;

    if (!uuid) {
      console.error('No se encontró UUID del paciente para navegar a evolución:', patient);
      return;
    }

    this.router.navigate(['/professional/patients', uuid, 'evolution']);
  }

  /** ✅ Navega a la nueva página de planes del paciente */
  goToUpdatePlan(patient: Patient): void {
    const uuid = (patient as any)?.uuid || (patient as any)?.userUuid || (patient as any)?.user_uuid;

    if (!uuid) {
      console.error('No se encontró UUID del paciente para navegar a planes:', patient);
      return;
    }

    // FIX mínimo: si necesitas pasar planType como query param (para BIENESTAR/NUTRITION/FITNESS)
    const planType = (patient as any)?.planType || (patient as any)?.plan_type;

    this.router.navigate(
      ['/professional/patients', uuid, 'plans'],
      planType ? { queryParams: { type: planType } } : undefined
    );
  }
}