import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { screen } from '@testing-library/react';
import AppRoutes from '../../routes/AppRoutes';
import { renderWithProviders } from '../utils/renderWithProviders';

// Keep route tests focused on routing/permissions, not page internals.
vi.mock('../../pages/hr/EmployeesWorkspace', () => ({ default: () => <div>Employees Workspace</div> }));
vi.mock('../../pages/hr/ReportingHierarchy', () => ({ default: () => <div>Reporting Hierarchy</div> }));

describe('HR routes', () => {
  it('renders employees workspace for HR permission', async () => {
    renderWithProviders(<AppRoutes />, {
      route: '/employees',
      permissionValue: {
        permissions: [{ permission: 'MENU_EMPLOYEES_WORKSPACE' }],
        loadingPerms: false,
      },
    });
    expect(await screen.findByText('Employees Workspace')).toBeInTheDocument();
  });

  it('redirects to unauthorized when hierarchy permission is absent', async () => {
    renderWithProviders(<AppRoutes />, {
      route: '/reporting-hierarchy',
      permissionValue: {
        permissions: [],
        loadingPerms: false,
      },
    });
    expect(await screen.findByText('Unauthorized Access')).toBeInTheDocument();
  });
});
