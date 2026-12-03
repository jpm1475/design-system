import { forwardRef } from 'react';
import type { ReactNode } from 'react';
import { Flag } from './Flag';
import type { FlagProps } from './Flag';

// Internal: used by the generated files in ./flags. Not exported from the package.
export function createFlag(displayName: string, artwork: ReactNode) {
  const Component = forwardRef<SVGSVGElement, FlagProps>((props, ref) => (
    <Flag ref={ref} {...props}>
      {artwork}
    </Flag>
  ));
  Component.displayName = displayName;
  return Component;
}
