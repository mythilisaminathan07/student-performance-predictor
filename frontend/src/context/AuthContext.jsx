import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [student, setStudent] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    const storedStudent = localStorage.getItem('student');

    if (storedToken && storedStudent) {
      try {
        setToken(storedToken);
        setStudent(JSON.parse(storedStudent));
      } catch (err) {
        console.error('Failed to parse student session:', err);
        localStorage.removeItem('token');
        localStorage.removeItem('student');
      }
    }
    setLoading(false);
  }, []);

  const login = (newToken, studentData) => {
    localStorage.setItem('token', newToken);
    localStorage.setItem('student', JSON.stringify(studentData));
    setToken(newToken);
    setStudent(studentData);
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('student');
    setToken(null);
    setStudent(null);
  };

  return (
    <AuthContext.Provider value={{ student, token, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
