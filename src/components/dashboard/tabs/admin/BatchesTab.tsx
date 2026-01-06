import React from 'react';
import { GraduationCap } from 'lucide-react';
import { Batch } from '../../../../types/entities';
import EmptyState from '../../../EmptyState';

interface BatchesTabProps {
  batches: Batch[];
}

const BatchesTab: React.FC<BatchesTabProps> = ({ batches }) => (
  <EmptyState
    icon={GraduationCap}
    title="Batches Management"
    description={`Coming soon... (${batches.length} batches)`}
    variant="minimal"
    iconSize="sm"
  />
);

export default BatchesTab;