import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { register as registerApi } from '../api/auth';

export default function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ nombre: '', email: '', password: '', rol: 'colaborador' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.nombre || !form.email || !form.password) {
      setError('Todos los campos son requeridos');
      return;
    }
    if (form.password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await registerApi(form);
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.error || 'Error al registrarse');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2 style={styles.title}>Crear cuenta</h2>
        <form onSubmit={handleSubmit}>
          {['nombre', 'email'].map(f => (
            <div key={f} style={styles.field}>
              <label style={styles.label}>{f.charAt(0).toUpperCase() + f.slice(1)}</label>
              <input style={styles.input} type={f === 'email' ? 'email' : 'text'} value={form[f]} onChange={e => setForm({ ...form, [f]: e.target.value })} />
            </div>
          ))}
          <div style={styles.field}>
            <label style={styles.label}>Contraseña</label>
            <input style={styles.input} type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
          </div>
          <div style={styles.field}>
            <label style={styles.label}>Rol</label>
            <select style={styles.input} value={form.rol} onChange={e => setForm({ ...form, rol: e.target.value })}>
              <option value="colaborador">Colaborador</option>
              <option value="lider">Líder</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          {error && <p style={styles.error}>{error}</p>}
          <button style={styles.btn} type="submit" disabled={loading}>
            {loading ? 'Registrando...' : 'Registrarse'}
          </button>
        </form>
        <p style={{ marginTop: '1rem', textAlign: 'center' }}>
          ¿Ya tenés cuenta? <Link to="/login">Ingresar</Link>
        </p>
      </div>
    </div>
  );
}

const styles = {
  container: { display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', background: '#f0f4f8' },
  card: { background: '#fff', padding: '2rem', borderRadius: '8px', width: '360px', boxShadow: '0 2px 10px rgba(0,0,0,0.1)' },
  title: { textAlign: 'center', marginBottom: '1.5rem', color: '#2d3748' },
  label: { display: 'block', marginBottom: '0.25rem', color: '#4a5568', fontSize: '0.9rem' },
  field: { marginBottom: '1rem' },
  input: { width: '100%', padding: '0.5rem', border: '1px solid #cbd5e0', borderRadius: '4px', fontSize: '1rem', boxSizing: 'border-box' },
  error: { color: '#e53e3e', marginBottom: '0.5rem', fontSize: '0.9rem' },
  btn: { width: '100%', padding: '0.75rem', background: '#48bb78', color: '#fff', border: 'none', borderRadius: '4px', fontSize: '1rem', cursor: 'pointer' },
};
