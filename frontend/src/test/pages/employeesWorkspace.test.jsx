import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import EmployeesWorkspace from '../../pages/hr/EmployeesWorkspace';
import { renderWithProviders } from '../utils/renderWithProviders';

vi.mock('../../services/userService', () => ({
  default: {
    getAllUsers: vi.fn(async () => [
      { id: 1, firstName: 'John', surname: 'Doe', emailId: 'john@test.com', role: 'Employee' },
      { id: 2, firstName: 'Jane', surname: 'Roe', emailId: 'jane@test.com', role: 'Employee' },
    ]),
  },
}));

vi.mock('../../services/departmentService', () => ({ default: { getAll: vi.fn(async () => []) } }));
vi.mock('../../services/designationService', () => ({ default: { getAll: vi.fn(async () => []) } }));
vi.mock('../../services/projectService', () => ({ default: { getAll: vi.fn(async () => []) } }));
vi.mock('../../services/presentDetailService', () => ({ default: { getByUserId: vi.fn(async () => ({})), create: vi.fn(), update: vi.fn() } }));
vi.mock('../../services/personalDetailService', () => ({ default: { getByUserId: vi.fn(async () => ({})), create: vi.fn(), update: vi.fn() } }));
vi.mock('../../services/educationService', () => ({ default: { getByUserId: vi.fn(async () => []), create: vi.fn(), update: vi.fn(), remove: vi.fn() } }));
vi.mock('../../services/previousWorkExperienceService', () => ({ default: { getByUserId: vi.fn(async () => []), create: vi.fn(), update: vi.fn(), remove: vi.fn() } }));
vi.mock('../../services/dsrService', () => ({ default: { getByUserId: vi.fn(async () => []), create: vi.fn(), update: vi.fn(), remove: vi.fn() } }));

describe('EmployeesWorkspace', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders and switches tabs', async () => {
    renderWithProviders(<EmployeesWorkspace />);
    expect(await screen.findByText('Employees Workspace')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Personal' }));
    expect(screen.getByText('Personal Details')).toBeInTheDocument();
  });
});
