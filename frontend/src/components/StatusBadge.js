import React from 'react';
import { Chip } from '@mui/material';
import {
  Schedule,
  Autorenew,
  CheckCircleOutline,
  CancelOutlined,
} from '@mui/icons-material';

const STATUS_CONFIG = {
  Pending: {
    bgcolor: '#FEF3C7',
    color: '#92400E',
    borderColor: '#F59E0B',
    icon: <Schedule sx={{ fontSize: 16 }} />,
  },
  'In Progress': {
    bgcolor: '#DBEAFE',
    color: '#1E40AF',
    borderColor: '#3B82F6',
    icon: <Autorenew sx={{ fontSize: 16 }} />,
  },
  Resolved: {
    bgcolor: '#DCFCE7',
    color: '#166534',
    borderColor: '#22C55E',
    icon: <CheckCircleOutline sx={{ fontSize: 16 }} />,
  },
  Rejected: {
    bgcolor: '#FEE2E2',
    color: '#991B1B',
    borderColor: '#EF4444',
    icon: <CancelOutlined sx={{ fontSize: 16 }} />,
  },
};

function StatusBadge({ status, size = 'small' }) {
  const cfg = STATUS_CONFIG[status] || {
    bgcolor: '#F1F5F9',
    color: '#334155',
    borderColor: '#CBD5E1',
    icon: null,
  };

  return (
    <Chip
      icon={cfg.icon}
      label={status || 'Unknown'}
      size={size}
      sx={{
        bgcolor: cfg.bgcolor,
        color: cfg.color,
        border: `1px solid ${cfg.borderColor}`,
        fontWeight: 600,
        '& .MuiChip-icon': { color: cfg.color },
      }}
    />
  );
}

export default StatusBadge;
