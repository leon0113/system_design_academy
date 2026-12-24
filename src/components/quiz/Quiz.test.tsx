import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { QuizQuestion } from '@/lib/content-types';
import { Quiz } from './Quiz';

const questions: QuizQuestion[] = [
  {
    id: 'q1',
    question: 'কোনটা horizontal scaling?',
    options: [
      { text: 'আরও server যোগ করা', correct: true, explanation: 'একাধিক machine-এ load ভাগ হয়।' },
      { text: 'বড় CPU লাগানো', correct: false, explanation: 'এটা vertical scaling।' },
    ],
  },
];

describe('Quiz', () => {
  it('shows every explanation after checking and reports the result', () => {
    const onAnswer = vi.fn();
    render(<Quiz lessonId="x" questions={questions} onAnswer={onAnswer} />);
    expect(screen.queryByText('এটা vertical scaling।')).toBeNull();
    fireEvent.click(screen.getByLabelText('বড় CPU লাগানো'));
    fireEvent.click(screen.getByRole('button', { name: 'উত্তর মেলাও' }));
    expect(onAnswer).toHaveBeenCalledWith('q1', false);
    expect(screen.getByText('এটা vertical scaling।')).toBeTruthy();
    expect(screen.getByText('একাধিক machine-এ load ভাগ হয়।')).toBeTruthy();
    expect(screen.getByText(/১টার মধ্যে 0টা ঠিক|1টার মধ্যে 0টা ঠিক/)).toBeTruthy();
  });
});
