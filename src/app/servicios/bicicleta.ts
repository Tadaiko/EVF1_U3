import { Injectable, inject  } from '@angular/core';
//Nuevo agregado
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface BicicletaModel {
  _id?: string;
  marca: string;
  modelo: string;
  color: string;
  estacionamiento: string;
  fechaRegistro: Date;
  identificador: string;
}

@Injectable({
  providedIn: 'root'
})
export class Bicicleta {
  
  // Usar la API pública indicada en Postman
  private apiUrl = 'https://backend-registroformulario.onrender.com/api-backend-prueba/bicicleta';
  private apiEstablecimiento = 'https://backend-registroformulario.onrender.com/api-backend-prueba/establecimiento';
  private http = inject(HttpClient);

  getBicicletaPorEstudianteRut(rut:string): Observable<BicicletaModel[]> {
    return this.http.get<BicicletaModel[]>(`${this.apiUrl}/estudiante/${rut}`);
  }

  /** 🔹 Registrar una nueva bicicleta (por RUT de estudiante) */
  registrarBicicleta(data: {
    rut: string;
    marca: string;
    modelo?: string;
    color: string;
    estacionamiento: string;
    identificador?: string;
  }): Observable<any> {
    return this.http.post(`${this.apiUrl}/registrar`, data);
  }

  /** Listar todas las bicicletas */

  listarBicicletas(): Observable<BicicletaModel[]> {
    return this.http.get<BicicletaModel[]>(`${this.apiUrl}/listar`);
  }

  /**  Eliminar bicicleta por ID */

  eliminarBicicleta(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }

  /** Obtener establecimiento por identificador */
  obtenerEstablecimientoPorIdentificador(identificador: string): Observable<any> {
    return this.http.get<any[]>(`${this.apiEstablecimiento}/listar`);
  }

  /** Listar bicicletas por establecimiento y fecha (fecha en formato YYYY-MM-DD) */
  listarPorEstablecimientoYFecha(identificador: string, fecha: string): Observable<BicicletaModel[]> {
    // Intentamos una ruta RESTful; si su backend usa query params, puede adaptarse aquí
    // Nota: la API espera el _id del establecimiento para este endpoint (ver documentación).
    return this.http.get<BicicletaModel[]>(`${this.apiUrl}/establecimiento/${identificador}/fecha/${fecha}`);
  }

  /** Listar bicicletas registradas hoy en un establecimiento */
  listarPorEstablecimientoHoy(identificador: string): Observable<BicicletaModel[]> {
    const hoy = new Date();
    const yyyy = hoy.getFullYear();
    const mm = String(hoy.getMonth() + 1).padStart(2, '0');
    const dd = String(hoy.getDate()).padStart(2, '0');
    const fecha = `${yyyy}-${mm}-${dd}`;
    return this.listarPorEstablecimientoYFecha(identificador, fecha);
  }

  /** Obtener todos los establecimientos */
  listarEstablecimientos(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiEstablecimiento}/listar`);
  }

  /** Listar todas las bicicletas de un establecimiento (sin filtrar por fecha) */
  listarPorEstablecimiento(identificador: string): Observable<BicicletaModel[]> {
    return this.http.get<BicicletaModel[]>(`${this.apiUrl}/establecimiento/${identificador}`);
  }

}
