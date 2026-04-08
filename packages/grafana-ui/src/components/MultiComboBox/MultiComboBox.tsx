import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { SelectableValue } from '@grafana/data';
import { useDebounce } from '../../utils/useDebounce';
import { MultiComboBoxProps, MultiComboBoxState } from './types';
import { Icon } from '../Icon/Icon';
import { Input } from '../Input/Input';
import { Spinner } from '../Spinner/Spinner';
import { css, cx } from '@emotion/css';
import { GrafanaTheme2 } from '@grafana/data';
import { useStyles2 } from '../../themes';

const getStyles = (theme: GrafanaTheme2) => ({
  container: css`
    position: relative;
    width: 100%;
  `,
  input: css`
    width: 100%;
  `,
  dropdown: css`
    position: absolute;
    top: 100%;
    left: 0;
    right: 0;
    z-index: 1000;
    background: ${theme.colors.background.primary};
    border: 1px solid ${theme.colors.border.medium};
    border-radius: ${theme.shape.radius.default};
    box-shadow: ${theme.shadows.z2};
    max-height: 200px;
    overflow-y: auto;
  `,
  option: css`
    padding: ${theme.spacing(1)};
    cursor: pointer;
    &:hover {
      background: ${theme.colors.background.secondary};
    }
  `,
  selectedOption: css`
    background: ${theme.colors.primary.main};
    color: ${theme.colors.primary.contrastText};
  `,
  noOptions: css`
    padding: ${theme.spacing(1)};
    color: ${theme.colors.text.secondary};
    font-style: italic;
  `,
  selectedValues: css`
    display: flex;
    flex-wrap: wrap;
    gap: ${theme.spacing(0.5)};
    margin-bottom: ${theme.spacing(1)};
  `,
  selectedValue: css`
    background: ${theme.colors.primary.main};
    color: ${theme.colors.primary.contrastText};
    padding: ${theme.spacing(0.5, 1)};
    border-radius: ${theme.shape.radius.default};
    display: flex;
    align-items: center;
    gap: ${theme.spacing(0.5)};
    font-size: ${theme.typography.bodySmall.fontSize};
  `,
  removeButton: css`
    cursor: pointer;
    &:hover {
      opacity: 0.7;
    }
  `,
  loadingContainer: css`
    display: flex;
    align-items: center;
    gap: ${theme.spacing(1)};
    padding: ${theme.spacing(1)};
  `
});

export function MultiComboBox<T = any>(props: MultiComboBoxProps<T>) {
  const {
    options: optionsProp,
    value = [],
    onChange,
    placeholder = 'Select options...',
    disabled = false,
    loading = false,
    loadingMessage = 'Loading...',
    debounceDelay = 300,
    noOptionsMessage = 'No options found',
    className,
    'data-testid': dataTestId
  } = props;

  const styles = useStyles2(getStyles);
  
  const [state, setState] = useState<MultiComboBoxState<T>>({
    isOpen: false,
    inputValue: '',
    options: [],
    isLoading: false,
    hasInitiallyLoaded: false
  });

  const debouncedInputValue = useDebounce(state.inputValue, debounceDelay);

  const isOptionsFunction = typeof optionsProp === 'function';
  const staticOptions = Array.isArray(optionsProp) ? optionsProp : [];

  const loadOptions = useCallback(async (query: string) => {
    if (!isOptionsFunction) {
      return;
    }

    setState(prev => ({ ...prev, isLoading: true }));
    
    try {
      const newOptions = await optionsProp(query);
      setState(prev => ({ 
        ...prev, 
        options: newOptions, 
        isLoading: false,
        hasInitiallyLoaded: true
      }));
    } catch (error) {
      setState(prev => ({ 
        ...prev, 
        options: [], 
        isLoading: false,
        hasInitiallyLoaded: true
      }));
    }
  }, [optionsProp, isOptionsFunction]);

  useEffect(() => {
    if (isOptionsFunction) {
      loadOptions(debouncedInputValue);
    } else {
      setState(prev => ({ 
        ...prev, 
        options: staticOptions,
        hasInitiallyLoaded: true
      }));
    }
  }, [debouncedInputValue, loadOptions, isOptionsFunction, staticOptions]);

  const filteredOptions = useMemo(() => {
    if (isOptionsFunction) {
      return state.options;
    }
    
    return staticOptions.filter(option => {
      const label = option.label || String(option.value);
      return label.toLowerCase().includes(state.inputValue.toLowerCase());
    });
  }, [state.options, staticOptions, state.inputValue, isOptionsFunction]);

  const availableOptions = useMemo(() => {
    const selectedValues = value.map(v => v.value);
    return filteredOptions.filter(option => !selectedValues.includes(option.value));
  }, [filteredOptions, value]);

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setState(prev => ({ ...prev, inputValue: event.target.value, isOpen: true }));
  };

  const handleOptionSelect = (option: SelectableValue<T>) => {
    const newValue = [...value, option];
    onChange(newValue);
    setState(prev => ({ ...prev, inputValue: '', isOpen: false }));
  };

  const handleRemoveValue = (valueToRemove: SelectableValue<T>) => {
    const newValue = value.filter(v => v.value !== valueToRemove.value);
    onChange(newValue);
  };

  const handleInputFocus = () => {
    setState(prev => ({ ...prev, isOpen: true }));
  };

  const handleInputBlur = () => {
    setTimeout(() => {
      setState(prev => ({ ...prev, isOpen: false }));
    }, 200);
  };

  const showLoadingMessage = state.isLoading && !state.hasInitiallyLoaded;
  const showNoOptions = !state.isLoading && state.hasInitiallyLoaded && availableOptions.length === 0;

  return (
    <div className={cx(styles.container, className)} data-testid={dataTestId}>
      {value.length > 0 && (
        <div className={styles.selectedValues}>
          {value.map((selectedValue, index) => (
            <div key={`${selectedValue.value}-${index}`} className={styles.selectedValue}>
              <span>{selectedValue.label || String(selectedValue.value)}</span>
              <Icon
                name="times"
                size="sm"
                className={styles.removeButton}
                onClick={() => handleRemoveValue(selectedValue)}
              />
            </div>
          ))}
        </div>
      )}
      
      <Input
        className={styles.input}
        value={state.inputValue}
        onChange={handleInputChange}
        onFocus={handleInputFocus}
        onBlur={handleInputBlur}
        placeholder={placeholder}
        disabled={disabled || loading}
        suffix={loading || state.isLoading ? <Spinner size={16} /> : undefined}
      />
      
      {state.isOpen && (
        <div className={styles.dropdown}>
          {showLoadingMessage && (
            <div className={styles.loadingContainer}>
              <Spinner size={16} />
              <span>{loadingMessage}</span>
            </div>
          )}
          
          {showNoOptions && (
            <div className={styles.noOptions}>{noOptionsMessage}</div>
          )}
          
          {!state.isLoading && availableOptions.map((option, index) => (
            <div
              key={`${option.value}-${index}`}
              className={styles.option}
              onClick={() => handleOptionSelect(option)}
            >
              {option.label || String(option.value)}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}