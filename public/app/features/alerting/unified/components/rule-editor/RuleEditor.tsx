import React, { useState, useEffect } from 'react';
import { useLocation, useHistory } from 'react-router-dom';
import { Tab, TabsBar, TabContent, Alert } from '@grafana/ui';
import { GrafanaTheme2 } from '@grafana/data';
import { useStyles2 } from '@grafana/ui';
import { css } from '@emotion/css';
import { useAlertingAbility } from '../../hooks/useAlertingAbility';

interface RuleEditorProps {
  // Add props as needed
}

enum RuleType {
  Grafana = 'grafana',
  CloudAlerting = 'cloud-alerting',
  CloudRecording = 'cloud-recording',
  DataSourceManaged = 'data-source-managed'
}

interface TabConfig {
  label: string;
  value: RuleType;
  content: React.ReactNode;
}

export function RuleEditor(props: RuleEditorProps) {
  const [activeTab, setActiveTab] = useState<RuleType>(RuleType.Grafana);
  const { canCreateGrafanaRules, canCreateCloudRules, canCreateDataSourceManagedRules, isDataSourceManagedAlertsDisabled } = useAlertingAbility();
  const styles = useStyles2(getStyles);
  const location = useLocation();
  const history = useHistory();

  const tabs: TabConfig[] = [
    {
      label: 'Grafana managed',
      value: RuleType.Grafana,
      content: <div>Grafana managed rule editor content</div>
    },
    {
      label: 'Cloud alerting',
      value: RuleType.CloudAlerting,
      content: <div>Cloud alerting rule editor content</div>
    },
    {
      label: 'Cloud recording',
      value: RuleType.CloudRecording,
      content: <div>Cloud recording rule editor content</div>
    }
  ];

  // Only add Data source-managed tab if not disabled by feature toggle
  if (!isDataSourceManagedAlertsDisabled && canCreateDataSourceManagedRules) {
    tabs.push({
      label: 'Data source-managed',
      value: RuleType.DataSourceManaged,
      content: <div>Data source-managed rule editor content</div>
    });
  }

  // Filter tabs based on permissions
  const availableTabs = tabs.filter(tab => {
    switch (tab.value) {
      case RuleType.Grafana:
        return canCreateGrafanaRules;
      case RuleType.CloudAlerting:
      case RuleType.CloudRecording:
        return canCreateCloudRules;
      case RuleType.DataSourceManaged:
        return canCreateDataSourceManagedRules && !isDataSourceManagedAlertsDisabled;
      default:
        return false;
    }
  });

  // If current active tab is not available, switch to first available tab
  useEffect(() => {
    if (!availableTabs.find(tab => tab.value === activeTab) && availableTabs.length > 0) {
      setActiveTab(availableTabs[0].value);
    }
  }, [activeTab, availableTabs]);

  // Show message if data source-managed was disabled
  const showDataSourceManagedDisabledMessage = isDataSourceManagedAlertsDisabled && activeTab === RuleType.DataSourceManaged;

  return (
    <div className={styles.container}>
      <TabsBar>
        {availableTabs.map(tab => (
          <Tab
            key={tab.value}
            label={tab.label}
            active={activeTab === tab.value}
            onChangeTab={() => setActiveTab(tab.value)}
          />
        ))}
      </TabsBar>
      
      <TabContent>
        {showDataSourceManagedDisabledMessage ? (
          <Alert severity="info" title="Data source-managed rules unavailable">
            Data source-managed alerting rules are currently disabled. Contact your administrator to enable this feature.
          </Alert>
        ) : (
          availableTabs.find(tab => tab.value === activeTab)?.content
        )}
      </TabContent>
    </div>
  );
}

const getStyles = (theme: GrafanaTheme2) => ({
  container: css({
    display: 'flex',
    flexDirection: 'column',
    height: '100%'
  })
});