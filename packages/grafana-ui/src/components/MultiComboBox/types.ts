import { SelectableValue } from '@grafana/data';

export interface MultiComboBoxProps<T = any> {
  options: SelectableValue<T>[] | ((query: string) => Promise<SelectableValue<T>[]>);
  value?: SelectableValue<T>[];
  onChange: (value: SelectableValue<T>[]) => void;
  placeholder?: string;
  disabled?: boolean;
  loading?: boolean;
  loadingMessage?: string;
  debounceDelay?: number;
  noOptionsMessage?: string;
  className?: string;
  'data-testid'?: string;
}

export interface MultiComboBoxState<T = any> {
  isOpen: boolean;
  inputValue: string;
  options: SelectableValue<T>[];
  isLoading: boolean;
  hasInitiallyLoaded: boolean;
}