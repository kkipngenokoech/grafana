import React, { useState } from 'react';
import { Button, Dropdown, Menu, MenuItem, Icon } from '@grafana/ui';
import { GrafanaTheme2 } from '@grafana/data';
import { useStyles2 } from '@grafana/ui';
import { css } from '@emotion/css';
import { useAlertingAbility } from '../../hooks/useAlertingAbility';

interface RulesListProps {
  // Add props as needed
}

export function RulesList(props: RulesListProps) {
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);
  const { canCreateGrafanaRules, canCreateCloudRules, canCreateDataSourceManagedRules, isDataSourceManagedAlertsDisabled } = useAlertingAbility();
  const styles = useStyles2(getStyles);

  const handleNewGrafanaRule = () => {
    // Navigate to new Grafana rule creation
    console.log('Creating new Grafana rule');
    setIsMoreMenuOpen(false);
  };

  const handleNewCloudAlertingRule = () => {
    // Navigate to new cloud alerting rule creation
    console.log('Creating new cloud alerting rule');
    setIsMoreMenuOpen(false);
  };

  const handleNewCloudRecordingRule = () => {
    // Navigate to new cloud recording rule creation
    console.log('Creating new cloud recording rule');
    setIsMoreMenuOpen(false);
  };

  const handleNewDataSourceRecordingRule = () => {
    // Navigate to new data source recording rule creation
    console.log('Creating new data source recording rule');
    setIsMoreMenuOpen(false);
  };

  const createMenuItems = () => {
    const items: React.ReactNode[] = [];

    if (canCreateGrafanaRules) {
      items.push(
        <MenuItem
          key="grafana-rule"
          label="New Grafana managed rule"
          icon="plus"
          onClick={handleNewGrafanaRule}
        />
      );
    }

    if (canCreateCloudRules) {
      items.push(
        <MenuItem
          key="cloud-alerting-rule"
          label="New Cloud alerting rule"
          icon="plus"
          onClick={handleNewCloudAlertingRule}
        />
      );
      
      items.push(
        <MenuItem
          key="cloud-recording-rule"
          label="New Cloud recording rule"
          icon="plus"
          onClick={handleNewCloudRecordingRule}
        />
      );
    }

    // Only show data source recording rule option if not disabled by feature toggle
    if (canCreateDataSourceManagedRules && !isDataSourceManagedAlertsDisabled) {
      items.push(
        <MenuItem
          key="data-source-recording-rule"
          label="New Data source recording rule"
          icon="plus"
          onClick={handleNewDataSourceRecordingRule}
        />
      );
    }

    return items;
  };

  const menuItems = createMenuItems();
  const hasCreatePermissions = menuItems.length > 0;

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h2>Alert Rules</h2>
        <div className={styles.actions}>
          {hasCreatePermissions && (
            <Dropdown
              overlay={
                <Menu>
                  {menuItems}
                </Menu>
              }
              placement="bottom-end"
              onVisibleChange={setIsMoreMenuOpen}
            >
              <Button variant="primary" icon="plus">
                New rule
                <Icon name={isMoreMenuOpen ? 'angle-up' : 'angle-down'} />
              </Button>
            </Dropdown>
          )}
        </div>
      </div>
      
      <div className={styles.content}>
        {/* Rules list content goes here */}
        <div>Rules list will be displayed here</div>
      </div>
    </div>
  );
}

const getStyles = (theme: GrafanaTheme2) => ({
  container: css({
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    padding: theme.spacing(2)
  }),
  header: css({
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing(2)
  }),
  actions: css({
    display: 'flex',
    gap: theme.spacing(1)
  }),
  content: css({
    flex: 1,
    overflow: 'auto'
  })
});