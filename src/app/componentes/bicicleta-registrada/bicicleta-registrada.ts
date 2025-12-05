import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterModule } from '@angular/router';
import { Bicicleta } from '../../servicios/bicicleta';

@Component({
  selector: 'app-bicicleta-registrada',
  imports: [CommonModule, RouterModule],
  templateUrl: './bicicleta-registrada.html',
  styleUrl: './bicicleta-registrada.css'
})
export class BicicletaRegistrada {
  bicicleta: any = null;
  nombreEstablecimiento = '';
  private bicicletaService = inject(Bicicleta);

  ngOnInit() {
    // Recuperar datos pasados por el router (history.state)
    try {
      const s: any = history.state || {};
      this.bicicleta = s.bicicleta ?? null;
      
      // Obtener nombre del establecimiento
      if (this.bicicleta) {
        // Primero usar identificadorOriginal si existe (flujo QR)
        if (this.bicicleta.identificadorOriginal) {
          this.nombreEstablecimiento = this.bicicleta.identificadorOriginal;
        } 
        // Si no, buscar por el ID del establecimiento
        else if (this.bicicleta.identificador) {
          this.obtenerNombreEstablecimientoPorId(this.bicicleta.identificador);
        }
      }
    } catch (e) {
      this.bicicleta = null;
    }
  }

  obtenerNombreEstablecimientoPorId(identificadorId: string) {
    this.bicicletaService.obtenerEstablecimientoPorIdentificador('').subscribe({
      next: (data: any) => {
        // Buscar el establecimiento que coincida con el ID
        if (Array.isArray(data)) {
          const establecimiento = data.find((est: any) => est._id === identificadorId);
          if (establecimiento) {
            this.nombreEstablecimiento = establecimiento.nombre;
          } else {
            // Si no encuentra por ID, usar el identificador como fallback
            this.nombreEstablecimiento = identificadorId;
          }
        }
      },
      error: (err) => {
        console.warn('No se pudo obtener el nombre del establecimiento', err);
        this.nombreEstablecimiento = identificadorId;
      }
    });
  }

}
