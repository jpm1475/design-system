import { forwardRef } from 'react';
import type { ReactNode } from 'react';
import { Icon } from './Icon';
import type { IconProps } from './Icon';

// Internal: used by the generated files in ./icons. Not exported from the package.
export function createIcon(displayName: string, artwork: ReactNode) {
  const Component = forwardRef<SVGSVGElement, IconProps>((props, ref) => (
    <Icon ref={ref} {...props}>
      {artwork}
    </Icon>
  ));
  Component.displayName = displayName;
  return Component;
}
