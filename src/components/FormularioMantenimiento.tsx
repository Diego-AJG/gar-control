import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { notify } from '../lib/toast';

interface MaquinaSimple {
  id: string;
  nombre: string;
  tipo: string;
}

interface Mantenimiento {
  id: string;
  maquina_id: string;
  tipo: string;
  descripcion: string;
  costo: number;
  fecha: string;
  tecnico: string;
}

export function FormularioMantenimiento({
  mantenimiento,
  onClose
}: {
  mantenimiento: Mantenimiento | null;
  onClose: (accion?: 'crear' | 'editar') => void;
}) {
  const [maquinas, setMaquinas] = useState<MaquinaSimple[]>([]);
  const [maquinaId, setMaquinaId] = useState(mantenimiento?.maquina_id || '');
  const [tipo, setTipo] = useState<'preventivo' | 'correctivo'>(
    (mantenimiento?.tipo as any) || 'preventivo'
  );
  const [descripcion, setDescripcion] = useState(mantenimiento?.descripcion || '');
  const [costo, setCosto] = useState(mantenimiento?.costo?.toString() || '0');
  const [tecnico, setTecnico] = useState(mantenimiento?.tecnico || '');
  const [fecha, setFecha] = useState(
    mantenimiento?.fecha ? new Date(mantenimiento.fecha).toISOString().split('T')[0] : new Date().toISOString().split('T')[0]
  );
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    cargarMaquinas();
  }, []);

  const cargarMaquinas = async () => {
    const { data } = await supabase
      .from('maquinas')
      .select('id, nombre, tipo')
      .order('nombre');
    setMaquinas(data || []);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setGuardando(true);

    try {
      const data = {
        maquina_id: maquinaId,
        tipo,
        descripcion,
        costo: parseFloat(costo) || 0,
        tecnico,
        fecha: new Date(fecha).toISOString()
      };

      let error;

      if (mantenimiento) {
        const result = await supabase
          .from('mantenimientos')
          .update(data)
          .eq('id', mantenimiento.id);
        error = result.error;
      } else {
        const result = await supabase
          .from('mantenimientos')
          .insert([data]);
        error = result.error;
      }

      if (error) {
        notify.error('Error: ' + error.message);
      } else {
        onClose(mantenimiento ? 'editar' : 'crear');
      }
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
        maxWidth: '550px',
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
            {mantenimiento ? '✏️ Editar Mantenimiento' : '🔧 Nuevo Mantenimiento'}
          </h2>
          <button
            onClick={() => onClose()}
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
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, color: '#374151', fontSize: '0.9rem' }}>
              🚜 Máquina *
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
              <option value="">Selecciona una máquina</option>
              {maquinas.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.nombre} ({m.tipo})
                </option>
              ))}
            </select>
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, color: '#374151', fontSize: '0.9rem' }}>
              🏷️ Tipo de mantenimiento *
            </label>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                type="button"
                onClick={() => setTipo('preventivo')}
                className="btn"
                style={{
                  flex: 1,
                  background: tipo === 'preventivo' ? '#3b82f6' : '#f3f4f6',
                  color: tipo === 'preventivo' ? 'white' : '#374151',
                  padding: '0.75rem',
                  fontSize: '0.9rem'
                }}
              >
                🔵 Preventivo
              </button>
              <button
                type="button"
                onClick={() => setTipo('correctivo')}
                className="btn"
                style={{
                  flex: 1,
                  background: tipo === 'correctivo' ? '#f59e0b' : '#f3f4f6',
                  color: tipo === 'correctivo' ? 'white' : '#374151',
                  padding: '0.75rem',
                  fontSize: '0.9rem'
                }}
              >
                🟠 Correctivo
              </button>
            </div>
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, color: '#374151', fontSize: '0.9rem' }}>
              📝 Descripción *
            </label>
            <textarea
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              required
              rows={3}
              placeholder="Describe el mantenimiento realizado, refacciones cambiadas, etc."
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

          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '1rem',
            marginBottom: '1rem'
          }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, color: '#374151', fontSize: '0.9rem' }}>
                💰 Costo (MXN) *
              </label>
              <input
                type="number"
                step="0.01"
                value={costo}
                onChange={(e) => setCosto(e.target.value)}
                required
                placeholder="0.00"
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

            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, color: '#374151', fontSize: '0.9rem' }}>
                📅 Fecha *
              </label>
              <input
                type="date"
                value={fecha}
                onChange={(e) => setFecha(e.target.value)}
                required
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
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, color: '#374151', fontSize: '0.9rem' }}>
              👷 Técnico responsable
            </label>
            <input
              type="text"
              value={tecnico}
              onChange={(e) => setTecnico(e.target.value)}
              placeholder="Nombre del técnico"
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

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button
              type="button"
              onClick={() => onClose()}
              disabled={guardando}
              className="btn btn-secondary"
              style={{ flex: 1 }}
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={guardando}
              className="btn btn-primary"
              style={{ flex: 1, background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' }}
            >
              {guardando ? 'Guardando...' : (mantenimiento ? '💾 Actualizar' : '✅ Registrar')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}