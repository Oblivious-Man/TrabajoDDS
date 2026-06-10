import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { login as loginApi } from '../api/auth';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.email || !form.password) {
      setError('Email y contraseña son requeridos');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await loginApi(form);
      login(res.data.token, res.data.usuario);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error || 'Error al iniciar sesión');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1 style={styles.title}>Task Manager DDS</h1>
        <h2 style={styles.subtitle}>Iniciar Sesión</h2>
        <form onSubmit={handleSubmit}>
          <div style={styles.field}>
            <label>Email</label>
            <input style={styles.input} type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="usuario@dds.com" />
          </div>
          <div style={styles.field}>
            <label>Contraseña</label>
            <input style={styles.input} type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} placeholder="••••••••" />
          </div>
          {error && <p style={styles.error}>{error}</p>}
          <button style={styles.btn} type="submit" disabled={loading}>
            {loading ? 'Ingresando...' : 'Ingresar'}
          </button>
        </form>
        <p style={{ marginTop: '1rem', textAlign: 'center' }}>
          ¿No tenés cuenta? <Link to="/register">Registrate</Link>
        </p>
        <div style={styles.hint}>
          <strong>Usuarios de prueba:</strong><br />
          Admin: ana@dds.com / admin123<br />
          Líder: luis@dds.com / lider123<br />
          Colaborador: mica@dds.com / colab123
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: { display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', background: '#f0f4f8' },
  card: { background: '#fff', padding: '2rem', borderRadius: '8px', width: '360px', boxShadow: '0 2px 10px rgba(0,0,0,0.1)' },
  title: { textAlign: 'center', marginBottom: '0.25rem', color: '#2d3748' },
  subtitle: { textAlign: 'center', marginBottom: '1.5rem', color: '#4a5568', fontWeight: 'normal', fontSize: '1.1rem' },
  field: { marginBottom: '1rem' },
  input: { width: '100%', padding: '0.5rem', border: '1px solid #cbd5e0', borderRadius: '4px', fontSize: '1rem', boxSizing: 'border-box' },
  error: { color: '#e53e3e', marginBottom: '0.5rem', fontSize: '0.9rem' },
  btn: { width: '100%', padding: '0.75rem', background: '#4299e1', color: '#fff', border: 'none', borderRadius: '4px', fontSize: '1rem', cursor: 'pointer' },
  hint: { marginTop: '1rem', background: '#ebf8ff', padding: '0.75rem', borderRadius: '4px', fontSize: '0.8rem', color: '#2b6cb0' },
};
