'use strict';

module.exports = {
   clearMocks: true,
   setupFilesAfterEnv: ['<rootDir>/tests/js/bootstrap.js'],
   testEnvironment: 'jsdom',
   testMatch: ['<rootDir>/tests/js/**/*.test.js'],
};
