import ora, { type Ora } from 'ora';
import type { SpinnerColor } from '../types/index.js';

export function createSpinner(text: string, color: SpinnerColor = 'blue'): Ora {
  const spinner = ora({ text });
  spinner.color = color;
  return spinner;
}
