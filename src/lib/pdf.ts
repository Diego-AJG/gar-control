import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

interface Renta {
  id: string;
  maquina_id: string;
  cliente_id: string;
  fecha_salida: string;
  horometro_salida: number;
  condicion_salida: string;
  fotos_salida: string[];
  firma_salida: string;
  fecha_entrada: string | null;
  horometro_entrada: number | null;
  condicion_entrada: string | null;
  fotos_entrada: string[];
  firma_entrada: string | null;
  status: string;
  maquinas?: { nombre: string; tipo: string };
  clientes?: { nombre: string; contacto: string };
}

export async function GenerarPDF(renta: Renta) {
  const doc = new jsPDF();

  // Header
  doc.setFillColor(245, 158, 11);
  doc.rect(0, 0, 210, 30, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.text('GAR - Control de Maquinaria', 14, 15);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'normal');
  doc.text('Reporte de Renta de Equipo', 14, 23);

  // Título
  doc.setTextColor(31, 41, 55);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('REPORTE DE RENTA', 14, 45);

  // Info general
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(107, 114, 128);
  doc.text(`Folio: ${renta.id.substring(0, 8).toUpperCase()}`, 14, 55);
  doc.text(`Status: ${renta.status.toUpperCase()}`, 14, 62);

  // Tabla de información
  autoTable(doc, {
    startY: 70,
    head: [['Campo', 'Información']],
    body: [
      ['Máquina', `${renta.maquinas?.nombre || 'N/A'} (${renta.maquinas?.tipo || 'N/A'})`],
      ['Cliente', `${renta.clientes?.nombre || 'N/A'} ${renta.clientes?.contacto ? ` - ${renta.clientes.contacto}` : ''}`],
      ['Fecha de Salida', new Date(renta.fecha_salida).toLocaleString('es-MX')],
      ['Horómetro Salida', renta.horometro_salida.toString()],
      ['Fecha de Entrada', renta.fecha_entrada ? new Date(renta.fecha_entrada).toLocaleString('es-MX') : 'Pendiente'],
      ['Horómetro Entrada', renta.horometro_entrada?.toString() || 'Pendiente'],
      ['Horas Trabajadas', renta.horometro_entrada ? (renta.horometro_entrada - renta.horometro_salida).toFixed(1) : 'Pendiente'],
    ],
    theme: 'striped',
    headStyles: { fillColor: [245, 158, 11], textColor: 255 },
    styles: { fontSize: 9 }
  });

  // Condición de salida
  const yPosSalida = (doc as any).lastAutoTable.finalY + 10;
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(31, 41, 55);
  doc.text('CONDICIÓN DE SALIDA', 14, yPosSalida);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(55, 65, 81);
  const splitCondSalida = doc.splitTextToSize(renta.condicion_salida || 'Sin descripción', 180);
  doc.text(splitCondSalida, 14, yPosSalida + 8);

  // Condición de entrada
  if (renta.condicion_entrada) {
    const yPosEntrada = yPosSalida + 8 + (splitCondSalida.length * 4) + 10;
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(31, 41, 55);
    doc.text('CONDICIÓN DE ENTRADA', 14, yPosEntrada);

    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(55, 65, 81);
    const splitCondEntrada = doc.splitTextToSize(renta.condicion_entrada, 180);
    doc.text(splitCondEntrada, 14, yPosEntrada + 8);
  }

  // Firmas
  const yPosFirmas = 240;
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(31, 41, 55);
  doc.text('Firma de Salida', 20, yPosFirmas);
  doc.text('Firma de Entrada', 120, yPosFirmas);

  doc.setDrawColor(200, 200, 200);
  doc.line(20, yPosFirmas + 15, 90, yPosFirmas + 15);
  doc.line(120, yPosFirmas + 15, 190, yPosFirmas + 15);

  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(107, 114, 128);
  doc.text('Entregó', 45, yPosFirmas + 20);
  doc.text('Recibió', 145, yPosFirmas + 20);

  // Footer
  doc.setFontSize(8);
  doc.setTextColor(156, 163, 175);
  doc.text(`Generado el ${new Date().toLocaleString('es-MX')} · GAR - Construcciones y Equipos`, 14, 285);

  // Guardar
  doc.save(`renta_${renta.id.substring(0, 8)}.pdf`);
}