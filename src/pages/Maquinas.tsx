import { useState, useEffect, useMemo } from 'react';
import { supabase } from '../lib/supabase';
import { useNavigate } from 'react-router-dom';
import { notify } from '../lib/toast';

interface Maquina {
  id: string;
  nombre: string;
  tipo: string;
  numero_serie: string;
  status: 'disponible' | 'rentada' | 'taller';
  foto_url: string | null;
  creado_en: string;
}

export function Maquinas() {
  const [maquinas, setMaquinas] = useState<Maquina[]>([]);
  const [loading, setLoading] = useState(true);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [maquinaEditando, setMaquinaEditando] = useState<Maquina | null>(null);
  const [busqueda, setBusqueda] = useState('');
  const [filtroStatus, setFiltroStatus] = useState<string>('todos');
  const [filtroTipo, setFiltroTipo] = useState<string>('todos');
  const navigate = useNavigate();

  useEffect(() => {
    cargarMaquinas();
  }, []);

  const cargarMaquinas = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('maquinas')
      .select('*')
      .order('creado_en', { ascending: false });

    if (error) {
      notify.error('Error al cargar máquinas');
      console.error(error);
    } else {
      setMaquinas(data || []);
    }
    setLoading(false);
  };

  const tiposUnicos = useMemo(() => {
    const tipos = new Set(maquinas.map((m) => m.tipo));
    return Array.from(tipos).sort();
  }, [maquinas]);

  const maquinasFiltradas = useMemo(() => {
    return maquinas.filter((m) => {
      const texto = busqueda.toLowerCase();
      const coincideTexto =
        texto === '' ||
        m.nombre.toLowerCase().includes(texto) ||
        m.tipo.toLowerCase().includes(texto) ||
        (m.numero_serie?.toLowerCase().includes(texto) ?? false);

      const coincideStatus = filtroStatus === 'todos' || m.status === filtroStatus;
      const coincideTipo = filtroTipo === 'todos' || m.tipo === filtroTipo;

      return coincideTexto && coincideStatus && coincideTipo;
    });
  }, [maquinas, busqueda, filtroStatus, filtroTipo]);

  const handleEliminar = async (maquina: Maquina) => {
    if (!confirm(`¿Eliminar "${maquina.nombre}"?`)) return;

    const { error } = await supabase.from('maquinas').delete().eq('id', maquina.id);

    if (error) {
      notify.error('Error al eliminar: ' + error.message);
    } else {
      notify.success(`"${maquina.nombre}" eliminada correctamente`);
      cargarMaquinas();
    }
  };

  const handleEditar = (maquina: Maquina) => {
    setMaquinaEditando(maquina);
    setMostrarFormulario(true);
  };

  const handleCerrarFormulario = (accion?: 'crear' | 'editar') => {
    setMostrarFormulario(false);
    setMaquinaEditando(null);
    if (accion === 'crear') notify.success('Máquina registrada correctamente');
    if (accion === 'editar') notify.success('Máquina actualizada correctamente');
    cargarMaquinas();
  };

  const limpiarFiltros = () => {
    setBusqueda('');
    setFiltroStatus('todos');
    setFiltroTipo('todos');
    notify.info('Filtros limpiados');
  };

  const hayFiltrosActivos = busqueda !== '' || filtroStatus !== 'todos' || filtroTipo !== 'todos';

  const getStatusBadge = (status: string) => {
    const config: Record<string, { label: string; className: string }> = {
      disponible: { label: '🟢 Disponible', className: 'badge badge-disponible' },
      rentada: { label: '🟡 Rentada', className: 'badge badge-rentada' },
      taller: { label: '🔴 En taller', className: 'badge badge-taller' },
    };
    const c = config[status] || { label: status, className: 'badge' };
    return <span className={c.className}>{c.label}</span>;
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(180deg, #f9fafb 0%, #f3f4f6 100%)'
    }}>
      {/* Header */}
      <header style={{
        background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
        padding: '1rem 1.5rem',
        boxShadow: '0 4px 12px rgba(245, 158, 11, 0.3)',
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
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(255,255,255,0.3)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(255,255,255,0.2)';
            }}
          >
            ← Dashboard
          </button>

          <h1 style={{
            margin: 0,
            color: 'white',
            fontSize: '1.3rem',
            fontWeight: 700
          }}>
            🚜 Maquinaria
          </h1>

          <button
            onClick={() => setMostrarFormulario(true)}
            style={{
              background: 'white',
              color: '#d97706',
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
            + Nueva Máquina
          </button>
        </div>
      </header>

      {/* Contenido */}
      <main style={{
        padding: '2rem 1.5rem',
        maxWidth: '1200px',
        margin: '0 auto'
      }}>
        {/* Barra de búsqueda y filtros */}
        <div className="anim-slide-down card" style={{
          marginBottom: '1.5rem',
          border: 'none',
          padding: '1.5rem'
        }}>
          <div style={{ marginBottom: '1rem' }}>
            <label style={{
              display: 'block',
              marginBottom: '0.5rem',
              fontWeight: 600,
              color: '#374151',
              fontSize: '0.9rem'
            }}>
              🔎 Buscar
            </label>
            <input
              type="text"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar por nombre, tipo o número de serie..."
              style={{
                width: '100%',
                padding: '0.85rem',
                border: '2px solid #e5e7eb',
                borderRadius: '10px',
                fontSize: '1rem',
                transition: 'all 0.2s ease',
                outline: 'none'
              }}
              onFocus={(e) => {
                e.target.style.borderColor = '#f59e0b';
                e.target.style.boxShadow = '0 0 0 3px rgba(245, 158, 11, 0.1)';
              }}
              onBlur={(e) => {
                e.target.style.borderColor = '#e5e7eb';
                e.target.style.boxShadow = 'none';
              }}
            />
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '1rem',
            alignItems: 'end'
          }}>
            <div>
              <label style={{
                display: 'block',
                marginBottom: '0.5rem',
                fontWeight: 600,
                color: '#374151',
                fontSize: '0.9rem'
              }}>
                📊 Status
              </label>
              <select
                value={filtroStatus}
                onChange={(e) => setFiltroStatus(e.target.value)}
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
                <option value="todos">Todos los status</option>
                <option value="disponible">🟢 Disponible</option>
                <option value="rentada">🟡 Rentada</option>
                <option value="taller">🔴 En taller</option>
              </select>
            </div>

            <div>
              <label style={{
                display: 'block',
                marginBottom: '0.5rem',
                fontWeight: 600,
                color: '#374151',
                fontSize: '0.9rem'
              }}>
                🏷️ Tipo de máquina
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
                {tiposUnicos.map((tipo) => (
                  <option key={tipo} value={tipo}>{tipo}</option>
                ))}
              </select>
            </div>

            {hayFiltrosActivos && (
              <button
                onClick={limpiarFiltros}
                className="btn btn-secondary"
                style={{ padding: '0.85rem 1rem' }}
              >
                🧹 Limpiar
              </button>
            )}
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
              Mostrando <strong style={{ color: '#f59e0b' }}>{maquinasFiltradas.length}</strong> de{' '}
              <strong>{maquinas.length}</strong> máquinas
            </span>
            {hayFiltrosActivos && (
              <span style={{
                background: '#fef3c7',
                color: '#92400e',
                padding: '0.25rem 0.75rem',
                borderRadius: '999px',
                fontSize: '0.8rem',
                fontWeight: 600
              }}>
                🔍 Filtros activos
              </span>
            )}
          </div>
        </div>

        {/* Lista de máquinas */}
        {loading ? (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
            gap: '1rem'
          }}>
            {[1, 2, 3].map((i) => (
              <div key={i} className="card" style={{ padding: 0, overflow: 'hidden' }}>
                <div className="skeleton" style={{ height: '180px' }} />
                <div style={{ padding: '1rem' }}>
                  <div className="skeleton" style={{ height: '20px', width: '60%', marginBottom: '0.5rem' }} />
                  <div className="skeleton" style={{ height: '16px', width: '40%', marginBottom: '0.5rem' }} />
                  <div className="skeleton" style={{ height: '16px', width: '50%' }} />
                </div>
              </div>
            ))}
          </div>
        ) : maquinasFiltradas.length === 0 ? (
          <div className="anim-fade-in card" style={{
            textAlign: 'center',
            padding: '3rem',
            border: '2px dashed #e5e7eb',
            background: '#fafafa'
          }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>
              {hayFiltrosActivos ? '🔍' : '📭'}
            </div>
            <h3 style={{ margin: '0 0 0.5rem 0', color: '#374151' }}>
              {hayFiltrosActivos
                ? 'No se encontraron máquinas'
                : 'No hay máquinas registradas'}
            </h3>
            <p style={{ color: '#6b7280', margin: '0 0 1.5rem 0' }}>
              {hayFiltrosActivos
                ? 'Prueba con otros términos de búsqueda o limpia los filtros'
                : 'Comienza agregando tu primera máquina al sistema'}
            </p>
            {hayFiltrosActivos ? (
              <button onClick={limpiarFiltros} className="btn btn-secondary">
                🧹 Limpiar filtros
              </button>
            ) : (
              <button onClick={() => setMostrarFormulario(true)} className="btn btn-primary">
                + Agregar primera máquina
              </button>
            )}
          </div>
        ) : (
          <div className="anim-stagger" style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
            gap: '1.25rem'
          }}>
            {maquinasFiltradas.map((maquina) => (
              <div
                key={maquina.id}
                className="card card-hover"
                style={{
                  padding: 0,
                  overflow: 'hidden',
                  border: 'none'
                }}
              >
                {maquina.foto_url ? (
                  <img
                    src={maquina.foto_url}
                    alt={maquina.nombre}
                    style={{
                      width: '100%',
                      height: '180px',
                      objectFit: 'cover',
                      display: 'block'
                    }}
                  />
                ) : (
                  <div style={{
                    width: '100%',
                    height: '180px',
                    background: 'linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '3rem',
                    color: '#9ca3af'
                  }}>
                    🚜
                  </div>
                )}

                <div style={{ padding: '1.25rem' }}>
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    marginBottom: '0.75rem'
                  }}>
                    <h3 style={{
                      margin: 0,
                      color: '#1f2937',
                      fontSize: '1.2rem',
                      fontWeight: 700
                    }}>
                      {maquina.nombre}
                    </h3>
                    {getStatusBadge(maquina.status)}
                  </div>

                  <div style={{
                    background: '#f9fafb',
                    padding: '0.75rem',
                    borderRadius: '8px',
                    marginBottom: '1rem'
                  }}>
                    <p style={{
                      margin: '0 0 0.25rem 0',
                      color: '#6b7280',
                      fontSize: '0.85rem'
                    }}>
                      <strong style={{ color: '#374151' }}>Tipo:</strong> {maquina.tipo}
                    </p>
                    <p style={{
                      margin: 0,
                      color: '#6b7280',
                      fontSize: '0.85rem'
                    }}>
                      <strong style={{ color: '#374151' }}>Serie:</strong> {maquina.numero_serie || 'Sin serie'}
                    </p>
                  </div>

                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button
                      onClick={() => handleEditar(maquina)}
                      className="btn"
                      style={{
                        flex: 1,
                        background: '#3b82f6',
                        color: 'white',
                        padding: '0.6rem',
                        fontSize: '0.9rem'
                      }}
                    >
                      ✏️ Editar
                    </button>
                    <button
                      onClick={() => handleEliminar(maquina)}
                      className="btn"
                      style={{
                        flex: 1,
                        background: '#ef4444',
                        color: 'white',
                        padding: '0.6rem',
                        fontSize: '0.9rem'
                      }}
                    >
                      🗑️ Eliminar
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Formulario modal */}
      {mostrarFormulario && (
        <FormularioMaquina
          maquina={maquinaEditando}
          onClose={handleCerrarFormulario}
        />
      )}
    </div>
  );
}

// Componente del formulario modal
function FormularioMaquina({
  maquina,
  onClose
}: {
  maquina: Maquina | null;
  onClose: (accion?: 'crear' | 'editar') => void;
}) {
  const [nombre, setNombre] = useState(maquina?.nombre || '');
  const [tipo, setTipo] = useState(maquina?.tipo || '');
  const [serie, setSerie] = useState(maquina?.numero_serie || '');
  const [status, setStatus] = useState<'disponible' | 'rentada' | 'taller'>(
    maquina?.status || 'disponible'
  );
  const [foto, setFoto] = useState<File | null>(null);
  const [guardando, setGuardando] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setGuardando(true);

    try {
      let fotoUrl = maquina?.foto_url || null;

      if (foto) {
        const fileExt = foto.name.split('.').pop();
        const fileName = `${Date.now()}.${fileExt}`;

        const { error: uploadError } = await supabase.storage
          .from('maquinas')
          .upload(fileName, foto);

        if (uploadError) throw uploadError;

        const { data: urlData } = supabase.storage
          .from('maquinas')
          .getPublicUrl(fileName);

        fotoUrl = urlData.publicUrl;
      }

      const maquinaData = {
        nombre,
        tipo,
        numero_serie: serie,
        status,
        foto_url: fotoUrl
      };

      let error;

      if (maquina) {
        const result = await supabase
          .from('maquinas')
          .update(maquinaData)
          .eq('id', maquina.id);
        error = result.error;
      } else {
        const result = await supabase
          .from('maquinas')
          .insert([maquinaData]);
        error = result.error;
      }

      if (error) {
        notify.error('Error: ' + error.message);
      } else {
        onClose(maquina ? 'editar' : 'crear');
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
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'rgba(0,0,0,0.5)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
        zIndex: 1000
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="anim-scale-in" style={{
        background: 'white',
        borderRadius: '20px',
        padding: '2rem',
        maxWidth: '500px',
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
            {maquina ? '✏️ Editar Máquina' : '➕ Nueva Máquina'}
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
              fontSize: '1rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, color: '#374151', fontSize: '0.9rem' }}>
              Nombre *
            </label>
            <input
              type="text"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              required
              placeholder="Ej: Retroexcavadora CAT 420"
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
                e.target.style.borderColor = '#f59e0b';
                e.target.style.boxShadow = '0 0 0 3px rgba(245, 158, 11, 0.1)';
              }}
              onBlur={(e) => {
                e.target.style.borderColor = '#e5e7eb';
                e.target.style.boxShadow = 'none';
              }}
            />
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, color: '#374151', fontSize: '0.9rem' }}>
              Tipo *
            </label>
            <input
              type="text"
              value={tipo}
              onChange={(e) => setTipo(e.target.value)}
              required
              placeholder="Ej: Retroexcavadora, Grúa, etc."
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
                e.target.style.borderColor = '#f59e0b';
                e.target.style.boxShadow = '0 0 0 3px rgba(245, 158, 11, 0.1)';
              }}
              onBlur={(e) => {
                e.target.style.borderColor = '#e5e7eb';
                e.target.style.boxShadow = 'none';
              }}
            />
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, color: '#374151', fontSize: '0.9rem' }}>
              Número de serie
            </label>
            <input
              type="text"
              value={serie}
              onChange={(e) => setSerie(e.target.value)}
              placeholder="Ej: CAT123456"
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
                e.target.style.borderColor = '#f59e0b';
                e.target.style.boxShadow = '0 0 0 3px rgba(245, 158, 11, 0.1)';
              }}
              onBlur={(e) => {
                e.target.style.borderColor = '#e5e7eb';
                e.target.style.boxShadow = 'none';
              }}
            />
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, color: '#374151', fontSize: '0.9rem' }}>
              Status *
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as any)}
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
              <option value="disponible">🟢 Disponible</option>
              <option value="rentada">🟡 Rentada</option>
              <option value="taller">🔴 En taller</option>
            </select>
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, color: '#374151', fontSize: '0.9rem' }}>
              📷 Foto
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setFoto(e.target.files?.[0] || null)}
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
            {maquina?.foto_url && !foto && (
              <img
                src={maquina.foto_url}
                alt="Actual"
                style={{
                  width: '100%',
                  height: '150px',
                  objectFit: 'cover',
                  borderRadius: '8px',
                  marginTop: '0.75rem'
                }}
              />
            )}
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
              style={{ flex: 1 }}
            >
              {guardando ? 'Guardando...' : (maquina ? '💾 Actualizar' : '✅ Crear')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}