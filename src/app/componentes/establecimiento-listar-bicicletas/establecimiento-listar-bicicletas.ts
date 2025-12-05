import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { Bicicleta, BicicletaModel } from '../../servicios/bicicleta';
import { Estudiante } from '../../servicios/estudiante';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-establecimiento-listar-bicicletas',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './establecimiento-listar-bicicletas.html',
  styleUrls: ['./establecimiento-listar-bicicletas.css']
})
export class EstablecimientoListarBicicletas implements OnInit {
  bicicletaService = inject(Bicicleta);
  estudianteService = inject(Estudiante);

  // Lista completa de bicicletas
  bicicletasCompletas: BicicletaModel[] = [];
  bicicletasFiltradas: BicicletaModel[] = [];

  // Establecimientos (mapa y array) para traducir ID a nombre y mostrar info
  establecimientos: Map<string, string> = new Map();
  establecimientosArray: any[] = [];

  // Estudiantes cargados para mostrar información completa si es necesario
  estudiantesArray: any[] = [];

  // Filtros
  searchEstudiante = '';
  fechaSeleccionada: string | null = null;

  // Modal seleccionado
  selectedBike: any = null;
  isFullScreen = false;

  loading = false;
  message = '';

  ngOnInit() {
    this.cargarDatos();
  }

  async cargarDatos() {
    this.loading = true;
    this.message = '';
    try {
      // Cargar establecimientos primero
      console.log('Cargando establecimientos...');
      const estabs = await firstValueFrom(this.bicicletaService.listarEstablecimientos());
      console.log('Establecimientos cargados:', estabs);
      this.establecimientosArray = estabs || [];
      estabs?.forEach((e: any) => {
        this.establecimientos.set(e._id, e.nombre);
      });

      // Cargar estudiantes
      console.log('Cargando estudiantes...');
      const estudiantes = await firstValueFrom(this.estudianteService.getEstudiantes());
      console.log('Estudiantes cargados:', estudiantes);
      this.estudiantesArray = estudiantes || [];

      // Cargar bicicletas
      console.log('Cargando bicicletas...');
      const bicicletas = await firstValueFrom(this.bicicletaService.listarBicicletas());
      console.log('Bicicletas cargadas:', bicicletas);
      this.bicicletasCompletas = bicicletas || [];
      this.aplicarFiltros();
      
      if (this.bicicletasFiltradas.length === 0) {
        this.message = 'No hay bicicletas disponibles.';
      }
    } catch (err: any) {
      this.message = `Error al cargar datos: ${err.message || err}`;
      console.error('Error completo:', err);
    } finally {
      this.loading = false;
    }
  }

  openDetalles(bici: any) {
    this.selectedBike = bici;
    // No hacemos llamadas adicionales: extraemos información disponible
    const estabId = bici.identificador;
    const est = this.establecimientosArray.find((e: any) => e._id === estabId || e.identificador === estabId) || null;
    const estudianteObj = (bici.estudiante && typeof bici.estudiante === 'object') ? bici.estudiante : (this.estudiantesArray.find((s:any) => s.rut === bici.estudiante || s._id === bici.estudiante) || null);
    // Attach for template use
    (this.selectedBike as any)._establecimiento = est;
    (this.selectedBike as any)._estudiante = estudianteObj;
    this.isFullScreen = false; // reset
  }

  closeDetalles() {
    this.selectedBike = null;
  }

  toggleFullScreen() {
    this.isFullScreen = !this.isFullScreen;
  }

  aplicarFiltros() {
    let resultado = this.bicicletasCompletas || [];

    // Filtrar por nombre de estudiante O nombre de establecimiento
    if (this.searchEstudiante.trim()) {
      const term = this.searchEstudiante.trim().toLowerCase();
      resultado = resultado.filter((b: any) => {
        // Buscar en nombre del estudiante
        const estudiante = b.estudiante || {};
        const nombreEstudiante = `${estudiante.nombre || ''} ${estudiante.apellido || ''}`.toLowerCase();
        
        // Buscar en nombre del establecimiento
        const estabNombre = this.establecimientos.get(b.identificador) || '';
        const nombreEstablecimiento = estabNombre.toLowerCase();
        
        // Retorna true si encuentra en estudiante O en establecimiento
        return nombreEstudiante.includes(term) || nombreEstablecimiento.includes(term);
      });
    }

    // Filtrar por fecha si está seleccionada
    if (this.fechaSeleccionada) {
      resultado = resultado.filter((b: any) => {
        const fr = b.fechaRegistro ? new Date(b.fechaRegistro) : null;
        if (!fr) return false;
        const y = fr.getFullYear();
        const m = String(fr.getMonth() + 1).padStart(2, '0');
        const d = String(fr.getDate()).padStart(2, '0');
        return `${y}-${m}-${d}` === this.fechaSeleccionada;
      });
    }

    this.bicicletasFiltradas = resultado;
  }

  buscarHoy() {
    const hoy = new Date();
    const yyyy = hoy.getFullYear();
    const mm = String(hoy.getMonth() + 1).padStart(2, '0');
    const dd = String(hoy.getDate()).padStart(2, '0');
    this.fechaSeleccionada = `${yyyy}-${mm}-${dd}`;
    this.aplicarFiltros();
  }

  limpiarFiltros() {
    this.searchEstudiante = '';
    this.fechaSeleccionada = null;
    this.aplicarFiltros();
  }

  obtenerNombreEstudiante(bicicleta: any): string {
    if (bicicleta.estudiante && typeof bicicleta.estudiante === 'object') {
      return `${bicicleta.estudiante.nombre || ''} ${bicicleta.estudiante.apellido || ''}`.trim();
    }
    return 'N/A';
  }

  obtenerEstacionamiento(bicicleta: any): string {
    return bicicleta.estacionamiento || 'N/A';
  }

  obtenerEstablecimiento(bicicleta: any): string {
    const estabId = bicicleta.identificador;
    if (!estabId) return 'N/A';
    
    // Buscar en el mapa de establecimientos
    const nombre = this.establecimientos.get(estabId);
    return nombre || estabId; // Si no encuentra nombre, devuelve el ID
  }
}
