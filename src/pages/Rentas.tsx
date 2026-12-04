import { useState, useEffect, useMemo} from 'react';
import { supabase } from '../lib/supabase';
import { useNavigate } from 'react-router-dom';
import { notify } from '../lib/toast';
import { FormularioSalida } from '../components/FormularioSalida';
import { FormularioEntrada } from '../components/FormularioEntrada';
import { GenerarPDF } from '../lib/pdf';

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
  status: 'activa' | 'finalizada';
  creado_en: string;
  maquinas?: { nombre: string; tipo: string; foto_url: string };
  clientes?: { nombre: string; contacto: string };
}

export function Rentas() {
  const [rentas, setRentas] = useState<Renta[]>([]);
  const [loading, setLoading] = useState(true);
  const [mostrarSalida, setMostrarSalida] = useState(false);
  const [rentaEntrada, setRentaEntrada] = useState<Renta | null>(null);
  const [filtroStatus, setFiltroStatus] = useState<string>('todas');
  const [busqueda, setBusqueda] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    cargarRentas();
  }, []);

  const cargarRentas = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('rentas')
      .select(`
        *,
        maquinas (nombre, tipo, foto_url),
        clientes (nombre, contacto)
      `)
      .order('creado_en', { ascending: false });

    if (error) {
      notify.error('Error al cargar rentas');
      console.error(error);
    } else {
      setRentas(data || []);
    }
    setLoading(false);
  };

  const rentasFiltradas = useMemo(() => {
    return rentas.filter((r) => {
      const coincideStatus = filtroStatus === 'todas' || r.status === filtroStatus;
      const texto = busqueda.toLowerCase();
      const coincideTexto =
        texto === '' ||
        r.maquinas?.nombre.toLowerCase().includes(texto) ||
        r.clientes?.nombre.toLowerCase().includes(texto);
      return coincideStatus && coincideTexto;
    });
  }, [rentas, filtroStatus, busqueda]);

  const handleVerEntrada = (renta: Renta) => {
    setRentaEntrada(renta);
  };

  const handleCerrarEntrada = () => {
    setRentaEntrada(null);
    cargarRentas();
  };

  const handleGenerarPDF = async (renta: Renta) => {
    try {
      await GenerarPDF(renta);
      notify.success('PDF generado correctamente');
    } catch (err: any) {
      notify.error('Error al generar PDF: ' + err.message);
    }
  };

  const stats = {
    total: rentas.length,
    activas: rentas.filter((r) => r.status === 'activa').length,
    finalizadas: rentas.filter((r) => r.status === 'finalizada').length,
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(180deg, #f9fafb 0%, #f3f4f6 100%)'
    }}>
      {/* Header */}
      <header style={{
        background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
        padding: '1rem 1.5rem',
        boxShadow: '0 4px 12px rgba(59, 130, 246, 0.3)',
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
            📋 Rentas
          </h1>

          <button
            onClick={() => setMostrarSalida(true)}
            style={{
              background: 'white',
              color: '#1d4ed8',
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
            + Nueva Salida
          </button>
        </div>
      </header>

      {/* Contenido */}
      <main style={{ padding: '2rem 1.5rem', maxWidth: '1200px', margin: '0 auto' }}>
        {/* Stats */}
        <div className="anim-stagger" style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
          gap: '1rem',
          marginBottom: '1.5rem'
        }}>
          <div className="card" style={{ borderLeft: '4px solid #3b82f6', padding: '1rem' }}>
            <div style={{ color: '#6b7280', fontSize: '0.85rem' }}>Total</div>
            <div style={{ fontSize: '1.8rem', fontWeight: 700, color: '#1f2937' }}>{stats.total}</div>
          </div>
          <div className="card" style={{ borderLeft: '4px solid #f59e0b', padding: '1rem' }}>
            <div style={{ color: '#6b7280', fontSize: '0.85rem' }}>Activas</div>
            <div style={{ fontSize: '1.8rem', fontWeight: 700, color: '#f59e0b' }}>{stats.activas}</div>
          </div>
          <div className="card" style={{ borderLeft: '4px solid #10b981', padding: '1rem' }}>
            <div style={{ color: '#6b7280', fontSize: '0.85rem' }}>Finalizadas</div>
            <div style={{ fontSize: '1.8rem', fontWeight: 700, color: '#10b981' }}>{stats.finalizadas}</div>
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
                placeholder="Buscar por máquina o cliente..."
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
                  e.target.style.borderColor = '#3b82f6';
                  e.target.style.boxShadow = '0 0 0 3px rgba(59, 130, 246, 0.1)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = '#e5e7eb';
                  e.target.style.boxShadow = 'none';
                }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, color: '#374151', fontSize: '0.9rem' }}>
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
                <option value="todas">Todas las rentas</option>
                <option value="activa">🟡 Activas</option>
                <option value="finalizada">🟢 Finalizadas</option>
              </select>
            </div>
          </div>

          <div style={{
            marginTop: '1rem',
            paddingTop: '1rem',
            borderTop: '1px solid #e5e7eb',
            color: '#6b7280',
            fontSize: '0.9rem'
          }}>
            Mostrando <strong style={{ color: '#3b82f6' }}>{rentasFiltradas.length}</strong> de{' '}
            <strong>{rentas.length}</strong> rentas
          </div>
        </div>

        {/* Lista de rentas */}
        {loading ? (
          <p style={{ textAlign: 'center', color: '#6b7280', padding: '2rem' }}>Cargando rentas...</p>
        ) : rentasFiltradas.length === 0 ? (
          <div className="anim-fade-in card" style={{
            textAlign: 'center',
            padding: '3rem',
            border: '2px dashed #e5e7eb',
            background: '#fafafa'
          }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>
              {rentas.length === 0 ? '📭' : '🔍'}
            </div>
            <h3 style={{ margin: '0 0 0.5rem 0', color: '#374151' }}>
              {rentas.length === 0 ? 'No hay rentas registradas' : 'No se encontraron rentas'}
            </h3>
            <p style={{ color: '#6b7280', margin: '0 0 1.5rem 0' }}>
              {rentas.length === 0
                ? 'Comienza registrando la primera salida de maquinaria'
                : 'Prueba con otros términos de búsqueda'}
            </p>
            {rentas.length === 0 && (
              <button onClick={() => setMostrarSalida(true)} className="btn btn-primary" style={{ background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)' }}>
                + Registrar primera salida
              </button>
            )}
          </div>
        ) : (
          <div className="anim-stagger" style={{
            display: 'grid',
            gap: '1rem'
          }}>
            {rentasFiltradas.map((renta) => (
              <div key={renta.id} className="card card-hover" style={{ border: 'none', padding: '1.25rem' }}>
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'auto 1fr auto',
                  gap: '1rem',
                  alignItems: 'center'
                }}>
                  {/* Foto de máquina */}
                  {renta.maquinas?.foto_url ? (
                    <img
                      src={renta.maquinas.foto_url}
                      alt={renta.maquinas.nombre}
                      style={{
                        width: '80px',
                        height: '80px',
                        objectFit: 'cover',
                        borderRadius: '10px'
                      }}
                    />
                  ) : (
                    <div style={{
                      width: '80px',
                      height: '80px',
                      background: 'linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%)',
                      borderRadius: '10px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '2rem'
                    }}>
                      🚜
                    </div>
                  )}

                  {/* Info */}
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                      <h3 style={{ margin: 0, color: '#1f2937', fontSize: '1.1rem', fontWeight: 700 }}>
                        {renta.maquinas?.nombre || 'Máquina no disponible'}
                      </h3>
                      <span className={`badge ${renta.status === 'activa' ? 'badge-rentada' : 'badge-disponible'}`}>
                        {renta.status === 'activa' ? '🟡 Activa' : '🟢 Finalizada'}
                      </span>
                    </div>
                    <p style={{ margin: '0.25rem 0', color: '#6b7280', fontSize: '0.9rem' }}>
                      <strong>Cliente:</strong> {renta.clientes?.nombre || 'Sin cliente'}
                    </p>
                    <p style={{ margin: '0.25rem 0', color: '#6b7280', fontSize: '0.85rem' }}>
                      📤 Salida: {new Date(renta.fecha_salida).toLocaleString('es-MX')} · Horómetro: {renta.horometro_salida}
                    </p>
                    {renta.fecha_entrada && (
                      <p style={{ margin: '0.25rem 0', color: '#10b981', fontSize: '0.85rem' }}>
                        📥 Entrada: {new Date(renta.fecha_entrada).toLocaleString('es-MX')} · Horómetro: {renta.horometro_entrada}
                      </p>
                    )}
                  </div>

                  {/* Acciones */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    {renta.status === 'activa' && (
                      <button
                        onClick={() => handleVerEntrada(renta)}
                        className="btn btn-success"
                        style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}
                      >
                        📥 Registrar Entrada
                      </button>
                    )}
                    <button
                      onClick={() => handleGenerarPDF(renta)}
                      className="btn btn-secondary"
                      style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}
                    >
                      📄 PDF
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Modales */}
      {mostrarSalida && (
        <FormularioSalida
          onClose={() => {
            setMostrarSalida(false);
            cargarRentas();
          }}
        />
      )}

      {rentaEntrada && (
        <FormularioEntrada
          renta={rentaEntrada}
          onClose={handleCerrarEntrada}
        />
      )}
    </div>
  );
}