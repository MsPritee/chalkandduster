import React from 'react';
import { Upload } from 'lucide-react';
import EmptyState from '../../../EmptyState';

const ResourcesTab: React.FC = () => (
  <EmptyState
    icon={Upload}
    title="Global Resources"
    description="Coming soon..."
    variant="minimal"
    iconSize="sm"
  />
);

export default ResourcesTab;