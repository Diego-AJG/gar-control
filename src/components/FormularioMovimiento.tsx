import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { notify } from '../lib/toast';

export function FormularioMovimiento({ onClose }: { onClose: () => void }) {
  const [tipo, setTipo] = useState<'asignar' | 'retirar' | 'cargar'>('asignar');
  const [baterias, setBaterias] = useState<any[]>([]);
  const [maquinas, setMaquinas] = useState<any[]>([]);
  const [bateriaId, setBateriaId] = useState('');
  const [maquinaId, setMaquinaId] = useState('');
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    cargarDatos();
  }, [tipo]);

  const cargarDatos = async () => {
    // Cargar baterías según el tipo de movimiento
    let statusFilter = 'disponible';
    if (tipo === 'retirar') statusFilter = 'en_maquina';
    if (tipo === 'cargar') statusFilter = 'en_maquina'; // O disponible, según flujo

    const { data: bats } = await supabase.from('baterias').select('*').eq('status', statusFilter);
    setBaterias(bats || []);

    if (tipo === 'asignar') {
      const { data: maqs } = await supabase.from('maquinas').select('id, nombre').eq('status', 'disponible'); // O todas las que tengan motor
      setMaquinas(maqs || []);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setGuardando(true);

    try {
      let nuevoStatus = 'disponible';
      if (tipo === 'asignar') nuevoStatus = 'en_maquina';
      if (tipo === 'cargar') nuevoStatus = 'cargando';

      // 1. Actualizar status de la batería
      const { error: errBat } = await supabase.from('baterias').update({ status: nuevoStatus }).eq('id', bateriaId);
      if (errBat) throw errBat;

      // 2. Registrar el movimiento
      const { error: errMov } = await supabase.from('movimientos_bateria').insert([{
        bateria_id: bateriaId,
        maquina_id: tipo === 'asignar' ? maquinaId : null,
        tipo_movimiento: tipo
      }]);
      if (errMov) throw errMov;

      notify.success(`Movimiento de ${tipo} registrado`);
      onClose();
    } catch (err: any) {
      notify.error(err.message);
    }
    setGuardando(false);
  };

  return (
    <div className="anim-fade-in" style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
      <div className="anim-scale-in card" style={{ maxWidth: '500px', width: '100%', border: 'none' }}>
        <h2 style={{ marginTop: 0 }}>🔄 Registrar Movimiento</h2>
        
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem' }}>
          {(['asignar', 'retirar', 'cargar'] as const).map((t) => (
            <button key={t} type="button" onClick={() => { setTipo(t); setBateriaId(''); setMaquinaId(''); }}
              className="btn" style={{ flex: 1, background: tipo === t ? '#8b5cf6' : '#f3f4f6', color: tipo === t ? 'white' : 'black', padding: '0.5rem', fontSize: '0.85rem' }}>
              {t === 'asignar' ? '🔌 Asignar' : t === 'retirar' ? '🔋 Retirar' : '⚡ Cargar'}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Batería Disponible ({baterias.length})</label>
            <select value={bateriaId} onChange={(e) => setBateriaId(e.target.value)} required style={{ width: '100%', padding: '0.85rem', border: '2px solid #e5e7eb', borderRadius: '10px' }}>
              <option value="">Selecciona...</option>
              {baterias.map((b) => <option key={b.id} value={b.id}>{b.serie}</option>)}
            </select>
          </div>

          {tipo === 'asignar' && (
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Máquina Destino</label>
              <select value={maquinaId} onChange={(e) => setMaquinaId(e.target.value)} required style={{ width: '100%', padding: '0.85rem', border: '2px solid #e5e7eb', borderRadius: '10px' }}>
                <option value="">Selecciona máquina...</option>
                {maquinas.map((m) => <option key={m.id} value={m.id}>{m.nombre}</option>)}
              </select>
            </div>
          )}

          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button type="button" onClick={onClose} className="btn btn-secondary" style={{ flex: 1 }}>Cancelar</button>
            <button type="submit" disabled={guardando} className="btn btn-primary" style={{ flex: 1, background: '#8b5cf6' }}>{guardando ? '...' : 'Confirmar'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}