import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { usuario, logout, puedeAdministrar } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  const rolColor = { admin: '#9b2c2c', lider: '#276749', colaborador: '#2b6cb0' };

  return (
    <nav style={styles.nav}>
      <div style={styles.left}>
        <Link to="/" style={styles.logo}>Task Manager DDS</Link>
        <Link to="/tareas" style={styles.link}>Tareas</Link>
        {puedeAdministrar && <Link to="/tareas/nueva" style={styles.link}>+ Nueva tarea</Link>}
        {puedeAdministrar && <Link to="/resumen" style={styles.link}>Resumen</Link>}
      </div>
      <div style={styles.right}>
        {usuario && (
          <>
            <span style={{ ...styles.badge, background: rolColor[usuario.rol] || '#718096' }}>{usuario.rol}</span>
            <span style={styles.name}>{usuario.nombre}</span>
            <button style={styles.logout} onClick={handleLogout}>Salir</button>
          </>
        )}
      </div>
    </nav>
  );
}

const styles = {
  nav: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem 1.5rem', background: '#2d3748', color: '#fff' },
  left: { display: 'flex', alignItems: 'center', gap: '1.5rem' },
  logo: { color: '#fff', textDecoration: 'none', fontWeight: 'bold', fontSize: '1.1rem' },
  link: { color: '#e2e8f0', textDecoration: 'none', fontSize: '0.95rem' },
  right: { display: 'flex', alignItems: 'center', gap: '0.75rem' },
  badge: { padding: '0.2rem 0.5rem', borderRadius: '4px', color: '#fff', fontSize: '0.75rem', fontWeight: 'bold', textTransform: 'uppercase' },
  name: { color: '#e2e8f0', fontSize: '0.9rem' },
  logout: { padding: '0.3rem 0.75rem', background: '#e53e3e', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '0.85rem' },
};
