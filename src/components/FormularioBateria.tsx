import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { notify } from '../lib/toast';

export function FormularioBateria({ onClose }: { onClose: () => void }) {
  const [serie, setSerie] = useState('');
  const [guardando, setGuardando] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setGuardando(true);
    const { error } = await supabase.from('baterias').insert([{ serie, status: 'disponible' }]);
    
    if (error) {
      notify.error('Error: ' + error.message);
    } else {
      notify.success('Batería registrada');
      onClose();
    }
    setGuardando(false);
  };

  return (
    <div className="anim-fade-in" style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
      <div className="anim-scale-in card" style={{ maxWidth: '400px', width: '100%', border: 'none' }}>
        <h2 style={{ marginTop: 0 }}>🔋 Nueva Batería</h2>
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Número de Serie *</label>
            <input
              type="text"
              value={serie}
              onChange={(e) => setSerie(e.target.value)}
              required
              placeholder="Ej: BAT-12345"
              style={{ width: '100%', padding: '0.85rem', border: '2px solid #e5e7eb', borderRadius: '10px', fontSize: '1rem' }}
            />
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button type="button" onClick={onClose} className="btn btn-secondary" style={{ flex: 1 }}>Cancelar</button>
            <button type="submit" disabled={guardando} className="btn btn-primary" style={{ flex: 1, background: '#8b5cf6' }}>{guardando ? '...' : 'Guardar'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}