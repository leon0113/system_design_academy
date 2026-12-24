import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from './App';

describe('App', () => {
  it('renders the shell with navigation and the home page', async () => {
    render(<App />);
    expect(screen.getByRole('link', { name: /System Design Academy/ })).toBeTruthy();
    expect(await screen.findByRole('heading', { level: 1, name: 'System Design শেখা, শূন্য থেকে' })).toBeTruthy();
    expect(screen.getAllByRole('link', { name: 'Glossary' }).length).toBeGreaterThan(0);
  });
});
