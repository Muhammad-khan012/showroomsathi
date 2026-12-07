import dotenv from 'dotenv';
import path from 'path';

// Load test environment FIRST (before anything else imports env).
// This forces tests to run against showroomsathi_test, NOT the dev database.
dotenv.config({ path: path.resolve(__dirname, '..', '.env.test'), override: true });
