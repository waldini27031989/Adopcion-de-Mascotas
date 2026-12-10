import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

// jsdom does not implement scrolling.
window.scrollTo = vi.fn();

// Vitest globals are off, so Testing Library cannot register its own cleanup.
afterEach(cleanup);
