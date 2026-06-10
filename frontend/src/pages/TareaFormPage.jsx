import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getProyectos } from '../api/proyectos';
import { getTarea, crearTarea, editarTarea } from '../api/tareas';

const PRIORIDADES = ['baja', 'media', 'alta', 'critica'];

export default function TareaFormPage() {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState({ proyectoId: '', titulo: '', descripcion: '', responsableId: '', prioridad: 'media', fechaLimite: '' });
  const [proyectos, setProyectos] = useState([]);
  const [integrantes, setIntegrantes] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getProyectos().then(r => setProyectos(r.data)).catch(() => {});
    if (isEditing) {
      getTarea(id).then(r => {
        const t = r.data;
        setForm({ proyectoId: t.proyectoId, titulo: t.titulo, descripcion: t.descripcion, responsableId: t.responsableId, prioridad: t.prioridad, fechaLimite: t.fechaLimite });
      }).catch(() => setError('No se pudo cargar la tarea'));
    }
  }, [id, isEditing]);

  useEffect(() => {
    const proyecto = proyectos.find(p => p.id === form.proyectoId);
    setIntegrantes(proyecto?.integrantesDetalle || []);
    if (!isEditing) setForm(f => ({ ...f, responsableId: '' }));
  }, [form.proyectoId, proyectos, isEditing]);

  function set(key, value) {
    setForm(f => ({ ...f, [key]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const { proyectoId, titulo, descripcion, responsableId, prioridad, fechaLimite } = form;
    if (!proyectoId || !titulo || !descripcion || !responsableId || !prioridad || !fechaLimite) {
      setError('Todos los campos son requeridos');
      return;
    }
    setLoading(true);
    setError('');
    try {
      if (isEditing) {
        await editarTarea(id, { titulo, descripcion, responsableId, prioridad, fechaLimite });
        navigate(`/tareas/${id}`);
      } else {
        const res = await crearTarea(form);
        navigate(`/tareas/${res.data.id}`);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Error al guardar la tarea');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={styles.page}>
      <h2 style={styles.title}>{isEditing ? 'Editar tarea' : 'Nueva tarea'}</h2>
      <div style={styles.card}>
        <form onSubmit={handleSubmit}>
          {!isEditing && (
            <div style={styles.field}>
              <label style={styles.label}>Proyecto *</label>
              <select style={styles.input} value={form.proyectoId} onChange={e => set('proyectoId', e.target.value)}>
                <option value="">Seleccioná un proyecto</option>
                {proyectos.filter(p => p.estado === 'activo').map(p => <option key={p.id} value={p.id}>{p.nombre} ({p.codigo})</option>)}
              </select>
            </div>
          )}
          <div style={styles.field}>
            <label style={styles.label}>Título *</label>
            <input style={styles.input} value={form.titulo} onChange={e => set('titulo', e.target.value)} placeholder="Resumen corto de la tarea" />
          </div>
          <div style={styles.field}>
            <label style={styles.label}>Descripción *</label>
            <textarea style={{ ...styles.input, height: '80px', resize: 'vertical' }} value={form.descripcion} onChange={e => set('descripcion', e.target.value)} placeholder="Detalle del trabajo esperado" />
          </div>
          <div style={styles.row}>
            <div style={styles.field}>
              <label style={styles.label}>Responsable *</label>
              <select style={styles.input} value={form.responsableId} onChange={e => set('responsableId', e.target.value)} disabled={!isEditing && !form.proyectoId}>
                <option value="">Seleccioná un responsable</option>
                {integrantes.map(u => <option key={u.id} value={u.id}>{u.nombre} ({u.rol})</option>)}
              </select>
            </div>
            <div style={styles.field}>
              <label style={styles.label}>Prioridad *</label>
              <select style={styles.input} value={form.prioridad} onChange={e => set('prioridad', e.target.value)}>
                {PRIORIDADES.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
            <div style={styles.field}>
              <label style={styles.label}>Fecha límite *</label>
              <input style={styles.input} type="date" value={form.fechaLimite} onChange={e => set('fechaLimite', e.target.value)} />
            </div>
          </div>
          {error && <div style={styles.error}>{error}</div>}
          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem' }}>
            <button type="submit" style={styles.btnPrimary} disabled={loading}>
              {loading ? 'Guardando...' : isEditing ? 'Guardar cambios' : 'Crear tarea'}
            </button>
            <button type="button" style={styles.btnSecondary} onClick={() => navigate(-1)}>Cancelar</button>
          </div>
        </form>
      </div>
    </div>
  );
}

const styles = {
  page: { padding: '1.5rem', maxWidth: '700px', margin: '0 auto' },
  title: { marginBottom: '1rem', color: '#2d3748' },
  card: { background: '#fff', borderRadius: '8px', padding: '1.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' },
  row: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '0.75rem' },
  field: { marginBottom: '1rem' },
  label: { display: 'block', marginBottom: '0.25rem', color: '#4a5568', fontSize: '0.9rem', fontWeight: '500' },
  input: { width: '100%', padding: '0.5rem', border: '1px solid #cbd5e0', borderRadius: '4px', fontSize: '0.95rem', boxSizing: 'border-box' },
  error: { color: '#e53e3e', background: '#fff5f5', padding: '0.75rem', borderRadius: '4px', marginBottom: '0.5rem' },
  btnPrimary: { padding: '0.6rem 1.25rem', background: '#4299e1', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '0.95rem' },
  btnSecondary: { padding: '0.6rem 1.25rem', background: '#e2e8f0', color: '#4a5568', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '0.95rem' },
};
