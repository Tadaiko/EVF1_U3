import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { Estudiante, EstudianteModel } from '../../servicios/estudiante';
import { Bicicleta, BicicletaModel } from '../../servicios/bicicleta';

//Para capturar por URL
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-bicicleta-crear',
  imports: [ReactiveFormsModule, CommonModule, RouterModule],
  templateUrl: './bicicleta-crear.html',
  styleUrl: './bicicleta-crear.css'
})
export class BicicletaCrear {

  // Inyección de servicios
  private estudianteService = inject(Estudiante);
  private bicicletaService = inject(Bicicleta);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  //Variables para capturar valores por URL
  paramIdentificador: string | null = null;
  paramEstacionamiento: string | null = null;

  // Si accedimos por QR y tenemos params, ocultamos opciones y forzamos registro
  soloRegistrarPorQR = false;

  // Variables de control
  mensaje = '';
  estudianteEncontrado: EstudianteModel | null = null;
  bicicletasDelEstudiante: BicicletaModel[] = [];
  pasoActual: 'buscar' | 'registrarEstudiante' | 'registrarBicicleta' | 'opciones' = 'buscar';
  bicicletaSeleccionada: BicicletaModel | null = null;

  // Formulario para buscar estudiante
  rutForm = new FormGroup({
    rut: new FormControl<string>('', Validators.required)
  });

  // Formulario para registrar estudiante
  estudianteForm = new FormGroup({
    nombre: new FormControl<string>('', Validators.required),
    apellido: new FormControl<string>('', Validators.required),
    rut: new FormControl<string>('', Validators.required),
    correo: new FormControl<string>('', [Validators.required, Validators.email])
  });

  // Formulario para registrar bicicleta
  bicicletaForm = new FormGroup({
    marca: new FormControl<string>('', Validators.required),
    modelo: new FormControl<string>(''),
    color: new FormControl<string>('', Validators.required),
    estacionamiento: new FormControl<string>(''),
    identificador: new FormControl<string>('')
  });

  // ======================
  //  FLUJO PRINCIPAL
  // ======================

  //NgOnInit el cual se activará al visitar el 
  //componente para capturar los valores por URL

  ngOnInit() {
    const params = this.route.snapshot.params;

    this.paramIdentificador = params['identificador'] ?? null;
    this.paramEstacionamiento = params['estacionamiento'] ?? null;

    console.log(this.paramEstacionamiento)
    console.log(this.paramIdentificador)
    // Si viene estacionamiento precargarlo
    // Si vienen ambos parámetros, saltamos directamente al paso de registro
    if (this.paramIdentificador) {
      this.bicicletaForm.patchValue({ identificador: this.paramIdentificador });
      // Bloqueamos campo identificador si viene por URL
      this.bicicletaForm.get('identificador')?.disable();
    }

    if (this.paramEstacionamiento) {
      this.bicicletaForm.patchValue({ estacionamiento: this.paramEstacionamiento });
      // Bloqueamos campo estacionamiento si viene por URL
      this.bicicletaForm.get('estacionamiento')?.disable();
    }

    // Si ambos parámetros vienen por URL entendemos que es flujo QR -> solo registrar
    if (this.paramIdentificador && this.paramEstacionamiento) {
      this.soloRegistrarPorQR = true;
    }
    
    // En ambos flujos estos campos son requeridos
    this.bicicletaForm.get('estacionamiento')?.setValidators(Validators.required);
    this.bicicletaForm.get('identificador')?.setValidators(Validators.required);
    this.bicicletaForm.get('estacionamiento')?.updateValueAndValidity();
    this.bicicletaForm.get('identificador')?.updateValueAndValidity();
  }

  buscarEstudiante() {
    const rut = this.rutForm.value.rut?.trim();
    if (!rut) return;

    this.estudianteService.buscarPorRut(rut).subscribe({
      next: (estudiante) => {
        this.estudianteEncontrado = estudiante;
        this.mensaje = `✅ Estudiante encontrado: ${estudiante.nombre} ${estudiante.apellido}`;
        this.obtenerBicicletasDeEstudiante(estudiante.rut);
      },
      error: () => {
        // En flujo QR, no permitir registro de nuevo estudiante
        if (this.soloRegistrarPorQR) {
          this.mensaje = '❌ Estudiante no encontrado. Por favor, verifica tu RUT.';
          this.estudianteEncontrado = null;
          return;
        }
        // En flujo normal, permitir registrar nuevo estudiante
        this.mensaje = '⚠️ Estudiante no encontrado. Debes registrarlo.';
        this.estudianteEncontrado = null;
        this.estudianteForm.patchValue({ rut });
        this.pasoActual = 'registrarEstudiante';
      }
    });
  }

  registrarEstudiante() {
    if (this.estudianteForm.invalid) {
      this.mensaje = '❌ Completa todos los campos para registrar estudiante.';
      return;
    }

    const nuevoEstudiante = this.estudianteForm.value as EstudianteModel;
    this.estudianteService.crearEstudiante(nuevoEstudiante).subscribe({
      next: (est) => {
        this.estudianteEncontrado = est;
        this.mensaje = '✅ Estudiante registrado correctamente.';
        this.pasoActual = 'registrarBicicleta';
      },
      error: () => (this.mensaje = '❌ Error al registrar estudiante.')
    });
  }

  obtenerBicicletasDeEstudiante(rut: string) {
    this.bicicletaService.getBicicletaPorEstudianteRut(rut).subscribe({
      next: (bicis) => {
        this.bicicletasDelEstudiante = bicis;
        if (bicis.length > 0) {
          // BONUS: si sólo tiene una bici, autoseleccionarla siempre
          if (bicis.length === 1) {
            this.mensaje = 'ℹ️ Se encontró 1 bicicleta del estudiante. Se autoseleccionó para registro.';
            this.seleccionarBicicleta(bicis[0]);
            this.pasoActual = 'registrarBicicleta';
            return;
          }

          // Si venimos por QR no mostramos las opciones; vamos directo al registro
          if (this.soloRegistrarPorQR) {
            this.mensaje = 'ℹ️ Se encontraron múltiples bicicletas del estudiante. Proceda con el registro.';
            this.pasoActual = 'registrarBicicleta';
          } else {
            this.mensaje = '⚠️ El estudiante ya tiene bicicletas registradas.';
            this.pasoActual = 'opciones';
          }
        } else {
          this.pasoActual = 'registrarBicicleta';
        }
      },
      error: () => {
        this.bicicletasDelEstudiante = [];
        this.pasoActual = 'registrarBicicleta';
      }
    });
  }

  // ======================
  //  SELECCIONAR BICICLETA EXISTENTE
  // ======================

  seleccionarBicicleta(bici: BicicletaModel) {
    this.bicicletaSeleccionada = bici;

    // Mostrar mensaje con contexto
    this.mensaje = `✅ Bicicleta seleccionada: ${bici.marca} - ${bici.color}. 
    Puedes registrar otra o cambiar el estacionamiento.`;

    // Ofrecer directamente la opción de modificar estacionamiento
    this.pasoActual = 'registrarBicicleta';

    // Precargamos los datos de la bici. Si el identificador parece ser un ID de BD,
    // intentamos resolverlo a un nombre legible (por ejemplo 'lincoyan') mediante la API
    const identFromBici = this.paramIdentificador ?? bici.identificador ?? this.bicicletaForm.value.identificador;
    const estacionamientoFromBici = this.paramEstacionamiento ?? bici.estacionamiento ?? this.bicicletaForm.value.estacionamiento;

    // Si identificador tiene forma de ObjectId (24 hex), buscar el establecimiento y usar su nombre
    const objectIdRegex = /^[0-9a-fA-F]{24}$/;
    if (identFromBici && objectIdRegex.test(identFromBici)) {
      // Obtener lista de establecimientos y resolver el nombre
      this.bicicletaService.obtenerEstablecimientoPorIdentificador('').subscribe({
        next: (data: any) => {
          if (Array.isArray(data)) {
            const est = data.find((e: any) => e._id === identFromBici);
            const nombre = est ? (est.nombre ?? est.identificador ?? identFromBici) : identFromBici;
            this.bicicletaForm.patchValue({
              marca: bici.marca,
              modelo: bici.modelo,
              color: bici.color,
              identificador: nombre,
              estacionamiento: estacionamientoFromBici
            });
          } else {
            // Fallback: usar el valor bruto si no viene arreglo
            this.bicicletaForm.patchValue({
              marca: bici.marca,
              modelo: bici.modelo,
              color: bici.color,
              identificador: identFromBici,
              estacionamiento: estacionamientoFromBici
            });
          }
        },
        error: () => {
          // En caso de error, usar el identificador tal cual
          this.bicicletaForm.patchValue({
            marca: bici.marca,
            modelo: bici.modelo,
            color: bici.color,
            identificador: identFromBici,
            estacionamiento: estacionamientoFromBici
          });
        }
      });
    } else {
      // No parece un ID, usar directamente el valor (puede ser ya 'lincoyan')
      this.bicicletaForm.patchValue({
        marca: bici.marca,
        modelo: bici.modelo,
        color: bici.color,
        identificador: identFromBici,
        estacionamiento: estacionamientoFromBici
      });
    }
  }
  
  // ======================
  //  OPCIONES AL ENCONTRAR BICICLETAS
  // ======================

  registrarNuevaBicicleta() {
    this.bicicletaSeleccionada = null;
    this.bicicletaForm.reset();
    this.bicicletaForm.patchValue({
      identificador: this.paramIdentificador ?? '',
      estacionamiento: this.paramEstacionamiento ?? ''
    });
    this.pasoActual = 'registrarBicicleta';
  }

  cambiarEstacionamiento(bici: BicicletaModel) {
    this.bicicletaSeleccionada = bici;
    this.bicicletaForm.patchValue({
      marca: bici.marca,
      modelo: bici.modelo,
      color: bici.color,
      estacionamiento: ''
    });
    this.mensaje = `🔄 Cambia el estacionamiento para la bicicleta ${bici.marca} (${bici.color})`;
    this.pasoActual = 'registrarBicicleta';
  }

  // ======================
  //  REGISTRO DE BICICLETA
  // ======================

  registrarBicicleta() {
    if (!this.estudianteEncontrado) {
      this.mensaje = '⚠️ Primero debe existir un estudiante válido.';
      return;
    }
    if (this.bicicletaForm.invalid) {
      this.mensaje = '❌ Completa todos los campos requeridos.';
      return;
    }

    const formValues = this.bicicletaForm.getRawValue();
    
    // Construir objeto de bicicleta
    const bicicleta: any = {
      rut: this.estudianteEncontrado.rut,
      marca: formValues.marca,
      modelo: formValues.modelo,
      color: formValues.color,
      estacionamiento: this.paramEstacionamiento ?? formValues.estacionamiento,
      identificador: this.paramIdentificador ?? formValues.identificador
    };

    this.bicicletaService.registrarBicicleta(bicicleta).subscribe({
      next: (data) => {
        console.log(data)
        this.mensaje = '✅ Bicicleta registrada correctamente.';
        // Navegar a página de confirmación pasando estado
        const biciParaMostrar = data && data.bicicleta ? data.bicicleta : bicicleta;
        // Preservar el identificador original (string, no ID de BD)
        biciParaMostrar.identificadorOriginal = this.paramIdentificador ?? bicicleta.identificador;
        try {
          this.router.navigate(['/bicicleta-registrada'], { state: { bicicleta: biciParaMostrar } });
        } catch (e) {
          this.reiniciarFlujo();
        }
      },
      error: (err) => {
        this.mensaje = '❌ Error al registrar bicicleta. '+(err?.error?.message ?? '');
        console.log(err?.error?.message ?? err);
      }
    });
  }

  reiniciarFlujo() {
    this.bicicletaForm.reset();
    this.rutForm.reset();
    this.estudianteEncontrado = null;
    this.bicicletasDelEstudiante = [];
    this.pasoActual = 'buscar';
  }

}
