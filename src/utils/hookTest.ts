/**
 * Hook Testing Utilities
 * Tests for infinite loops and dependency issues
 */

import { useEffect, useRef } from 'react';

/**
 * Hook to detect infinite loops in useEffect
 * @param hookName - Name of the hook being tested
 * @param dependencies - Dependencies array
 */
export function useInfiniteLoopDetector(hookName: string, dependencies: any[] = []) {
  const renderCount = useRef(0);
  const lastDeps = useRef(dependencies);

  renderCount.current += 1;

  useEffect(() => {
    const depsChanged = JSON.stringify(dependencies) !== JSON.stringify(lastDeps.current);
    
    if (renderCount.current > 10 && depsChanged) {
      console.warn(`🚨 Potential infinite loop detected in ${hookName}`);
      console.warn(`Render count: ${renderCount.current}`);
      console.warn('Dependencies changed:', dependencies);
      console.warn('Previous dependencies:', lastDeps.current);
    }

    lastDeps.current = dependencies;
  });

  return renderCount.current;
}

/**
 * Test function to check if dependencies are stable
 * @param hookName - Name of the hook
 * @param deps - Dependencies array
 */
export function testDependencyStability(hookName: string, deps: any[]) {
  const stable = deps.every(dep => 
    typeof dep === 'function' || 
    typeof dep === 'string' || 
    typeof dep === 'number' || 
    typeof dep === 'boolean' ||
    dep === null ||
    dep === undefined
  );

  if (!stable) {
    console.warn(`⚠️ Unstable dependencies detected in ${hookName}:`, deps);
  }

  return stable;
}
