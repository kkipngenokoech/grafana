import React, { useState } from 'react';
import { css } from '@emotion/css';
import { GrafanaTheme2 } from '@grafana/data';
import { useStyles2, Icon, Button } from '@grafana/ui';
import { DashboardViewItem } from '../types';
import { DashboardCard } from './DashboardCard';

interface RecentlyViewedSectionProps {
  dashboards: DashboardViewItem[];
  onDashboardClick?: (dashboard: DashboardViewItem) => void;
}

export const RecentlyViewedSection = ({ dashboards, onDashboardClick }: RecentlyViewedSectionProps) => {
  const [isExpanded, setIsExpanded] = useState(true);
  const styles = useStyles2(getStyles);

  const toggleExpanded = () => {
    setIsExpanded(!isExpanded);
  };

  if (!dashboards || dashboards.length === 0) {
    return null;
  }

  return (
    <div className={styles.section}>
      <div className={styles.header}>
        <Button
          variant="secondary"
          fill="text"
          size="sm"
          onClick={toggleExpanded}
          className={styles.toggleButton}
        >
          <Icon
            name={isExpanded ? 'angle-down' : 'angle-right'}
            size="md"
            className={styles.icon}
            onClick={toggleExpanded}
          />
        </Button>
        <h3 className={styles.title} onClick={toggleExpanded}>
          Recently viewed
        </h3>
      </div>
      {isExpanded && (
        <div className={styles.content}>
          <div className={styles.grid}>
            {dashboards.map((dashboard) => (
              <DashboardCard
                key={dashboard.uid}
                dashboard={dashboard}
                onClick={() => onDashboardClick?.(dashboard)}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const getStyles = (theme: GrafanaTheme2) => ({
  section: css({
    marginBottom: theme.spacing(3),
  }),
  header: css({
    display: 'flex',
    alignItems: 'center',
    marginBottom: theme.spacing(2),
    cursor: 'pointer',
  }),
  toggleButton: css({
    background: 'transparent',
    border: 'none',
    padding: 0,
    marginRight: theme.spacing(1),
    cursor: 'pointer',
    '&:hover': {
      background: 'transparent',
    },
  }),
  icon: css({
    cursor: 'pointer',
    color: theme.colors.text.secondary,
    '&:hover': {
      color: theme.colors.text.primary,
    },
  }),
  title: css({
    margin: 0,
    fontSize: theme.typography.h4.fontSize,
    fontWeight: theme.typography.h4.fontWeight,
    color: theme.colors.text.primary,
    cursor: 'pointer',
    '&:hover': {
      color: theme.colors.text.link,
    },
  }),
  content: css({
    marginTop: theme.spacing(2),
  }),
  grid: css({
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    gap: theme.spacing(2),
  }),
});
