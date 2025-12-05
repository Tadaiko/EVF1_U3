import { Routes } from '@angular/router';
import { EstudianteCrear } from './componentes/estudiante-crear/estudiante-crear';
import { EstudiantesListar } from './componentes/estudiantes-listar/estudiantes-listar';
import { BuscarPorRut } from './componentes/buscar-por-rut/buscar-por-rut';
import { BuscarBicicletasPorRut } from './componentes/buscar-bicicletas-por-rut/buscar-bicicletas-por-rut';
import { Inicio } from './componentes/inicio/inicio';
import { BicicletaListar } from './componentes/bicicleta-listar/bicicleta-listar';
import { BicicletaCrear } from './componentes/bicicleta-crear/bicicleta-crear';
import { BicicletaRegistrada } from './componentes/bicicleta-registrada/bicicleta-registrada';
import { QrGenerador } from './componentes/qr-generador/qr-generador';
import { EstablecimientoListarBicicletas } from './componentes/establecimiento-listar-bicicletas/establecimiento-listar-bicicletas';

export const routes: Routes = [
    {
        path: "",
        component: Inicio
    },
    {
        path: "estudiante-crear",
        component: EstudianteCrear
    },
    {
        path: "estudiante-listar",
        component: EstudiantesListar
    },
    {
        path: "buscar-por-rut",
        component: BuscarPorRut
    },
    {
        path: "buscar-bicicleta-por-rut",
        component: BuscarBicicletasPorRut
    },
    {
        path: "bicicleta-listar",
        component: BicicletaListar
    },
    {
        path: "bicicleta-crear",
        component: BicicletaCrear
    },
    {
        path: "bicicleta-crear/:identificador/:estacionamiento",
        component: BicicletaCrear
    }
    ,
    {
        path: "bicicleta-registrada",
        component: BicicletaRegistrada
    },
    {
        path: "qr-generador",
        component: QrGenerador
    }
    ,
    {
        path: "establecimiento-listar-bicicletas",
        component: EstablecimientoListarBicicletas
    }
];
