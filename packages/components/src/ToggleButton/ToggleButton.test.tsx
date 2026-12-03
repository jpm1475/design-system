import { createRef, useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { describe, expect, it, vi } from 'vitest';
import { ToggleButton } from './ToggleButton';
import type { ToggleButtonOption } from './ToggleButton';

const options: ToggleButtonOption[] = [
  { value: 'day', label: 'Day' },
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
];

describe('ToggleButton', () => {
  it('renders a radiogroup named by the label, with one radio per option', () => {
    render(<ToggleButton label="Time range" options={options} />);
    const group = screen.getByRole('radiogroup', { name: 'Time range' });
    expect(group.tagName).toBe('DIV');
    const radios = screen.getAllByRole('radio');
    expect(radios).toHaveLength(3);
    expect(screen.getByRole('radio', { name: 'Day' })).toHaveAttribute('value', 'day');
    expect(screen.getByRole('radio', { name: 'Week' })).toHaveAttribute('value', 'week');
    expect(screen.getByRole('radio', { name: 'Month' })).toHaveAttribute('value', 'month');
    radios.forEach((radio) => expect(group).toContainElement(radio));
  });

  it('renders size as a data attribute with md by default', () => {
    const { rerender } = render(<ToggleButton label="Time range" options={options} />);
    const group = screen.getByRole('radiogroup');
    expect(group).toHaveAttribute('data-size', 'md');
    rerender(<ToggleButton label="Time range" options={options} size="xs" />);
    expect(group).toHaveAttribute('data-size', 'xs');
  });

  it('selects the first enabled option by default', () => {
    const { unmount } = render(<ToggleButton label="Time range" options={options} />);
    expect(screen.getByRole('radio', { name: 'Day' })).toBeChecked();
    unmount();

    render(
      <ToggleButton
        label="Time range"
        options={[{ ...options[0], disabled: true }, options[1], options[2]]}
      />,
    );
    expect(screen.getByRole('radio', { name: 'Day' })).not.toBeChecked();
    expect(screen.getByRole('radio', { name: 'Week' })).toBeChecked();
  });

  it('selects defaultValue and updates on click when uncontrolled', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <ToggleButton
        label="Time range"
        options={options}
        defaultValue="month"
        onValueChange={onValueChange}
      />,
    );
    expect(screen.getByRole('radio', { name: 'Month' })).toBeChecked();

    await user.click(screen.getByText('Week'));
    expect(screen.getByRole('radio', { name: 'Week' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Month' })).not.toBeChecked();
    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect(onValueChange).toHaveBeenCalledWith('week');
  });

  it('follows the value prop when controlled', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { rerender } = render(
      <ToggleButton
        label="Time range"
        options={options}
        value="week"
        onValueChange={onValueChange}
      />,
    );
    expect(screen.getByRole('radio', { name: 'Week' })).toBeChecked();

    // The selection does not move until the parent passes the new value.
    await user.click(screen.getByText('Month'));
    expect(onValueChange).toHaveBeenCalledWith('month');
    expect(screen.getByRole('radio', { name: 'Week' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Month' })).not.toBeChecked();

    rerender(
      <ToggleButton
        label="Time range"
        options={options}
        value="month"
        onValueChange={onValueChange}
      />,
    );
    expect(screen.getByRole('radio', { name: 'Month' })).toBeChecked();
  });

  it('works as a controlled component with state', async () => {
    const user = userEvent.setup();
    function Controlled() {
      const [value, setValue] = useState('day');
      return (
        <>
          <ToggleButton
            label="Time range"
            options={options}
            value={value}
            onValueChange={setValue}
          />
          <output>{value}</output>
        </>
      );
    }
    render(<Controlled />);
    await user.click(screen.getByText('Month'));
    expect(screen.getByRole('radio', { name: 'Month' })).toBeChecked();
    expect(screen.getByRole('status')).toHaveTextContent('month');
  });

  it('is one Tab stop that lands on the selected option', async () => {
    const user = userEvent.setup();
    render(
      <>
        <button type="button">Before</button>
        <ToggleButton label="Time range" options={options} defaultValue="week" />
        <button type="button">After</button>
      </>,
    );
    await user.click(screen.getByRole('button', { name: 'Before' }));
    await user.tab();
    expect(screen.getByRole('radio', { name: 'Week' })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole('button', { name: 'After' })).toHaveFocus();
  });

  it('moves and selects with arrow keys, skipping disabled options', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <ToggleButton
        label="Time range"
        options={[options[0], { ...options[1], disabled: true }, options[2]]}
        onValueChange={onValueChange}
      />,
    );
    const day = screen.getByRole('radio', { name: 'Day' });
    const month = screen.getByRole('radio', { name: 'Month' });

    await user.tab();
    expect(day).toHaveFocus();
    await user.keyboard('{ArrowRight}');
    expect(month).toHaveFocus();
    expect(month).toBeChecked();
    expect(onValueChange).toHaveBeenLastCalledWith('month');

    await user.keyboard('{ArrowLeft}');
    expect(day).toHaveFocus();
    expect(day).toBeChecked();
    expect(onValueChange).toHaveBeenLastCalledWith('day');

    await user.keyboard('{ArrowDown}');
    expect(month).toBeChecked();
    await user.keyboard('{ArrowUp}');
    expect(day).toBeChecked();
    expect(onValueChange).toHaveBeenCalledTimes(4);
  });

  it('blocks selection when the group is disabled', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <ToggleButton label="Time range" options={options} disabled onValueChange={onValueChange} />,
    );
    expect(screen.getByRole('radiogroup')).toHaveAttribute('aria-disabled', 'true');
    screen.getAllByRole('radio').forEach((radio) => expect(radio).toBeDisabled());
    expect(screen.getByRole('radio', { name: 'Day' })).toBeChecked();

    await user.click(screen.getByText('Week'));
    await user.tab();
    expect(document.body).toHaveFocus();
    expect(screen.getByRole('radio', { name: 'Week' })).not.toBeChecked();
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('shares one name across the radios, generated or given, and submits the value', () => {
    const { unmount } = render(<ToggleButton label="Time range" options={options} />);
    const generated = screen.getAllByRole('radio').map((radio) => radio.getAttribute('name'));
    expect(generated[0]).toBeTruthy();
    expect(new Set(generated).size).toBe(1);
    unmount();

    render(
      <form data-testid="form">
        <ToggleButton label="Time range" options={options} name="range" defaultValue="week" />
      </form>,
    );
    screen.getAllByRole('radio').forEach((radio) => expect(radio).toHaveAttribute('name', 'range'));
    const data = new FormData(screen.getByTestId('form') as HTMLFormElement);
    expect(data.get('range')).toBe('week');
  });

  it('merges className onto the root and passes native props through', () => {
    render(<ToggleButton label="Time range" options={options} className="custom" id="range" />);
    const group = screen.getByRole('radiogroup');
    expect(group).toHaveClass('custom');
    expect(group.className.split(' ').length).toBeGreaterThan(1);
    expect(group).toHaveAttribute('id', 'range');
  });

  it('forwards its ref to the root element', () => {
    const ref = createRef<HTMLDivElement>();
    render(<ToggleButton ref={ref} label="Time range" options={options} />);
    expect(ref.current).toBeInstanceOf(HTMLDivElement);
    expect(ref.current).toBe(screen.getByRole('radiogroup'));
  });

  it('has no axe violations', async () => {
    const { container } = render(
      <div>
        <ToggleButton label="Time range" options={options} />
        <ToggleButton
          label="View"
          size="xs"
          options={[
            { value: 'list', label: 'List' },
            { value: 'grid', label: 'Grid', disabled: true },
          ]}
        />
        <ToggleButton label="Units" size="xl" options={options} disabled />
      </div>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
