import { useSelector } from 'react-redux';
import { StoreState } from 'app/types';
import { contextSrv } from 'app/core/services/context_srv';
import { AccessControlAction } from 'app/types/accessControl';
import { config } from '@grafana/runtime';

export interface AlertingAbility {
  canCreateGrafanaRules: boolean;
  canCreateCloudRules: boolean;
  canCreateRecordingRules: boolean;
  canCreateDataSourceManagedRules: boolean;
  canEditRules: boolean;
  canDeleteRules: boolean;
  canViewRules: boolean;
  isDataSourceManagedAlertsDisabled: boolean;
}

export function useAlertingAbility(): AlertingAbility {
  const hasCreateGrafanaRulesPermission = contextSrv.hasPermission(AccessControlAction.AlertingRuleCreate);
  const hasCreateCloudRulesPermission = contextSrv.hasPermission(AccessControlAction.AlertingRuleExternalWrite);
  const hasEditRulesPermission = contextSrv.hasPermission(AccessControlAction.AlertingRuleUpdate);
  const hasDeleteRulesPermission = contextSrv.hasPermission(AccessControlAction.AlertingRuleDelete);
  const hasViewRulesPermission = contextSrv.hasPermission(AccessControlAction.AlertingRuleRead);
  
  const isDataSourceManagedAlertsDisabled = Boolean(config.featureToggles.alertingDisableDMAlerts);

  return {
    canCreateGrafanaRules: hasCreateGrafanaRulesPermission,
    canCreateCloudRules: hasCreateCloudRulesPermission,
    canCreateRecordingRules: hasCreateCloudRulesPermission,
    canCreateDataSourceManagedRules: hasCreateCloudRulesPermission && !isDataSourceManagedAlertsDisabled,
    canEditRules: hasEditRulesPermission,
    canDeleteRules: hasDeleteRulesPermission,
    canViewRules: hasViewRulesPermission,
    isDataSourceManagedAlertsDisabled
  };
}