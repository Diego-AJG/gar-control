import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { notify } from '../lib/toast';

export function Dashboard() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    notify.info('Sesión cerrada correctamente');
    navigate('/login');
  };

  const modulos = [
    {
      titulo: 'Maquinaria',
      desc: 'Gestión de equipos',
      ruta: '/maquinas',
      icono: '🚜',
      color: '#f59e0b',
      gradiente: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)'
    },
    {
      titulo: 'Rentas',
      desc: 'Salidas y entradas',
      ruta: '/rentas',
      icono: '📋',
      color: '#3b82f6',
      gradiente: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)'
    },
    {
      titulo: 'Taller',
      desc: 'Mantenimientos',
      ruta: '/taller',
      icono: '🔧',
      color: '#10b981',
      gradiente: 'linear-gradient(135deg, #10b981 0%, #059669 100%)'
    },
    {
      titulo: 'Baterías',
      desc: 'Control de movimientos',
      ruta: '/baterias',
      icono: '🔋',
      color: '#8b5cf6',
      gradiente: 'linear-gradient(135deg, #8b5cf6 0%, #6d28d9 100%)'
    },
  ];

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
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{
              width: '42px',
              height: '42px',
              background: 'white',
              borderRadius: '10px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.3rem',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
            }}>
              🚜
            </div>
            <div>
              <h1 style={{
                margin: 0,
                color: 'white',
                fontSize: '1.15rem',
                fontWeight: 700
              }}>
                GAR - Control de Maquinaria
              </h1>
              <p style={{
                margin: 0,
                color: 'rgba(255,255,255,0.85)',
                fontSize: '0.8rem'
              }}>
                Sistema de gestión
              </p>
            </div>
          </div>

          <button
            onClick={handleSignOut}
            style={{
              background: 'rgba(255,255,255,0.95)',
              color: '#d97706',
              border: 'none',
              padding: '0.6rem 1.2rem',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: '0.9rem',
              transition: 'all 0.2s ease',
              boxShadow: '0 2px 6px rgba(0,0,0,0.1)'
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
            🚪 Cerrar sesión
          </button>
        </div>
      </header>

      {/* Contenido principal */}
      <main style={{
        padding: '2rem 1.5rem',
        maxWidth: '1200px',
        margin: '0 auto'
      }}>
        {/* Bienvenida */}
        <div className="anim-slide-down" style={{
          background: 'white',
          padding: '1.5rem',
          borderRadius: '16px',
          marginBottom: '2rem',
          boxShadow: '0 4px 12px rgba(0,0,0,0.06)',
          display: 'flex',
          alignItems: 'center',
          gap: '1rem',
          borderLeft: '4px solid #f59e0b'
        }}>
          <div style={{
            width: '50px',
            height: '50px',
            background: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1.5rem'
          }}>
            👋
          </div>
          <div>
            <h2 style={{ margin: 0, fontSize: '1.3rem', color: '#1f2937' }}>
              ¡Hola, {user?.email?.split('@')[0]}!
            </h2>
            <p style={{ margin: '0.25rem 0 0 0', color: '#6b7280', fontSize: '0.9rem' }}>
              Bienvenido al sistema de control de maquinaria
            </p>
          </div>
        </div>

        {/* Tarjetas de módulos */}
        <h3 style={{
          margin: '0 0 1rem 0',
          color: '#374151',
          fontSize: '1.1rem',
          fontWeight: 700
        }}>
          📦 Módulos disponibles
        </h3>

        <div className="anim-stagger" style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
          gap: '1.25rem',
          marginBottom: '2rem'
        }}>
          {modulos.map((item, i) => (
            <div
              key={i}
              onClick={() => navigate(item.ruta)}
              className="card card-hover"
              style={{
                cursor: 'pointer',
                position: 'relative',
                overflow: 'hidden',
                border: 'none',
                padding: '1.75rem'
              }}
            >
              {/* Decoración de fondo */}
              <div style={{
                position: 'absolute',
                top: '-30%',
                right: '-20%',
                width: '150px',
                height: '150px',
                background: item.color,
                opacity: 0.08,
                borderRadius: '50%'
              }} />

              <div style={{
                width: '55px',
                height: '55px',
                background: item.gradiente,
                borderRadius: '14px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.75rem',
                marginBottom: '1rem',
                boxShadow: `0 6px 16px ${item.color}40`,
                position: 'relative'
              }}>
                {item.icono}
              </div>

              <h3 style={{
                margin: '0 0 0.4rem 0',
                color: '#1f2937',
                fontSize: '1.15rem',
                fontWeight: 700,
                position: 'relative'
              }}>
                {item.titulo}
              </h3>

              <p style={{
                margin: 0,
                color: '#6b7280',
                fontSize: '0.9rem',
                position: 'relative'
              }}>
                {item.desc}
              </p>

              <div style={{
                marginTop: '1rem',
                color: item.color,
                fontWeight: 600,
                fontSize: '0.85rem',
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                gap: '0.3rem'
              }}>
                Abrir módulo →
              </div>
            </div>
          ))}
        </div>

        {/* Info footer */}
        <div style={{
          textAlign: 'center',
          color: '#9ca3af',
          fontSize: '0.85rem',
          padding: '1rem',
          borderTop: '1px solid #e5e7eb'
        }}>
          © 2026 Construcciones y Equipos GAR · Sistema de Control de Maquinaria
        </div>
      </main>
    </div>
  );
}