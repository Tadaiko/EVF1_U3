import { Component, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import * as QRCode from 'qrcode';

@Component({
  selector: 'app-qr-generador',
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './qr-generador.html',
  styleUrl: './qr-generador.css'
})
export class QrGenerador {
  // Datos para generar el QR
  identificador = 'lincoyan';
  estacionamiento = 'A1';
  baseUrl = 'http://localhost:52438'; // Ajustar si es necesario

  qrCodes: { id: string; identificador: string; estacionamiento: string; url: string; dataUrl: string }[] = [];

  generarQR() {
    if (!this.identificador || !this.estacionamiento) {
      alert('Por favor completa ambos campos');
      return;
    }

    // Generar URL con parámetros
    const url = `${this.baseUrl}/bicicleta-crear/${this.identificador}/${this.estacionamiento}`;

    // Generar QR como data URL
    QRCode.toDataURL(url, { width: 200, margin: 2, color: { dark: '#000000', light: '#FFFFFF' } })
      .then((dataUrl: string) => {
        const nuevoQR = {
          id: Date.now().toString(),
          identificador: this.identificador,
          estacionamiento: this.estacionamiento,
          url: url,
          dataUrl: dataUrl
        };

        this.qrCodes.push(nuevoQR);
        this.limpiarFormulario();
      })
      .catch((err: any) => {
        console.error('Error al generar QR:', err);
        alert('Error al generar el código QR');
      });
  }

  limpiarFormulario() {
    this.identificador = '';
    this.estacionamiento = '';
  }

  eliminarQR(id: string) {
    this.qrCodes = this.qrCodes.filter(qr => qr.id !== id);
  }

  imprimirQR() {
    window.print();
  }

  descargarQR(id: string) {
    const qr = this.qrCodes.find(q => q.id === id);
    if (qr) {
      const link = document.createElement('a');
      link.href = qr.dataUrl;
      link.download = `qr-${qr.identificador}-${qr.estacionamiento}.png`;
      link.click();
    }
  }
}
