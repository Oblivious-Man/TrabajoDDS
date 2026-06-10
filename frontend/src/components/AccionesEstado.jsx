import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { iniciarTarea, bloquearTarea, cancelarTarea, finalizarTarea } from '../api/tareas';

export default function AccionesEstado({ tarea, onActualizar }) {
  const { usuario, puedeAdministrar } = useAuth();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!tarea) return null;
  const esResponsable = tarea.responsableId === usuario?.id;
  const estado = tarea.estado;
  const finalizado = ['finalizada', 'cancelada'].includes(estado);

  if (finalizado) return <p style={{ color: '#718096', fontStyle: 'italic' }}>Tarea {estado} — sin acciones disponibles.</p>;

  async function ejecutar(accion) {
    setLoading(true);
    setError('');
    try {
      await accion(tarea.id);
      onActualizar();
    } catch (err) {
      setError(err.response?.data?.error || 'Error al cambiar estado');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={styles.container}>
      <h4 style={styles.title}>Acciones</h4>
      <div style={styles.btns}>
        {estado === 'pendiente' && (esResponsable || puedeAdministrar) && (
          <button style={styles.btn('#4299e1')} onClick={() => ejecutar(iniciarTarea)} disabled={loading}>Iniciar</button>
        )}
        {estado === 'en_progreso' && (esResponsable || puedeAdministrar) && (
          <button style={styles.btn('#ed8936')} onClick={() => ejecutar(bloquearTarea)} disabled={loading}>Bloquear</button>
        )}
        {estado === 'bloqueada' && (esResponsable || puedeAdministrar) && (
          <button style={styles.btn('#4299e1')} onClick={() => ejecutar(iniciarTarea)} disabled={loading}>Reanudar</button>
        )}
        {estado === 'en_progreso' && puedeAdministrar && (
          <button style={styles.btn('#48bb78')} onClick={() => ejecutar(finalizarTarea)} disabled={loading}>Finalizar</button>
        )}
        {puedeAdministrar && (
          <button style={styles.btn('#e53e3e')} onClick={() => ejecutar(cancelarTarea)} disabled={loading}>Cancelar</button>
        )}
      </div>
      {error && <p style={{ color: '#e53e3e', marginTop: '0.5rem', fontSize: '0.9rem' }}>{error}</p>}
    </div>
  );
}

const styles = {
  container: { marginTop: '1.5rem', padding: '1rem', background: '#f7fafc', borderRadius: '6px' },
  title: { margin: '0 0 0.75rem', color: '#4a5568' },
  btns: { display: 'flex', flexWrap: 'wrap', gap: '0.5rem' },
  btn: (bg) => ({ padding: '0.5rem 1rem', background: bg, color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '0.9rem' }),
};
