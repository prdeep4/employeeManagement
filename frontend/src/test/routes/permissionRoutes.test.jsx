import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { screen } from '@testing-library/react';
import AppRoutes from '../../routes/AppRoutes';
import { renderWithProviders } from '../utils/renderWithProviders';

vi.mock('../../pages/credentials/CredentialProvisioning', () => ({ default: () => <div>Credential Provisioning</div> }));
vi.mock('../../pages/masterData/DepartmentsPage', () => ({ default: () => <div>Departments</div> }));
vi.mock('../../pages/masterData/DesignationsPage', () => ({ default: () => <div>Designations</div> }));
vi.mock('../../pages/masterData/ProjectsPage', () => ({ default: () => <div>Projects</div> }));
vi.mock('../../pages/dsr/MyDsrPage', () => ({ default: () => <div>My DSR</div> }));
vi.mock('../../pages/dsr/ApprovalsPage', () => ({ default: () => <div>Approvals</div> }));

describe('Permission routes', () => {
  it('renders approvals route when MENU_APPROVALS is present', async () => {
    renderWithProviders(<AppRoutes />, {
      route: '/approvals',
      permissionValue: { permissions: [{ permission: 'MENU_APPROVALS' }], loadingPerms: false },
    });
    const matches = await screen.findAllByText('Approvals');
    expect(matches.length).toBeGreaterThan(0);
  });

  it('redirects credentials route to unauthorized when MENU_CREDENTIALS missing', async () => {
    renderWithProviders(<AppRoutes />, {
      route: '/credentials',
      permissionValue: { permissions: [], loadingPerms: false },
    });
    expect(await screen.findByText('Unauthorized Access')).toBeInTheDocument();
  });
});
