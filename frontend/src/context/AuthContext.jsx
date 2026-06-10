import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = localStorage.getItem('token');
    const u = localStorage.getItem('usuario');
    if (t && u) {
      setToken(t);
      setUsuario(JSON.parse(u));
    }
    setLoading(false);
  }, []);

  function login(tokenRecibido, usuarioRecibido) {
    localStorage.setItem('token', tokenRecibido);
    localStorage.setItem('usuario', JSON.stringify(usuarioRecibido));
    setToken(tokenRecibido);
    setUsuario(usuarioRecibido);
  }

  function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    setToken(null);
    setUsuario(null);
  }

  const esAdmin = usuario?.rol === 'admin';
  const esLider = usuario?.rol === 'lider';
  const puedeAdministrar = esAdmin || esLider;

  return (
    <AuthContext.Provider value={{ usuario, token, login, logout, loading, esAdmin, esLider, puedeAdministrar }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
