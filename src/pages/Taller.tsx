import { useState, useEffect, useMemo } from 'react';
import { supabase } from '../lib/supabase';
import { useNavigate } from 'react-router-dom';
import { notify } from '../lib/toast';
import { FormularioMantenimiento } from '../components/FormularioMantenimiento';

interface Mantenimiento {
  id: string;
  maquina_id: string;
  tipo: string;
  descripcion: string;
  costo: number;
  fecha: string;
  tecnico: string;
  maquinas?: { nombre: string; tipo: string; foto_url: string };
}

export function Taller() {
  const [mantenimientos, setMantenimientos] = useState<Mantenimiento[]>([]);
  const [loading, setLoading] = useState(true);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [mantenimientoEditando, setMantenimientoEditando] = useState<Mantenimiento | null>(null);
  const [busqueda, setBusqueda] = useState('');
  const [filtroTipo, setFiltroTipo] = useState<string>('todos');
  const navigate = useNavigate();

  useEffect(() => {
    cargarMantenimientos();
  }, []);

  const cargarMantenimientos = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('mantenimientos')
      .select(`
        *,
        maquinas (nombre, tipo, foto_url)
      `)
      .order('fecha', { ascending: false });

    if (error) {
      notify.error('Error al cargar mantenimientos');
      console.error(error);
    } else {
      setMantenimientos(data || []);
    }
    setLoading(false);
  };

  const mantenimientosFiltrados = useMemo(() => {
    return mantenimientos.filter((m) => {
      const coincideTipo = filtroTipo === 'todos' || m.tipo === filtroTipo;
      const texto = busqueda.toLowerCase();
      const coincideTexto =
        texto === '' ||
        m.maquinas?.nombre.toLowerCase().includes(texto) ||
        m.descripcion.toLowerCase().includes(texto) ||
        m.tecnico.toLowerCase().includes(texto);
      return coincideTipo && coincideTexto;
    });
  }, [mantenimientos, filtroTipo, busqueda]);

  const handleEliminar = async (mantenimiento: Mantenimiento) => {
    if (!confirm(`¿Eliminar este mantenimiento de "${mantenimiento.maquinas?.nombre}"?`)) return;

    const { error } = await supabase
      .from('mantenimientos')
      .delete()
      .eq('id', mantenimiento.id);

    if (error) {
      notify.error('Error al eliminar: ' + error.message);
    } else {
      notify.success('Mantenimiento eliminado correctamente');
      cargarMantenimientos();
    }
  };

  const handleEditar = (mantenimiento: Mantenimiento) => {
    setMantenimientoEditando(mantenimiento);
    setMostrarFormulario(true);
  };

  const handleCerrarFormulario = (accion?: 'crear' | 'editar') => {
    setMostrarFormulario(false);
    setMantenimientoEditando(null);
    if (accion === 'crear') notify.success('Mantenimiento registrado correctamente');
    if (accion === 'editar') notify.success('Mantenimiento actualizado correctamente');
    cargarMantenimientos();
  };

  const limpiarFiltros = () => {
    setBusqueda('');
    setFiltroTipo('todos');
    notify.info('Filtros limpiados');
  };

  const hayFiltrosActivos = busqueda !== '' || filtroTipo !== 'todos';

  const stats = {
    total: mantenimientos.length,
    preventivos: mantenimientos.filter((m) => m.tipo === 'preventivo').length,
    correctivos: mantenimientos.filter((m) => m.tipo === 'correctivo').length,
    costoTotal: mantenimientos.reduce((sum, m) => sum + (Number(m.costo) || 0), 0),
  };

  const formatMoney = (amount: number) => {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'MXN'
    }).format(amount);
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(180deg, #f9fafb 0%, #f3f4f6 100%)'
    }}>
      {/* Header */}
      <header style={{
        background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
        padding: '1rem 1.5rem',
        boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)',
        position: 'sticky',
        top: 0,
        zIndex: 100
      }}>
        <div style={{
          maxWidth: '1200px',
          margin: '0 auto',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <button
            onClick={() => navigate('/')}
            style={{
              background: 'rgba(255,255,255,0.2)',
              color: 'white',
              border: '1px solid rgba(255,255,255,0.3)',
              padding: '0.5rem 1rem',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: '0.9rem',
              transition: 'all 0.2s ease'
            }}
            onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.3)'}
            onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.2)'}
          >
            ← Dashboard
          </button>

          <h1 style={{ margin: 0, color: 'white', fontSize: '1.3rem', fontWeight: 700 }}>
            🔧 Taller
          </h1>

          <button
            onClick={() => setMostrarFormulario(true)}
            style={{
              background: 'white',
              color: '#059669',
              border: 'none',
              padding: '0.6rem 1.2rem',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: 700,
              fontSize: '0.9rem',
              boxShadow: '0 2px 6px rgba(0,0,0,0.1)',
              transition: 'all 0.2s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 2px 6px rgba(0,0,0,0.1)';
            }}
          >
            + Nuevo Mantenimiento
          </button>
        </div>
      </header>

      {/* Contenido */}
      <main style={{ padding: '2rem 1.5rem', maxWidth: '1200px', margin: '0 auto' }}>
        {/* Stats */}
        <div className="anim-stagger" style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '1rem',
          marginBottom: '1.5rem'
        }}>
          <div className="card" style={{ borderLeft: '4px solid #10b981', padding: '1rem' }}>
            <div style={{ color: '#6b7280', fontSize: '0.85rem' }}>Total</div>
            <div style={{ fontSize: '1.8rem', fontWeight: 700, color: '#1f2937' }}>{stats.total}</div>
          </div>
          <div className="card" style={{ borderLeft: '4px solid #3b82f6', padding: '1rem' }}>
            <div style={{ color: '#6b7280', fontSize: '0.85rem' }}>Preventivos</div>
            <div style={{ fontSize: '1.8rem', fontWeight: 700, color: '#3b82f6' }}>{stats.preventivos}</div>
          </div>
          <div className="card" style={{ borderLeft: '4px solid #f59e0b', padding: '1rem' }}>
            <div style={{ color: '#6b7280', fontSize: '0.85rem' }}>Correctivos</div>
            <div style={{ fontSize: '1.8rem', fontWeight: 700, color: '#f59e0b' }}>{stats.correctivos}</div>
          </div>
          <div className="card" style={{ borderLeft: '4px solid #8b5cf6', padding: '1rem' }}>
            <div style={{ color: '#6b7280', fontSize: '0.85rem' }}>Costo Total</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#8b5cf6' }}>{formatMoney(stats.costoTotal)}</div>
          </div>
        </div>

        {/* Filtros */}
        <div className="card anim-slide-down" style={{ marginBottom: '1.5rem', border: 'none', padding: '1.5rem' }}>
          <div style={{
            display: 'grid',
            gridTemplateColumns: '2fr 1fr',
            gap: '1rem'
          }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, color: '#374151', fontSize: '0.9rem' }}>
                🔎 Buscar
              </label>
              <input
                type="text"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Buscar por máquina, descripción o técnico..."
                style={{
                  width: '100%',
                  padding: '0.85rem',
                  border: '2px solid #e5e7eb',
                  borderRadius: '10px',
                  fontSize: '1rem',
                  outline: 'none',
                  transition: 'all 0.2s ease'
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = '#10b981';
                  e.target.style.boxShadow = '0 0 0 3px rgba(16, 185, 129, 0.1)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = '#e5e7eb';
                  e.target.style.boxShadow = 'none';
                }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, color: '#374151', fontSize: '0.9rem' }}>
                🏷️ Tipo
              </label>
              <select
                value={filtroTipo}
                onChange={(e) => setFiltroTipo(e.target.value)}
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
                <option value="todos">Todos los tipos</option>
                <option value="preventivo">🔵 Preventivo</option>
                <option value="correctivo">🟠 Correctivo</option>
              </select>
            </div>
          </div>

          <div style={{
            marginTop: '1rem',
            paddingTop: '1rem',
            borderTop: '1px solid #e5e7eb',
            color: '#6b7280',
            fontSize: '0.9rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <span>
              Mostrando <strong style={{ color: '#10b981' }}>{mantenimientosFiltrados.length}</strong> de{' '}
              <strong>{mantenimientos.length}</strong> mantenimientos
            </span>
            {hayFiltrosActivos && (
              <button
                onClick={limpiarFiltros}
                className="btn btn-secondary"
                style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}
              >
                🧹 Limpiar
              </button>
            )}
          </div>
        </div>

        {/* Lista */}
        {loading ? (
          <p style={{ textAlign: 'center', color: '#6b7280', padding: '2rem' }}>Cargando mantenimientos...</p>
        ) : mantenimientosFiltrados.length === 0 ? (
          <div className="anim-fade-in card" style={{
            textAlign: 'center',
            padding: '3rem',
            border: '2px dashed #e5e7eb',
            background: '#fafafa'
          }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>
              {mantenimientos.length === 0 ? '🔧' : '🔍'}
            </div>
            <h3 style={{ margin: '0 0 0.5rem 0', color: '#374151' }}>
              {mantenimientos.length === 0 ? 'No hay mantenimientos registrados' : 'No se encontraron mantenimientos'}
            </h3>
            <p style={{ color: '#6b7280', margin: '0 0 1.5rem 0' }}>
              {mantenimientos.length === 0
                ? 'Comienza registrando el primer mantenimiento'
                : 'Prueba con otros términos de búsqueda'}
            </p>
            {mantenimientos.length === 0 && (
              <button onClick={() => setMostrarFormulario(true)} className="btn btn-primary" style={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' }}>
                + Registrar primer mantenimiento
              </button>
            )}
          </div>
        ) : (
          <div className="anim-stagger" style={{
            display: 'grid',
            gap: '1rem'
          }}>
            {mantenimientosFiltrados.map((mant) => (
              <div key={mant.id} className="card card-hover" style={{ border: 'none', padding: '1.25rem' }}>
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'auto 1fr auto',
                  gap: '1rem',
                  alignItems: 'center'
                }}>
                  {mant.maquinas?.foto_url ? (
                    <img
                      src={mant.maquinas.foto_url}
                      alt={mant.maquinas.nombre}
                      style={{ width: '70px', height: '70px', objectFit: 'cover', borderRadius: '10px' }}
                    />
                  ) : (
                    <div style={{
                      width: '70px',
                      height: '70px',
                      background: 'linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%)',
                      borderRadius: '10px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '1.8rem'
                    }}>
                      🔧
                    </div>
                  )}

                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem', flexWrap: 'wrap' }}>
                      <h3 style={{ margin: 0, color: '#1f2937', fontSize: '1.1rem', fontWeight: 700 }}>
                        {mant.maquinas?.nombre || 'Máquina no disponible'}
                      </h3>
                      <span className={`badge ${mant.tipo === 'preventivo' ? 'badge-disponible' : 'badge-rentada'}`}>
                        {mant.tipo === 'preventivo' ? '🔵 Preventivo' : '🟠 Correctivo'}
                      </span>
                    </div>
                    <p style={{ margin: '0.25rem 0', color: '#6b7280', fontSize: '0.9rem' }}>
                      {mant.descripcion}
                    </p>
                    <p style={{ margin: '0.25rem 0', color: '#6b7280', fontSize: '0.85rem' }}>
                      👷 <strong>Técnico:</strong> {mant.tecnico || 'No asignado'} · 📅 {new Date(mant.fecha).toLocaleDateString('es-MX')}
                    </p>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <div style={{
                      fontSize: '1.3rem',
                      fontWeight: 700,
                      color: '#10b981',
                      marginBottom: '0.5rem'
                    }}>
                      {formatMoney(Number(mant.costo) || 0)}
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button
                        onClick={() => handleEditar(mant)}
                        className="btn"
                        style={{ background: '#3b82f6', color: 'white', padding: '0.5rem 0.8rem', fontSize: '0.85rem' }}
                      >
                        ✏️
                      </button>
                      <button
                        onClick={() => handleEliminar(mant)}
                        className="btn"
                        style={{ background: '#ef4444', color: 'white', padding: '0.5rem 0.8rem', fontSize: '0.85rem' }}
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {mostrarFormulario && (
        <FormularioMantenimiento
          mantenimiento={mantenimientoEditando}
          onClose={handleCerrarFormulario}
        />
      )}
    </div>
  );
}