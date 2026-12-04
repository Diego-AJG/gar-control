import { useState, useEffect, useMemo } from 'react';
import { supabase } from '../lib/supabase';
import { useNavigate } from 'react-router-dom';
import { notify } from '../lib/toast';
import { FormularioBateria } from '../components/FormularioBateria';
import { FormularioMovimiento } from '../components/FormularioMovimiento';

interface Bateria {
  id: string;
  serie: string;
  status: 'disponible' | 'en_maquina' | 'cargando' | 'baja';
  creado_en: string;
}

export function Baterias() {
  const [baterias, setBaterias] = useState<Bateria[]>([]);
  const [loading, setLoading] = useState(true);
  const [mostrarFormBateria, setMostrarFormBateria] = useState(false);
  const [mostrarFormMovimiento, setMostrarFormMovimiento] = useState(false);
  const [busqueda, setBusqueda] = useState('');
  const [filtroStatus, setFiltroStatus] = useState<string>('todos');
  const navigate = useNavigate();

  useEffect(() => {
    cargarBaterias();
  }, []);

  const cargarBaterias = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('baterias')
      .select('*')
      .order('creado_en', { ascending: false });

    if (error) {
      notify.error('Error al cargar baterías');
      console.error(error);
    } else {
      setBaterias(data || []);
    }
    setLoading(false);
  };

  const bateriasFiltradas = useMemo(() => {
    return baterias.filter((b) => {
      const coincideStatus = filtroStatus === 'todos' || b.status === filtroStatus;
      const texto = busqueda.toLowerCase();
      const coincideTexto = texto === '' || b.serie.toLowerCase().includes(texto);
      return coincideStatus && coincideTexto;
    });
  }, [baterias, filtroStatus, busqueda]);

  const handleEliminar = async (bateria: Bateria) => {
    if (bateria.status === 'en_maquina') {
      notify.error('No se puede eliminar una batería que está en una máquina. Primero retírala.');
      return;
    }
    if (!confirm(`¿Eliminar la batería ${bateria.serie}?`)) return;

    const { error } = await supabase.from('baterias').delete().eq('id', bateria.id);
    if (error) {
      notify.error('Error al eliminar');
    } else {
      notify.success('Batería eliminada');
      cargarBaterias();
    }
  };

  const stats = {
    total: baterias.length,
    disponibles: baterias.filter((b) => b.status === 'disponible').length,
    enMaquina: baterias.filter((b) => b.status === 'en_maquina').length,
    cargando: baterias.filter((b) => b.status === 'cargando').length,
  };

  const getStatusBadge = (status: string) => {
    const config: any = {
      disponible: { label: '🟢 Disponible', class: 'badge-disponible' },
      en_maquina: { label: '🔵 En Máquina', class: 'badge' , style: { background: '#3b82f6' } },
      cargando: { label: '🟡 Cargando', class: 'badge-rentada' },
      baja: { label: '⚫ Baja', class: 'badge', style: { background: '#6b7280' } },
    };
    const c = config[status] || config.disponible;
    return <span className={c.class} style={c.style}>{c.label}</span>;
  };

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(180deg, #f9fafb 0%, #f3f4f6 100%)' }}>
      {/* Header Morado */}
      <header style={{
        background: 'linear-gradient(135deg, #8b5cf6 0%, #6d28d9 100%)',
        padding: '1rem 1.5rem',
        boxShadow: '0 4px 12px rgba(139, 92, 246, 0.3)',
        position: 'sticky', top: 0, zIndex: 100
      }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <button onClick={() => navigate('/')} style={{ background: 'rgba(255,255,255,0.2)', color: 'white', border: '1px solid rgba(255,255,255,0.3)', padding: '0.5rem 1rem', borderRadius: '8px', cursor: 'pointer', fontWeight: 600 }}>
            ← Dashboard
          </button>
          <h1 style={{ margin: 0, color: 'white', fontSize: '1.3rem', fontWeight: 700 }}>🔋 Baterías</h1>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button onClick={() => setMostrarFormMovimiento(true)} style={{ background: 'white', color: '#6d28d9', border: 'none', padding: '0.6rem 1rem', borderRadius: '8px', cursor: 'pointer', fontWeight: 700, fontSize: '0.9rem' }}>
              🔄 Movimiento
            </button>
            <button onClick={() => setMostrarFormBateria(true)} style={{ background: 'white', color: '#6d28d9', border: 'none', padding: '0.6rem 1rem', borderRadius: '8px', cursor: 'pointer', fontWeight: 700, fontSize: '0.9rem' }}>
              + Nueva
            </button>
          </div>
        </div>
      </header>

      <main style={{ padding: '2rem 1.5rem', maxWidth: '1200px', margin: '0 auto' }}>
        {/* Stats */}
        <div className="anim-stagger" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
          <div className="card" style={{ borderLeft: '4px solid #8b5cf6', padding: '1rem' }}>
            <div style={{ color: '#6b7280', fontSize: '0.85rem' }}>Total</div>
            <div style={{ fontSize: '1.8rem', fontWeight: 700 }}>{stats.total}</div>
          </div>
          <div className="card" style={{ borderLeft: '4px solid #10b981', padding: '1rem' }}>
            <div style={{ color: '#6b7280', fontSize: '0.85rem' }}>Disponibles</div>
            <div style={{ fontSize: '1.8rem', fontWeight: 700, color: '#10b981' }}>{stats.disponibles}</div>
          </div>
          <div className="card" style={{ borderLeft: '4px solid #3b82f6', padding: '1rem' }}>
            <div style={{ color: '#6b7280', fontSize: '0.85rem' }}>En Máquina</div>
            <div style={{ fontSize: '1.8rem', fontWeight: 700, color: '#3b82f6' }}>{stats.enMaquina}</div>
          </div>
          <div className="card" style={{ borderLeft: '4px solid #f59e0b', padding: '1rem' }}>
            <div style={{ color: '#6b7280', fontSize: '0.85rem' }}>Cargando</div>
            <div style={{ fontSize: '1.8rem', fontWeight: 700, color: '#f59e0b' }}>{stats.cargando}</div>
          </div>
        </div>

        {/* Filtros */}
        <div className="card anim-slide-down" style={{ marginBottom: '1.5rem', border: 'none', padding: '1.5rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1rem' }}>
            <input
              type="text"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="🔎 Buscar por número de serie..."
              style={{ width: '100%', padding: '0.85rem', border: '2px solid #e5e7eb', borderRadius: '10px', fontSize: '1rem', outline: 'none' }}
            />
            <select
              value={filtroStatus}
              onChange={(e) => setFiltroStatus(e.target.value)}
              style={{ width: '100%', padding: '0.85rem', border: '2px solid #e5e7eb', borderRadius: '10px', fontSize: '1rem', background: 'white' }}
            >
              <option value="todos">Todos los estados</option>
              <option value="disponible">🟢 Disponibles</option>
              <option value="en_maquina">🔵 En Máquina</option>
              <option value="cargando">🟡 Cargando</option>
              <option value="baja">⚫ Dadas de baja</option>
            </select>
          </div>
        </div>

        {/* Lista */}
        {loading ? (
          <p style={{ textAlign: 'center' }}>Cargando...</p>
        ) : bateriasFiltradas.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
            <div style={{ fontSize: '3rem' }}>🔋</div>
            <h3>No hay baterías registradas</h3>
            <button onClick={() => setMostrarFormBateria(true)} className="btn btn-primary" style={{ background: '#8b5cf6' }}>+ Registrar primera batería</button>
          </div>
        ) : (
          <div className="anim-stagger" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem' }}>
            {bateriasFiltradas.map((b) => (
              <div key={b.id} className="card card-hover" style={{ border: 'none', position: 'relative' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '1rem' }}>
                  <div>
                    <h3 style={{ margin: 0, fontSize: '1.1rem', color: '#1f2937' }}>Serie: {b.serie}</h3>
                    <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.8rem', color: '#9ca3af' }}>ID: {b.id.substring(0, 8)}</p>
                  </div>
                  {getStatusBadge(b.status)}
                </div>
                <button
                  onClick={() => handleEliminar(b)}
                  style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', fontSize: '0.85rem', padding: 0 }}
                >
                  🗑️ Eliminar
                </button>
              </div>
            ))}
          </div>
        )}
      </main>

      {mostrarFormBateria && <FormularioBateria onClose={() => { setMostrarFormBateria(false); cargarBaterias(); }} />}
      {mostrarFormMovimiento && <FormularioMovimiento onClose={() => { setMostrarFormMovimiento(false); cargarBaterias(); }} />}
    </div>
  );
}