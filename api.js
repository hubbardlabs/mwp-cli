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
    getUserBackupInfo: () => request('get', '/v1/user/me/backup'),
    getUserSavedCodeSnippets: () => request('get', '/v1/user/me/saved-code-snippets'),
    getUserBundles: () => request('get', '/v1/user/me/bundles'),
    getUserToolActivation: () => request('get', '/v1/user/me/tool-activation'),
    getUserCloneTemplates: () => request('get', '/v1/user/me/clone-templates'),
    getUserSyncRequest: (syncRequestId) => request('get', `/v1/user/me/sync-request/${syncRequestId}`),
    pollUserEvents: (lastEventId) => request('get', `/v1/user/me/poll?lastEventId=${lastEventId}`),

    // Client endpoints
    getClientReportSettings: (clientId) => request('get', `/v1/client/${clientId}/client-report-settings`),

    // Site endpoints
    getSiteDetails: (siteId) => request('get', `/v1/site/${siteId}`),
    syncSite: (siteId) => request('post', `/v1/site/${siteId}/sync`),
    getSiteBackupDates: (siteId) => request('get', `/v1/site/${siteId}/backup-dates`),
    getSites: () => request('get', '/v1/sites'),
    getSiteSecurityScans: (siteId, page = 1, perPage = 50) => request('get', `/v1/site/${siteId}/security-scans?page=${page}&perPage=${perPage}`),
    getSitePerformanceScans: (siteId, page = 1, perPage = 50) => request('get', `/v1/site/${siteId}/performance-scan?page=${page}&perPage=${perPage}`),
    getSiteMaintenanceStatus: (siteId) => request('get', `/v1/site/${siteId}/maintenance`),
    getSiteServerInfo: (siteId) => request('get', `/v1/site/${siteId}/server`),
    getSiteClientReports: (siteId, limit = 10, page = 1) => request('get', `/v1/site/${siteId}/client-report?limit=${limit}&page=${page}`),
    getSiteSecurityScanDetail: (siteId, scanId, s3_link_param = null) => {
      let endpoint = `/v1/site/${siteId}/security-scans/${scanId}`;
      if (s3_link_param) {
        endpoint += `?s3_link=${encodeURIComponent(s3_link_param)}`;
      }
      return request('get', endpoint);
    },
    updateSiteLastUsedAtManagewp: (siteId) => request('post', `/v2/site/${siteId}/last-used-at/managewp`),
    listSiteFiles: (siteId, data = {}) => request('post', `/v1/site/${siteId}/list-files`, data),
    getSiteBackupsForDate: (siteId, year, month, day) => request('get', `/v1/site/${siteId}/backups?day=${day}&month=${month}&year=${year}`),
    listSiteTables: (siteId) => request('get', `/v1/site/${siteId}/list-tables`),
  };
}