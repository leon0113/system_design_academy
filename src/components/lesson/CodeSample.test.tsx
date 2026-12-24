import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { useSettings } from '@/store/settings';
import { CodeSample } from './CodeSample';

describe('CodeSample', () => {
  beforeEach(() => useSettings.setState({ codeLanguage: 'node' }));
  afterEach(cleanup);

  it('switches every sample between Node.js and Python and keeps the choice', () => {
    render(
      <>
        <CodeSample title="A" code="console.log('a')" python={{ code: "print('a')", note: 'python note' }}>why</CodeSample>
        <CodeSample title="B" code="console.log('b')" python={{ code: "print('b')" }}>why</CodeSample>
      </>,
    );
    expect(screen.getByText("console.log('a')", { exact: false })).toBeTruthy();
    expect(screen.queryByText('python note')).toBeNull();
    fireEvent.click(screen.getAllByRole('tab', { name: 'Python (FastAPI)' })[0]!);
    expect(useSettings.getState().codeLanguage).toBe('python');
    expect(screen.getByText("print('a')", { exact: false })).toBeTruthy();
    expect(screen.getByText("print('b')", { exact: false })).toBeTruthy();
    expect(screen.getByText('python note')).toBeTruthy();
  });

  it('shows no tabs when there is only one version', () => {
    render(<CodeSample title="C" code="ls">why</CodeSample>);
    expect(screen.queryByRole('tab')).toBeNull();
  });
});
