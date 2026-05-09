import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// Automatically unmount and clean up DOM after every test to prevent
// stale renders from leaking across test cases.
afterEach(cleanup);
