import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { screen } from '@testing-library/react';
import ReportingHierarchy from '../../pages/hr/ReportingHierarchy';
import { renderWithProviders } from '../utils/renderWithProviders';

vi.mock('../../services/userService', () => ({
  default: {
    getAllUsers: vi.fn(async () => [
      { id: 1, firstName: 'Manager', surname: 'One', emailId: 'm1@test.com' },
      { id: 2, firstName: 'Employee', surname: 'Two', emailId: 'e2@test.com' },
    ]),
  },
}));

vi.mock('../../services/employeeReportingService', () => ({
  default: {
    getByManagerId: vi.fn(async () => []),
    remove: vi.fn(async () => ({})),
    create: vi.fn(async () => ({})),
  },
}));

describe('ReportingHierarchy', () => {
  it('shows reporting hierarchy page title', async () => {
    renderWithProviders(<ReportingHierarchy />);
    expect(await screen.findByText('Reporting Hierarchy')).toBeInTheDocument();
  });
});
