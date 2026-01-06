import React from 'react';
import { Megaphone } from 'lucide-react';
import EmptyState from '../../../EmptyState';

const AnnouncementsTab: React.FC = () => (
  <EmptyState
    icon={Megaphone}
    title="System Announcements"
    description="Coming soon..."
    variant="minimal"
    iconSize="sm"
  />
);

export default AnnouncementsTab;