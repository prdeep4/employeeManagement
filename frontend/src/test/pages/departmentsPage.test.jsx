import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import DepartmentsPage from '../../pages/masterData/DepartmentsPage';
import { renderWithProviders } from '../utils/renderWithProviders';
import departmentService from '../../services/departmentService';

vi.mock('../../services/departmentService', () => ({
  default: {
    getAll: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
  },
}));

describe('DepartmentsPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    departmentService.getAll.mockResolvedValue([]);
  });

  it('hides Create New button when user lacks create permission', async () => {
    renderWithProviders(<DepartmentsPage />, {
      permissionValue: { permissions: [], loadingPerms: false },
    });

    expect(await screen.findByText('Departments')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /create new/i })).not.toBeInTheDocument();
  });

  it('shows Create New button when user has create permission', async () => {
    renderWithProviders(<DepartmentsPage />, {
      permissionValue: { permissions: [{ permission: 'DEPARTMENT_CREATE' }], loadingPerms: false },
    });

    expect(await screen.findByRole('button', { name: /create new/i })).toBeInTheDocument();
  });

  it('opens modal and creates department on save', async () => {
    departmentService.create.mockResolvedValue({ id: 1, departmentName: 'Engineering', departmentCode: 'ENG' });
    renderWithProviders(<DepartmentsPage />, {
      permissionValue: { permissions: [{ permission: 'DEPARTMENT_CREATE' }], loadingPerms: false },
    });

    const user = userEvent.setup();
    await user.click(await screen.findByRole('button', { name: /create new/i }));

    expect(await screen.findByText('Create New Department')).toBeInTheDocument();

    const inputs = screen.getAllByRole('textbox');
    await user.type(inputs[0], 'Engineering');
    await user.type(inputs[1], 'ENG');
    await user.click(screen.getByRole('button', { name: /^save$/i }));

    expect(departmentService.create).toHaveBeenCalledWith(
      expect.objectContaining({ departmentName: 'Engineering', departmentCode: 'ENG' })
    );
  });
});
