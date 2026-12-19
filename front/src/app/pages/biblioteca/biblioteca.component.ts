import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-biblioteca',
  templateUrl: './biblioteca.component.html',
  styleUrls: ['./biblioteca.component.css']
})
export class BibliotecaComponent implements OnInit {
  // Dejamos el arreglo aquí por si acaso, pero el HTML ahora es autosuficiente
  public secciones = [
    { nombre: 'Nutrición' },
    { nombre: 'Actividad Física' }
  ];

  constructor() { }
  ngOnInit(): void { }
}