import { useState, useEffect } from 'react';
import { getResumen } from '../api/tareas';
import { Link } from 'react-router-dom';

export default function ResumenPage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getResumen()
      .then(r => setData(r.data))
      .catch(err => setError(err.response?.data?.error || 'Error al cargar resumen'));
  }, []);

  if (error) return <div style={styles.page}><div style={styles.error}>{error}</div></div>;
  if (!data) return <div style={styles.page}>Cargando resumen...</div>;

  const estadoColor = { pendiente: '#bee3f8', en_progreso: '#fefcbf', bloqueada: '#fed7d7', finalizada: '#c6f6d5', cancelada: '#e2e8f0' };

  return (
    <div style={styles.page}>
      <h2 style={styles.title}>Panel de Resumen</h2>

      <div style={styles.statsGrid}>
        <StatCard title="Total tareas" value={data.total} color="#4299e1" />
        <StatCard title="Tareas vencidas" value={data.vencidas} color="#e53e3e" />
        <StatCard title="Prioridad crítica" value={data.criticas} color="#9b2c2c" />
      </div>

      <div style={styles.grid2}>
        <div style={styles.card}>
          <h3 style={styles.cardTitle}>Tareas por estado</h3>
          {Object.entries(data.porEstado).map(([estado, count]) => (
            <div key={estado} style={styles.barRow}>
              <span style={styles.barLabel}>{estado}</span>
              <div style={styles.barBg}>
                <div style={{ ...styles.barFill, width: `${data.total ? (count / data.total) * 100 : 0}%`, background: estadoColor[estado] || '#e2e8f0' }} />
              </div>
              <span style={styles.barCount}>{count}</span>
            </div>
          ))}
        </div>

        <div style={styles.card}>
          <h3 style={styles.cardTitle}>Carga por responsable</h3>
          {Object.entries(data.porResponsable).map(([uid, count]) => (
            <div key={uid} style={styles.barRow}>
              <span style={styles.barLabel}>{uid}</span>
              <div style={styles.barBg}>
                <div style={{ ...styles.barFill, width: `${data.total ? (count / data.total) * 100 : 0}%`, background: '#4299e1' }} />
              </div>
              <span style={styles.barCount}>{count}</span>
            </div>
          ))}
        </div>
      </div>

      {data.tareasVencidas.length > 0 && (
        <div style={styles.card}>
          <h3 style={styles.cardTitle}>Tareas vencidas ({data.vencidas})</h3>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Título</th>
                <th style={styles.th}>Estado</th>
                <th style={styles.th}>Vencimiento</th>
                <th style={styles.th}></th>
              </tr>
            </thead>
            <tbody>
              {data.tareasVencidas.map(t => (
                <tr key={t.id}>
                  <td style={styles.td}>{t.titulo}</td>
                  <td style={styles.td}>{t.estado}</td>
                  <td style={{ ...styles.td, color: '#e53e3e' }}>{t.fechaLimite}</td>
                  <td style={styles.td}><Link to={`/tareas/${t.id}`} style={{ color: '#4299e1' }}>Ver</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function StatCard({ title, value, color }) {
  return (
    <div style={{ ...styles.statCard, borderTop: `4px solid ${color}` }}>
      <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color }}>{value}</div>
      <div style={{ color: '#4a5568', fontSize: '0.9rem', marginTop: '0.25rem' }}>{title}</div>
    </div>
  );
}

const styles = {
  page: { padding: '1.5rem', maxWidth: '1000px', margin: '0 auto' },
  title: { marginBottom: '1.5rem', color: '#2d3748' },
  error: { color: '#e53e3e', padding: '1rem', background: '#fff5f5', borderRadius: '4px' },
  statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1.5rem' },
  statCard: { background: '#fff', borderRadius: '8px', padding: '1.25rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', textAlign: 'center' },
  grid2: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '1rem', marginBottom: '1rem' },
  card: { background: '#fff', borderRadius: '8px', padding: '1.25rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', marginBottom: '1rem' },
  cardTitle: { marginBottom: '1rem', color: '#2d3748', fontSize: '1rem' },
  barRow: { display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' },
  barLabel: { width: '110px', fontSize: '0.85rem', color: '#4a5568', flexShrink: 0 },
  barBg: { flex: 1, background: '#edf2f7', borderRadius: '4px', height: '18px', overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: '4px', transition: 'width 0.3s' },
  barCount: { width: '30px', textAlign: 'right', fontSize: '0.85rem', color: '#4a5568', fontWeight: 'bold' },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { padding: '0.5rem', textAlign: 'left', borderBottom: '2px solid #e2e8f0', fontSize: '0.85rem', color: '#4a5568' },
  td: { padding: '0.5rem', borderBottom: '1px solid #e2e8f0', fontSize: '0.9rem', color: '#2d3748' },
};
