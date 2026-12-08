import { useContext } from 'react';
import { PreferencesContext } from '../context/preferencesContext';

export function usePreferences() {
  return useContext(PreferencesContext);
}
