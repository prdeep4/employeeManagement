import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ApprovalsPage from '../../pages/dsr/ApprovalsPage';
import { renderWithProviders } from '../utils/renderWithProviders';
import dsrService from '../../services/dsrService';
import employeeReportingService from '../../services/employeeReportingService';

vi.mock('../../services/dsrService', () => ({
  default: {
    getByUserId: vi.fn(),
    approve: vi.fn(),
    reject: vi.fn(),
  },
}));

vi.mock('../../services/employeeReportingService', () => ({
  default: {
    getByManagerId: vi.fn(),
  },
}));

describe('ApprovalsPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    employeeReportingService.getByManagerId.mockResolvedValue([{ employee: { id: 7 } }]);
    dsrService.getByUserId.mockResolvedValue([
      { id: 101, status: 'PENDING', workDate: '2026-05-07', taskTitle: 'Task', hoursWorked: 8, user: { firstName: 'Emp', surname: 'One' } },
    ]);
    dsrService.approve.mockResolvedValue({});
  });

  it('approves a pending dsr', async () => {
    renderWithProviders(<ApprovalsPage />);
    const user = userEvent.setup();

    expect(await screen.findByText(/emp one/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /approve/i }));

    expect(dsrService.approve).toHaveBeenCalledWith({ id: 101, remarks: '' });
  });
});
