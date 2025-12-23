import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';

interface UseTabStateOptions {
  defaultTab: string;
  localStorageKey?: string;
  queryParamKey?: string;
  validTabs?: string[]; // Optional validation
}

/**
 * Custom hook for managing tab state with URL persistence and localStorage fallback
 * 
 * @param options Configuration options
 * @returns [activeTab, setActiveTab] tuple
 */
export function useTabState<T extends string = string>({
  defaultTab,
  localStorageKey,
  queryParamKey = 'tab',
  validTabs,
}: UseTabStateOptions): [T, (tab: T) => void] {
  const [searchParams, setSearchParams] = useSearchParams();
  
  // Get initial tab from URL, localStorage, or default
  const getInitialTab = (): T => {
    // 1. Check URL query param first
    const urlTab = searchParams.get(queryParamKey);
    if (urlTab && (!validTabs || validTabs.includes(urlTab))) {
      return urlTab as T;
    }
    
    // 2. Fallback to localStorage
    if (localStorageKey) {
      const storedTab = localStorage.getItem(localStorageKey);
      if (storedTab && (!validTabs || validTabs.includes(storedTab))) {
        return storedTab as T;
      }
    }
    
    // 3. Use default
    return defaultTab as T;
  };

  const [activeTab, setActiveTabState] = useState<T>(getInitialTab);

  // Sync with URL changes (e.g., browser back/forward)
  useEffect(() => {
    const urlTab = searchParams.get(queryParamKey);
    if (urlTab && urlTab !== activeTab && (!validTabs || validTabs.includes(urlTab))) {
      setActiveTabState(urlTab as T);
      // Also update localStorage
      if (localStorageKey) {
        localStorage.setItem(localStorageKey, urlTab);
      }
    }
  }, [searchParams, queryParamKey, validTabs, localStorageKey]);

  const setActiveTab = (tab: T) => {
    setActiveTabState(tab);
    
    // Update URL query param
    const newParams = new URLSearchParams(searchParams);
    newParams.set(queryParamKey, tab);
    setSearchParams(newParams, { replace: true });
    
    // Update localStorage as fallback
    if (localStorageKey) {
      localStorage.setItem(localStorageKey, tab);
    }
  };

  return [activeTab, setActiveTab];
}


