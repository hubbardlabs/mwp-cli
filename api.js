// api.js
import axios from 'axios';
import chalk from 'chalk';

const API_BASE_URL = 'https://orion.managewp.com/api/';

/**
 * Creates an API client instance with pre-configured headers.
 * @param {string} cookies The full cookie string for authentication.
 * @returns {object} An object with methods for each API endpoint.
 */
export function createApiClient(cookies) {
  if (!cookies) {
    throw new Error("Authentication cookies are missing. Please run 'mwp configure'.");
  }

  const client = axios.create({
    baseURL: API_BASE_URL,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Accept': 'application/json',
      'Cookie': cookies,
    },
    timeout: 30000,
  });

  // --- API Methods ---

  // Generic request handler with error formatting
  const request = async (method, endpoint, data = null) => {
    try {
      const config = { method, url: endpoint };
      if (data) config.data = data;
      const response = await client(config);
      return response.data;
    } catch (error) {
      if (error.response) {
        console.error(chalk.red.bold(`\nAPI Error: ${error.response.status} ${error.response.statusText}`));
        console.error(chalk.red(`Endpoint: ${method.toUpperCase()} ${error.config.url}`));
        console.error(chalk.red('Response:'), error.response.data);
      } else if (error.request) {
        console.error(chalk.red.bold('\nNetwork Error: Could not connect to the API.'));
        console.error(error.message);
      } else {
        console.error(chalk.red.bold('\nAn unexpected error occurred.'));
        console.error(error.message);
      }
      process.exit(1);
    }
  };

  return {
    // User endpoints
    getUserMe: () => request('get', '/v1/user/me'),
    getUserClients: () => request('get', '/v1/user/me/clients'),
    getUserStaticDashboard: () => request('get', '/v1/user/me/static-dashboard'),

    // Site endpoints
    getSiteDetails: (siteId) => request('get', `/v1/site/${siteId}`),
    syncSite: (siteId) => request('post', `/v1/site/${siteId}/sync`),
    getSiteBackupDates: (siteId) => request('get', `/v1/site/${siteId}/backup-dates`),
  };
}