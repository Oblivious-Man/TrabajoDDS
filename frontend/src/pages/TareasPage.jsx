import { useState, useEffect } from 'react';
import { getTareas } from '../api/tareas';
import FiltrosTareas from '../components/FiltrosTareas';
import TareasTable from '../components/TareasTable';

export default function TareasPage() {
  const [filtros, setFiltros] = useState({});
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const limit = 10;

  useEffect(() => {
    setPage(1);
  }, [filtros]);

  useEffect(() => {
    setLoading(true);
    setError('');
    getTareas({ ...filtros, page, limit })
      .then(r => setData(r.data))
      .catch(err => setError(err.response?.data?.error || 'Error al cargar tareas'))
      .finally(() => setLoading(false));
  }, [filtros, page]);

  const totalPages = data ? Math.ceil(data.total / limit) : 1;

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>Tareas</h2>
      <FiltrosTareas filtros={filtros} onChange={setFiltros} />
      {loading && <div style={styles.info}>Cargando...</div>}
      {error && <div style={styles.error}>{error}</div>}
      {data && (
        <>
          <div style={styles.meta}>{data.total} tarea(s) encontrada(s)</div>
          <TareasTable tareas={data.tareas} />
          {totalPages > 1 && (
            <div style={styles.paginacion}>
              <button disabled={page <= 1} onClick={() => setPage(p => p - 1)} style={styles.pagBtn}>Anterior</button>
              <span>Página {page} de {totalPages}</span>
              <button disabled={page >= totalPages} onClick={() => setPage(p => p + 1)} style={styles.pagBtn}>Siguiente</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

const styles = {
  container: { padding: '1.5rem', maxWidth: '1100px', margin: '0 auto' },
  title: { marginBottom: '1rem', color: '#2d3748' },
  info: { color: '#718096', padding: '1rem' },
  error: { color: '#e53e3e', padding: '1rem', background: '#fff5f5', borderRadius: '4px', marginBottom: '1rem' },
  meta: { color: '#718096', fontSize: '0.85rem', marginBottom: '0.5rem' },
  paginacion: { display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '1rem', marginTop: '1rem' },
  pagBtn: { padding: '0.4rem 0.75rem', border: '1px solid #cbd5e0', borderRadius: '4px', cursor: 'pointer', background: '#fff' },
};
