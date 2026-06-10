import { Link } from 'react-router-dom';

const prioridadColor = { baja: '#68d391', media: '#f6e05e', alta: '#fc8181', critica: '#e53e3e' };
const estadoColor = { pendiente: '#bee3f8', en_progreso: '#fefcbf', bloqueada: '#fed7d7', finalizada: '#c6f6d5', cancelada: '#e2e8f0' };

export default function TareasTable({ tareas }) {
  if (!tareas.length) {
    return <div style={{ padding: '2rem', textAlign: 'center', color: '#718096' }}>No hay tareas para mostrar.</div>;
  }

  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={styles.table}>
        <thead>
          <tr style={styles.thead}>
            <th style={styles.th}>Título</th>
            <th style={styles.th}>Proyecto</th>
            <th style={styles.th}>Estado</th>
            <th style={styles.th}>Prioridad</th>
            <th style={styles.th}>Vencimiento</th>
            <th style={styles.th}></th>
          </tr>
        </thead>
        <tbody>
          {tareas.map(t => (
            <tr key={t.id} style={{ background: t.vencida ? '#fff5f5' : '#fff' }}>
              <td style={styles.td}>
                {t.titulo}
                {t.vencida && <span style={styles.vencida}> ⚠ vencida</span>}
              </td>
              <td style={styles.td}>{t.proyectoId}</td>
              <td style={styles.td}>
                <span style={{ ...styles.badge, background: estadoColor[t.estado] || '#e2e8f0' }}>{t.estado}</span>
              </td>
              <td style={styles.td}>
                <span style={{ ...styles.badge, background: prioridadColor[t.prioridad] || '#e2e8f0' }}>{t.prioridad}</span>
              </td>
              <td style={styles.td}>{t.fechaLimite}</td>
              <td style={styles.td}>
                <Link to={`/tareas/${t.id}`} style={styles.ver}>Ver</Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const styles = {
  table: { width: '100%', borderCollapse: 'collapse', background: '#fff', borderRadius: '6px', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' },
  thead: { background: '#edf2f7' },
  th: { padding: '0.75rem 1rem', textAlign: 'left', fontSize: '0.85rem', color: '#4a5568', fontWeight: '600', borderBottom: '2px solid #e2e8f0' },
  td: { padding: '0.75rem 1rem', borderBottom: '1px solid #e2e8f0', fontSize: '0.9rem', color: '#2d3748' },
  badge: { padding: '0.15rem 0.5rem', borderRadius: '4px', fontSize: '0.8rem', fontWeight: '500' },
  ver: { color: '#4299e1', textDecoration: 'none', fontWeight: '500' },
  vencida: { color: '#e53e3e', fontSize: '0.75rem', marginLeft: '0.25rem' },
};
