import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div style={{ textAlign: 'center', padding: '4rem' }}>
      <h1 style={{ fontSize: '4rem', color: '#e2e8f0' }}>404</h1>
      <p style={{ color: '#718096' }}>Página no encontrada</p>
      <Link to="/" style={{ color: '#4299e1' }}>Volver al inicio</Link>
    </div>
  );
}
