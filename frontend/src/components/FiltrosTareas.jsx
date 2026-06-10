import { useState, useEffect } from 'react';
import { getProyectos } from '../api/proyectos';

export default function FiltrosTareas({ filtros, onChange }) {
  const [proyectos, setProyectos] = useState([]);

  useEffect(() => {
    getProyectos().then(r => setProyectos(r.data)).catch(() => {});
  }, []);

  function set(key, value) {
    onChange({ ...filtros, [key]: value });
  }

  return (
    <div style={styles.container}>
      <select style={styles.select} value={filtros.proyectoId || ''} onChange={e => set('proyectoId', e.target.value)}>
        <option value="">Todos los proyectos</option>
        {proyectos.map(p => <option key={p.id} value={p.id}>{p.nombre}</option>)}
      </select>
      <select style={styles.select} value={filtros.estado || ''} onChange={e => set('estado', e.target.value)}>
        <option value="">Todos los estados</option>
        {['pendiente', 'en_progreso', 'bloqueada', 'finalizada', 'cancelada'].map(e => <option key={e} value={e}>{e}</option>)}
      </select>
      <select style={styles.select} value={filtros.prioridad || ''} onChange={e => set('prioridad', e.target.value)}>
        <option value="">Todas las prioridades</option>
        {['baja', 'media', 'alta', 'critica'].map(p => <option key={p} value={p}>{p}</option>)}
      </select>
      <select style={styles.select} value={filtros.sortBy || 'createdAt'} onChange={e => set('sortBy', e.target.value)}>
        <option value="createdAt">Ordenar: fecha</option>
        <option value="prioridad">Ordenar: prioridad</option>
        <option value="estado">Ordenar: estado</option>
        <option value="fechaLimite">Ordenar: vencimiento</option>
      </select>
      <select style={styles.select} value={filtros.order || 'desc'} onChange={e => set('order', e.target.value)}>
        <option value="desc">Desc</option>
        <option value="asc">Asc</option>
      </select>
      <button style={styles.clear} onClick={() => onChange({})}>Limpiar</button>
    </div>
  );
}

const styles = {
  container: { display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem', padding: '1rem', background: '#fff', borderRadius: '6px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' },
  select: { padding: '0.4rem 0.6rem', border: '1px solid #cbd5e0', borderRadius: '4px', fontSize: '0.9rem' },
  clear: { padding: '0.4rem 0.75rem', background: '#e2e8f0', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '0.9rem' },
};
