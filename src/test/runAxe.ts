import { axe } from 'vitest-axe';
import type { AxeResults } from 'axe-core';

/**
 * Run axe-core on a mounted component as it would appear in a page.
 * Design-system primitives are not landmarks; wrapping them in <main>
 * mirrors real usage and keeps the page-level `region` rule meaningful.
 */
export async function runAxe(element: Element): Promise<AxeResults> {
  const fixture = document.createElement('div');
  const landmark = document.createElement('main');
  landmark.append(element.cloneNode(true));
  fixture.append(landmark);
  return axe(fixture);
}
