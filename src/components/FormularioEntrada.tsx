import { useState, useRef, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { notify } from '../lib/toast';
import SignaturePad from 'signature_pad';

interface Renta {
  id: string;
  maquina_id: string;
  horometro_salida: number;
  condicion_salida: string;
  fotos_salida: string[];
  maquinas?: { nombre: string; tipo: string };
  clientes?: { nombre: string };
}

export function FormularioEntrada({ renta, onClose }: { renta: Renta; onClose: () => void }) {
  const [horometro, setHorometro] = useState('');
  const [condicion, setCondicion] = useState('');
  const [fotos, setFotos] = useState<File[]>([]);
  const [guardando, setGuardando] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const signaturePadRef = useRef<SignaturePad | null>(null);
  const [firmaVacia, setFirmaVacia] = useState(true);

  useEffect(() => {
    if (canvasRef.current) {
      signaturePadRef.current = new SignaturePad(canvasRef.current, {
        backgroundColor: 'rgba(255, 255, 255, 0)',
        penColor: '#1f2937'
      });
      signaturePadRef.current.addEventListener('beginStroke', () => setFirmaVacia(false));
    }
  }, []);

  const handleFotosChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) setFotos(Array.from(files));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (firmaVacia) {
      notify.error('Por favor firma el documento de recibido');
      return;
    }

    setGuardando(true);

    try {
      const fotosUrls: string[] = [];
      for (const foto of fotos) {
        const fileExt = foto.name.split('.').pop();
        const fileName = `entrada_${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExt}`;

        const { error: uploadError } = await supabase.storage
          .from('maquinas')
          .upload(fileName, foto);

        if (uploadError) throw uploadError;

        const { data: urlData } = supabase.storage.from('maquinas').getPublicUrl(fileName);
        fotosUrls.push(urlData.publicUrl);
      }

      const firmaDataUrl = signaturePadRef.current?.toDataURL('image/png');

      const { error } = await supabase
        .from('rentas')
        .update({
          fecha_entrada: new Date().toISOString(),
          horometro_entrada: parseFloat(horometro) || 0,
          condicion_entrada: condicion,
          fotos_entrada: fotosUrls,
          firma_entrada: firmaDataUrl,
          status: 'finalizada'
        })
        .eq('id', renta.id);

      if (error) throw error;

      // Regresar máquina a disponible
      await supabase.from('maquinas').update({ status: 'disponible' }).eq('id', renta.maquina_id);

      notify.success('Entrada registrada correctamente');
      onClose();
    } catch (err: any) {
      notify.error('Error: ' + err.message);
    }

    setGuardando(false);
  };

  return (
    <div
      className="anim-fade-in"
      style={{
        position: 'fixed',
        top: 0, left: 0, right: 0, bottom: 0,
        background: 'rgba(0,0,0,0.5)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
        zIndex: 1000,
        overflowY: 'auto'
      }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="anim-scale-in" style={{
        background: 'white',
        borderRadius: '20px',
        padding: '2rem',
        maxWidth: '600px',
        width: '100%',
        maxHeight: '90vh',
        overflowY: 'auto',
        boxShadow: '0 25px 50px rgba(0,0,0,0.25)'
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '1.5rem',
          paddingBottom: '1rem',
          borderBottom: '1px solid #e5e7eb'
        }}>
          <h2 style={{ margin: 0, color: '#1f2937', fontSize: '1.4rem' }}>
             Registrar Entrada
          </h2>
          <button onClick={onClose} style={{ background: '#f3f4f6', border: 'none', width: '32px', height: '32px', borderRadius: '50%', cursor: 'pointer', fontSize: '1rem' }}>✕</button>
        </div>

        {/* Info de la renta */}
        <div style={{
          background: '#fef3c7',
          border: '1px solid #fcd34d',
          borderRadius: '10px',
          padding: '1rem',
          marginBottom: '1.5rem'
        }}>
          <p style={{ margin: '0 0 0.25rem 0', fontSize: '0.9rem' }}>
            <strong> Máquina:</strong> {renta.maquinas?.nombre} ({renta.maquinas?.tipo})
          </p>
          <p style={{ margin: '0 0 0.25rem 0', fontSize: '0.9rem' }}>
            <strong> Cliente:</strong> {renta.clientes?.nombre}
          </p>
          <p style={{ margin: 0, fontSize: '0.9rem' }}>
            <strong> Horómetro salida:</strong> {renta.horometro_salida}
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, color: '#374151', fontSize: '0.9rem' }}>
               Horómetro de entrada *
            </label>
            <input
              type="number"
              step="0.1"
              value={horometro}
              onChange={(e) => setHorometro(e.target.value)}
              required
              placeholder="Ej: 1350.5"
              style={{ width: '100%', padding: '0.85rem', border: '2px solid #e5e7eb', borderRadius: '10px', fontSize: '1rem', outline: 'none' }}
            />
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, color: '#374151', fontSize: '0.9rem' }}>
               Condición de entrada *
            </label>
            <textarea
              value={condicion}
              onChange={(e) => setCondicion(e.target.value)}
              required
              rows={4}
              placeholder="Describe el estado al regresar: nuevos daños, nivel de combustible, horas trabajadas, etc."
              style={{ width: '100%', padding: '0.85rem', border: '2px solid #e5e7eb', borderRadius: '10px', fontSize: '1rem', outline: 'none', resize: 'vertical', fontFamily: 'inherit' }}
            />
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, color: '#374151', fontSize: '0.9rem' }}>
               Fotos de entrada ({fotos.length} seleccionadas)
            </label>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleFotosChange}
              style={{ width: '100%', padding: '0.75rem', border: '2px dashed #e5e7eb', borderRadius: '10px', fontSize: '0.9rem', background: '#f9fafb', cursor: 'pointer' }}
            />
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, color: '#374151', fontSize: '0.9rem' }}>
               Firma de recibido *
            </label>
            <div style={{ border: '2px solid #e5e7eb', borderRadius: '10px', overflow: 'hidden', background: '#fafafa' }}>
              <canvas ref={canvasRef} width={560} height={200} style={{ width: '100%', height: '200px', display: 'block', touchAction: 'none', cursor: 'crosshair' }} />
            </div>
            <button type="button" onClick={() => { signaturePadRef.current?.clear(); setFirmaVacia(true); }} className="btn btn-secondary" style={{ marginTop: '0.5rem', padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}>
               Limpiar firma
            </button>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button type="button" onClick={onClose} disabled={guardando} className="btn btn-secondary" style={{ flex: 1 }}>Cancelar</button>
            <button type="submit" disabled={guardando} className="btn btn-success" style={{ flex: 1 }}>
              {guardando ? 'Registrando...' : '✅ Registrar Entrada'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}