import React from 'react';

const STATUS_MAP = {
  DRAFT:    { bg: 'secondary', label: 'Draft' },
  PENDING:  { bg: 'warning text-dark', label: 'Pending' },
  APPROVED: { bg: 'success', label: 'Approved' },
  REJECTED: { bg: 'danger', label: 'Rejected' },
};

const DsrStatusBadge = ({ status }) => {
  const config = STATUS_MAP[status] || { bg: 'secondary', label: status };
  return (
    <span className={`badge bg-${config.bg}`}>{config.label}</span>
  );
};

export default DsrStatusBadge;
