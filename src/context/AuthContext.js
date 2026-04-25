import React, { createContext, useContext } from 'react';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  // Dummy admin user – no real authentication
  const user = {
    _id: 'dummy_admin_id',
    name: 'Admin User',
    email: 'admin@pos.com',
    role: 'admin'
  };
  const token = null;

  const login = () => {};
  const logout = () => {};
  const register = () => {};

  return (
    <AuthContext.Provider value={{ user, token, login, logout, register }}>
      {children}
    </AuthContext.Provider>
  );
};