import React from 'react';
import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import Sidebar from '../../components/sidebar/Sidebar';
import { renderWithProviders } from '../utils/renderWithProviders';

describe('Sidebar HR links', () => {
  it('shows Employees and Reporting Hierarchy for HR permissions', () => {
    renderWithProviders(<Sidebar />, {
      route: '/dashboard',
      permissionValue: {
        permissions: [
          { permission: 'MENU_DASHBOARD' },
          { permission: 'MENU_EMPLOYEES_WORKSPACE' },
          { permission: 'MENU_REPORTING_HIERARCHY' },
        ],
        loadingPerms: false,
      },
    });

    expect(screen.getByText('Employees')).toBeInTheDocument();
    expect(screen.getByText('Reporting Hierarchy')).toBeInTheDocument();
  });
});
