import { Component, OnInit, OnDestroy } from '@angular/core';
import { ProgressService } from 'src/app/services/progress.service';
import { AuthService } from 'src/app/services/auth.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-progreso',
  templateUrl: './progreso.component.html',
  styles: [`
    .mt--7 { margin-top: -6rem !important; }
    .bg-gradient-danger { background: linear-gradient(87deg, #f5365c 0, #f56036 100%) !important; }
    .icon-shape {
      width: 3rem; height: 3rem;
      display: flex; align-items: center; justify-content: center;
      border-radius: 50%;
    }
  `]
})
export class ProgresoComponent implements OnInit, OnDestroy {
  history: any[] = [];
  loading: boolean = true;
  currentUser: any = null;
  
  private subs = new Subscription();

  constructor(
    private progressService: ProgressService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.initLoading();
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
  }

  /**
   * Identifica si el usuario tiene rol de profesional.
   * Útil para ocultar elementos en el HTML mediante *ngIf
   */
  public get isProfessional(): boolean {
    const role = this.currentUser?.role?.name || this.currentUser?.role;
    return role === 'PROFESSIONAL' || role === 'ADMIN';
  }

  public initLoading(): void {
    this.loading = true;
    const authSub = this.authService.getCurrentUser().subscribe({
      next: (res: any) => {
        const user = res?.data || res;
        this.currentUser = user;
        const uuid = user?.uuid || user?.id;

        if (uuid) {
          this.fetchProgress(uuid);
        } else {
          this.loading = false;
        }
      },
      error: (err) => {
        console.error('Error Auth:', err);
        this.loading = false;
      }
    });
    this.subs.add(authSub);
  }

  private fetchProgress(uuid: string): void {
    const progSub = this.progressService.getStats(uuid).subscribe({
      next: (res: any) => {
        const data = res?.data || res;
        // Normalizamos la respuesta del historial
        this.history = Array.isArray(data) ? data : (data?.history || []);
        this.loading = false;
      },
      error: (err) => {
        console.error('Error Progress:', err);
        this.loading = false;
      }
    });
    this.subs.add(progSub);
  }
}