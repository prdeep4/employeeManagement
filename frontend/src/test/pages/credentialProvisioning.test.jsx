import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import CredentialProvisioning from '../../pages/credentials/CredentialProvisioning';
import { renderWithProviders } from '../utils/renderWithProviders';
import credentialService from '../../services/credentialService';
import userService from '../../services/userService';

vi.mock('../../services/credentialService', () => ({
  default: { createCredentials: vi.fn() },
}));
vi.mock('../../services/userService', () => ({
  default: { getAllUsers: vi.fn() },
}));

describe('CredentialProvisioning', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    userService.getAllUsers.mockResolvedValue([
      { id: 7, firstName: 'John', surname: 'Doe', emailId: 'john@ems.com', role: 'EMPLOYEE' },
    ]);
  });

  it('renders page with Create Credentials button', async () => {
    renderWithProviders(<CredentialProvisioning />);
    expect(await screen.findByRole('button', { name: /create credentials/i })).toBeInTheDocument();
  });

  it('opens modal on button click', async () => {
    renderWithProviders(<CredentialProvisioning />);
    const user = userEvent.setup();
    await user.click(await screen.findByRole('button', { name: /create credentials/i }));
    expect(await screen.findByText('Create Credentials for User')).toBeInTheDocument();
  });

  it('submits correct payload after selecting user and entering password', async () => {
    credentialService.createCredentials.mockResolvedValue({ userId: 7, email: 'john@ems.com' });
    renderWithProviders(<CredentialProvisioning />);
    const user = userEvent.setup();

    await user.click(await screen.findByRole('button', { name: /create credentials/i }));
    await user.selectOptions(await screen.findByLabelText(/select user/i), '7');
    await user.type(screen.getByLabelText(/password/i), 'password123');
    await user.click(screen.getByRole('button', { name: /^save$/i }));

    expect(credentialService.createCredentials).toHaveBeenCalledWith({ userId: 7, password: 'password123' });
    expect(await screen.findByText(/credentials created successfully/i)).toBeInTheDocument();
  });
});
