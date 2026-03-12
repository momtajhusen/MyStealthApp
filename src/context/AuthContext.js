import React from 'react';

export const AuthContext = React.createContext({
  authState: null,
  setAuthState: () => {},
  refreshAuthState: async () => {},
});

