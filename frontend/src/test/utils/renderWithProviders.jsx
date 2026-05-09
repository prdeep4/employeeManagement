import React from 'react';
import { MemoryRouter } from 'react-router-dom';
import { render } from '@testing-library/react';
import { AuthContext } from '../../context/AuthContext';
import { PermissionContext } from '../../context/PermissionContext';

export const renderWithProviders = (
  ui,
  {
    route = '/',
    authValue = { isAuth: true, loading: false, user: { userId: 1 }, loginUser: () => {}, logoutUser: () => {} },
    permissionValue = { permissions: [], loadingPerms: false },
  } = {}
) =>
  render(
    <AuthContext.Provider value={authValue}>
      <PermissionContext.Provider value={permissionValue}>
        <MemoryRouter initialEntries={[route]}>{ui}</MemoryRouter>
      </PermissionContext.Provider>
    </AuthContext.Provider>
  );
