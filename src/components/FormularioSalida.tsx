import { useState, useRef, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { notify } from '../lib/toast';
import SignaturePad from 'signature_pad';

interface MaquinaSimple {
  id: string;
  nombre: string;
  tipo: string;
  status: string;
}

interface ClienteSimple {
  id: string;
  nombre: string;
  contacto: string;
}

export function FormularioSalida({ onClose }: { onClose: () => void }) {
  const [maquinas, setMaquinas] = useState<MaquinaSimple[]>([]);
  const [clientes, setClientes] = useState<ClienteSimple[]>([]);
  const [maquinaId, setMaquinaId] = useState('');
  const [clienteId, setClienteId] = useState('');
  const [nuevoClienteNombre, setNuevoClienteNombre] = useState('');
  const [nuevoClienteContacto, setNuevoClienteContacto] = useState('');
  const [usarNuevoCliente, setUsarNuevoCliente] = useState(false);
  const [horometro, setHorometro] = useState('');
  const [condicion, setCondicion] = useState('');
  const [fotos, setFotos] = useState<File[]>([]);
  const [guardando, setGuardando] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const signaturePadRef = useRef<SignaturePad | null>(null);
  const [firmaVacia, setFirmaVacia] = useState(true);

  useEffect(() => {
    cargarDatos();
    if (canvasRef.current) {
      signaturePadRef.current = new SignaturePad(canvasRef.current, {
        backgroundColor: 'rgba(255, 255, 255, 0)',
        penColor: '#1f2937'
      });
      signaturePadRef.current.addEventListener('beginStroke', () => setFirmaVacia(false));
    }
  }, []);

  const cargarDatos = async () => {
    const { data: maqs } = await supabase
      .from('maquinas')
      .select('id, nombre, tipo, status')
      .eq('status', 'disponible');
    setMaquinas(maqs || []);

    const { data: clis } = await supabase
      .from('clientes')
      .select('id, nombre, contacto')
      .order('nombre');
    setClientes(clis || []);
  };

  const handleFotosChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) setFotos(Array.from(files));
  };

  const limpiarFirma = () => {
    signaturePadRef.current?.clear();
    setFirmaVacia(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (firmaVacia) {
      notify.error('Por favor firma el documento');
      return;
    }

    setGuardando(true);

    try {
      // Crear cliente nuevo si aplica
      let clienteFinalId = clienteId;
      if (usarNuevoCliente) {
        const { data: nuevoCliente, error: errorCliente } = await supabase
          .from('clientes')
          .insert([{ nombre: nuevoClienteNombre, contacto: nuevoClienteContacto }])
          .select()
          .single();

        if (errorCliente) throw errorCliente;
        clienteFinalId = nuevoCliente.id;
      }

      // Subir fotos
      const fotosUrls: string[] = [];
      for (const foto of fotos) {
        const fileExt = foto.name.split('.').pop();
        const fileName = `salida_${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExt}`;

        const { error: uploadError } = await supabase.storage
          .from('maquinas')
          .upload(fileName, foto);

        if (uploadError) throw uploadError;

        const { data: urlData } = supabase.storage.from('maquinas').getPublicUrl(fileName);
        fotosUrls.push(urlData.publicUrl);
      }

      // Obtener firma como imagen
      const firmaDataUrl = signaturePadRef.current?.toDataURL('image/png');

      // Crear renta
      const { error } = await supabase.from('rentas').insert([{
        maquina_id: maquinaId,
        cliente_id: clienteFinalId,
        fecha_salida: new Date().toISOString(),
        horometro_salida: parseFloat(horometro) || 0,
        condicion_salida: condicion,
        fotos_salida: fotosUrls,
        firma_salida: firmaDataUrl,
        status: 'activa'
      }]);

      if (error) throw error;

      // Actualizar status de máquina
      await supabase.from('maquinas').update({ status: 'rentada' }).eq('id', maquinaId);

      notify.success('Salida registrada correctamente');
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
             Registrar Salida
          </h2>
          <button
            onClick={onClose}
            style={{
              background: '#f3f4f6',
              border: 'none',
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              cursor: 'pointer',
              fontSize: '1rem'
            }}
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Máquina */}
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, color: '#374151', fontSize: '0.9rem' }}>
               Máquina *
            </label>
            <select
              value={maquinaId}
              onChange={(e) => setMaquinaId(e.target.value)}
              required
              style={{
                width: '100%',
                padding: '0.85rem',
                border: '2px solid #e5e7eb',
                borderRadius: '10px',
                fontSize: '1rem',
                background: 'white',
                cursor: 'pointer',
                outline: 'none'
              }}
            >
              <option value="">Selecciona una máquina disponible</option>
              {maquinas.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.nombre} ({m.tipo})
                </option>
              ))}
            </select>
          </div>

          {/* Cliente */}
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, color: '#374151', fontSize: '0.9rem' }}>
               Cliente *
            </label>
            <div style={{
              display: 'flex',
              gap: '0.5rem',
              marginBottom: '0.75rem'
            }}>
              <button
                type="button"
                onClick={() => setUsarNuevoCliente(false)}
                className="btn"
                style={{
                  flex: 1,
                  background: !usarNuevoCliente ? '#3b82f6' : '#f3f4f6',
                  color: !usarNuevoCliente ? 'white' : '#374151',
                  padding: '0.5rem',
                  fontSize: '0.85rem'
                }}
              >
                Existente
              </button>
              <button
                type="button"
                onClick={() => setUsarNuevoCliente(true)}
                className="btn"
                style={{
                  flex: 1,
                  background: usarNuevoCliente ? '#3b82f6' : '#f3f4f6',
                  color: usarNuevoCliente ? 'white' : '#374151',
                  padding: '0.5rem',
                  fontSize: '0.85rem'
                }}
              >
                Nuevo
              </button>
            </div>

            {usarNuevoCliente ? (
              <>
                <input
                  type="text"
                  value={nuevoClienteNombre}
                  onChange={(e) => setNuevoClienteNombre(e.target.value)}
                  placeholder="Nombre del cliente"
                  required
                  style={{
                    width: '100%',
                    padding: '0.85rem',
                    border: '2px solid #e5e7eb',
                    borderRadius: '10px',
                    fontSize: '1rem',
                    marginBottom: '0.5rem',
                    outline: 'none'
                  }}
                />
                <input
                  type="text"
                  value={nuevoClienteContacto}
                  onChange={(e) => setNuevoClienteContacto(e.target.value)}
                  placeholder="Teléfono / contacto"
                  style={{
                    width: '100%',
                    padding: '0.85rem',
                    border: '2px solid #e5e7eb',
                    borderRadius: '10px',
                    fontSize: '1rem',
                    outline: 'none'
                  }}
                />
              </>
            ) : (
              <select
                value={clienteId}
                onChange={(e) => setClienteId(e.target.value)}
                required={!usarNuevoCliente}
                style={{
                  width: '100%',
                  padding: '0.85rem',
                  border: '2px solid #e5e7eb',
                  borderRadius: '10px',
                  fontSize: '1rem',
                  background: 'white',
                  cursor: 'pointer',
                  outline: 'none'
                }}
              >
                <option value="">Selecciona un cliente</option>
                {clientes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nombre} {c.contacto ? `(${c.contacto})` : ''}
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Horómetro */}
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, color: '#374151', fontSize: '0.9rem' }}>
               Horómetro de salida *
            </label>
            <input
              type="number"
              step="0.1"
              value={horometro}
              onChange={(e) => setHorometro(e.target.value)}
              required
              placeholder="Ej: 1250.5"
              style={{
                width: '100%',
                padding: '0.85rem',
                border: '2px solid #e5e7eb',
                borderRadius: '10px',
                fontSize: '1rem',
                outline: 'none'
              }}
            />
          </div>

          {/* Condición */}
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, color: '#374151', fontSize: '0.9rem' }}>
               Condición de salida *
            </label>
            <textarea
              value={condicion}
              onChange={(e) => setCondicion(e.target.value)}
              required
              rows={3}
              placeholder="Describe el estado de la máquina: golpes, rayones, nivel de combustible, accesorios, etc."
              style={{
                width: '100%',
                padding: '0.85rem',
                border: '2px solid #e5e7eb',
                borderRadius: '10px',
                fontSize: '1rem',
                outline: 'none',
                resize: 'vertical',
                fontFamily: 'inherit'
              }}
            />
          </div>

          {/* Fotos */}
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, color: '#374151', fontSize: '0.9rem' }}>
               Fotos de salida ({fotos.length} seleccionadas)
            </label>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleFotosChange}
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '2px dashed #e5e7eb',
                borderRadius: '10px',
                fontSize: '0.9rem',
                background: '#f9fafb',
                cursor: 'pointer'
              }}
            />
          </div>

          {/* Firma */}
          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, color: '#374151', fontSize: '0.9rem' }}>
               Firma del cliente *
            </label>
            <div style={{
              border: '2px solid #e5e7eb',
              borderRadius: '10px',
              overflow: 'hidden',
              background: '#fafafa'
            }}>
              <canvas
                ref={canvasRef}
                width={560}
                height={200}
                style={{
                  width: '100%',
                  height: '200px',
                  display: 'block',
                  touchAction: 'none',
                  cursor: 'crosshair'
                }}
              />
            </div>
            <button
              type="button"
              onClick={limpiarFirma}
              className="btn btn-secondary"
              style={{ marginTop: '0.5rem', padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}
            >
               Limpiar firma
            </button>
          </div>

          {/* Botones */}
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button type="button" onClick={onClose} disabled={guardando} className="btn btn-secondary" style={{ flex: 1 }}>
              Cancelar
            </button>
            <button type="submit" disabled={guardando} className="btn btn-primary" style={{ flex: 1, background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)' }}>
              {guardando ? 'Registrando...' : ' Registrar Salida'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}