import { useParams, Link, useNavigate } from 'react-router-dom';
import { useState, useEffect, useCallback } from 'react';
import { getTarea, getHistorial } from '../api/tareas';
import AccionesEstado from '../components/AccionesEstado';
import { useAuth } from '../context/AuthContext';

export default function TareaDetallePage() {
  const { id } = useParams();
  const { puedeAdministrar } = useAuth();
  const navigate = useNavigate();
  const [tarea, setTarea] = useState(null);
  const [historial, setHistorial] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const cargar = useCallback(() => {
    setLoading(true);
    Promise.all([getTarea(id), getHistorial(id)])
      .then(([rt, rh]) => { setTarea(rt.data); setHistorial(rh.data); setError(''); })
      .catch(err => setError(err.response?.data?.error || 'Error al cargar la tarea'))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => { cargar(); }, [cargar]);

  if (loading) return <div style={styles.page}>Cargando...</div>;
  if (error) return <div style={styles.page}><div style={styles.error}>{error}</div><Link to="/tareas">Volver</Link></div>;
  if (!tarea) return null;

  const prioridadColor = { baja: '#68d391', media: '#f6e05e', alta: '#fc8181', critica: '#e53e3e' };
  const estadoColor = { pendiente: '#bee3f8', en_progreso: '#fefcbf', bloqueada: '#fed7d7', finalizada: '#c6f6d5', cancelada: '#e2e8f0' };

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <Link to="/tareas" style={styles.back}>← Volver</Link>
        {puedeAdministrar && <Link to={`/tareas/${id}/editar`} style={styles.editBtn}>Editar</Link>}
      </div>

      <div style={styles.card}>
        <h2 style={styles.title}>{tarea.titulo}</h2>
        {tarea.vencida && <div style={styles.vencida}>⚠ Tarea vencida</div>}
        <p style={styles.desc}>{tarea.descripcion}</p>

        <div style={styles.grid}>
          <Field label="Proyecto" value={tarea.proyectoId} />
          <Field label="Responsable" value={tarea.responsableId} />
          <Field label="Estado">
            <span style={{ ...styles.badge, background: estadoColor[tarea.estado] }}>{tarea.estado}</span>
          </Field>
          <Field label="Prioridad">
            <span style={{ ...styles.badge, background: prioridadColor[tarea.prioridad] }}>{tarea.prioridad}</span>
          </Field>
          <Field label="Fecha límite" value={tarea.fechaLimite} />
          <Field label="Creada" value={new Date(tarea.createdAt).toLocaleString('es-AR')} />
        </div>

        <AccionesEstado tarea={tarea} onActualizar={cargar} />
      </div>

      <div style={styles.card}>
        <h3 style={styles.histTitle}>Historial de cambios</h3>
        {historial.length === 0 && <p style={{ color: '#718096' }}>Sin historial registrado.</p>}
        {historial.map(h => (
          <div key={h.id} style={styles.histItem}>
            <div style={styles.histHead}>
              <strong>{h.accion}</strong>
              <span style={styles.histDate}>{new Date(h.fechaHora).toLocaleString('es-AR')}</span>
            </div>
            <div style={{ fontSize: '0.85rem', color: '#4a5568' }}>
              Por: {h.usuarioId}
              {h.valorAnterior && <span> | Antes: {JSON.stringify(h.valorAnterior)}</span>}
              {h.valorNuevo && <span> | Después: {JSON.stringify(h.valorNuevo)}</span>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Field({ label, value, children }) {
  return (
    <div style={{ marginBottom: '0.75rem' }}>
      <div style={{ fontSize: '0.75rem', color: '#718096', fontWeight: '600', textTransform: 'uppercase', marginBottom: '0.2rem' }}>{label}</div>
      <div style={{ color: '#2d3748' }}>{children || value}</div>
    </div>
  );
}

const styles = {
  page: { padding: '1.5rem', maxWidth: '800px', margin: '0 auto' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' },
  back: { color: '#4299e1', textDecoration: 'none', fontSize: '0.9rem' },
  editBtn: { padding: '0.4rem 0.75rem', background: '#4299e1', color: '#fff', textDecoration: 'none', borderRadius: '4px', fontSize: '0.9rem' },
  card: { background: '#fff', borderRadius: '8px', padding: '1.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', marginBottom: '1rem' },
  title: { color: '#2d3748', marginBottom: '0.5rem' },
  vencida: { background: '#fff5f5', color: '#e53e3e', padding: '0.5rem 0.75rem', borderRadius: '4px', marginBottom: '0.75rem', fontSize: '0.9rem' },
  desc: { color: '#4a5568', marginBottom: '1.25rem', lineHeight: '1.5' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '0.5rem' },
  badge: { padding: '0.15rem 0.5rem', borderRadius: '4px', fontSize: '0.85rem', fontWeight: '500' },
  error: { color: '#e53e3e', padding: '1rem', background: '#fff5f5', borderRadius: '4px', marginBottom: '1rem' },
  histTitle: { color: '#2d3748', marginBottom: '1rem' },
  histItem: { padding: '0.75rem', borderLeft: '3px solid #4299e1', marginBottom: '0.5rem', background: '#f7fafc', borderRadius: '0 4px 4px 0' },
  histHead: { display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' },
  histDate: { fontSize: '0.8rem', color: '#718096' },
};
