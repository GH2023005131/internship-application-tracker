// Load .env before any test module runs
require('dotenv').config({ path: require('path').resolve(__dirname, '.env') });

// Mark environment as test so rate limiters and other guards can skip
process.env.NODE_ENV = 'test';

const { MONGODB_URI, TEST_MONGODB_URI } = process.env;

if (!TEST_MONGODB_URI) {
  throw new Error(
    'TEST_MONGODB_URI is not set. Add it to server/.env before running tests.'
  );
}

if (TEST_MONGODB_URI === MONGODB_URI) {
  throw new Error(
    'TEST_MONGODB_URI must not equal MONGODB_URI. ' +
    'Tests wipe collections — use a separate database.'
  );
}
