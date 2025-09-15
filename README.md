# mwp-cli

## API Client

The `api.js` file provides a convenient way to interact with the ManageWP API.

### `createApiClient(cookies)`

Creates an API client instance with pre-configured headers.

**Parameters:**

*   `cookies` (string): The full cookie string for authentication.

**Returns:**

*   `object`: An object with methods for each API endpoint.

**Example:**

```javascript
import { createApiClient } from './api.js';

const cookies = '...'; // Your authentication cookies
const apiClient = createApiClient(cookies);

const user = await apiClient.getUserMe();
console.log(user);

const sites = await apiClient.getSites();
console.log(sites);
```

## Authentication

To use the API client, you need to provide your ManageWP authentication cookies. Here's how to get them:

1.  Log in to your ManageWP account in your browser.
2.  Open the developer tools (usually by pressing F12 or right-clicking and selecting "Inspect").
3.  Go to the "Network" tab.
4.  Filter for requests to `orion.managewp.com`.
5.  Click on any request to `orion.managewp.com`.
6.  In the "Headers" tab, find the "Request Headers" section.
7.  Copy the entire value of the `Cookie` header.
8.  This is the cookie string you need to pass to the `createApiClient` function.

## Commands

### `mwp configure`

Save your ManageWP authentication cookies.

### `mwp user`

*   `me`: Get current user details.
*   `clients`: Get the current user's clients.
*   `backup-info`: Get backup settings/info for the current user.
*   `saved-code-snippets`: Get saved code snippets for the current user.
*   `bundles`: Get bundles for the current user.
*   `tool-activation`: Get tool activation info for the current user.
*   `clone-templates`: Get clone templates for the current user.
*   `sync-request <sync_request_id>`: Get details of a specific sync request for the current user.
*   `poll-events <last_event_id>`: Poll for user events.

### `mwp client`

*   `report-settings <client_id>`: Get client report settings for a specific client.

### `mwp site`

*   `list`: Get a list of all sites.
*   `get <siteId>`: Get details for a specific site.
*   `sync <siteId>`: Trigger a data sync for a specific site.
*   `backup-dates <siteId>`: Get available backup dates for a site.
*   `security-scans <siteId>`: Get security scans for a site.
*   `performance-scans <siteId>`: Get performance scans for a site.
*   `maintenance-status <siteId>`: Get maintenance status for a site.
*   `server-info <siteId>`: Get server info for a site.
*   `client-reports <siteId>`: Get client reports for a site.
*   `security-scan-detail <siteId> <scanId>`: Get details of a specific security scan for a site.
*   `update-last-used <siteId>`: Update the last used timestamp for a site in ManageWP.
*   `list-files <siteId>`: List files for a site.
*   `backups-for-date <siteId> <year> <month> <day>`: Get backups for a site for a specific date.
*   `list-tables <siteId>`: List tables for a site.

## API Methods

The following methods are available on the API client instance:

### User Endpoints

*   `getUserMe()`: Retrieves the authenticated user's details.
*   `getUserClients()`: Retrieves the authenticated user's clients.
*   `getUserStaticDashboard()`: Retrieves the authenticated user's static dashboard.
*   `getUserBackupInfo()`: Retrieves backup settings/info for the current user.
*   `getUserSavedCodeSnippets()`: Retrieves saved code snippets for the current user.
*   `getUserBundles()`: Retrieves bundles for the current user.
*   `getUserToolActivation()`: Retrieves tool activation info for the current user.
*   `getUserCloneTemplates()`: Retrieves clone templates for the current user.
*   `getUserSyncRequest(syncRequestId)`: Retrieves details of a specific sync request for the current user.
*   `pollUserEvents(lastEventId)`: Polls for user events.

### Client Endpoints

*   `getClientReportSettings(clientId)`: Retrieves client report settings for a specific client.

### Site Endpoints

*   `getSites()`: Retrieves all sites.
*   `getSiteDetails(siteId)`: Retrieves details for a specific site.
*   `syncSite(siteId)`: Syncs a specific site.
*   `getSiteBackupDates(siteId)`: Retrieves backup dates for a specific site.
*   `getSiteSecurityScans(siteId, page, perPage)`: Retrieves security scans for a site.
*   `getSitePerformanceScans(siteId, page, perPage)`: Retrieves performance scans for a site.
*   `getSiteMaintenanceStatus(siteId)`: Retrieves maintenance status for a site.
*   `getSiteServerInfo(siteId)`: Retrieves server info for a site.
*   `getSiteClientReports(siteId, limit, page)`: Retrieves client reports for a site.
*   `getSiteSecurityScanDetail(siteId, scanId, s3_link_param)`: Retrieves details of a specific security scan for a site.
*   `updateSiteLastUsedAtManagewp(siteId)`: Updates the last used timestamp for a site in ManageWP.
*   `listSiteFiles(siteId, data)`: Lists files for a site.
*   `getSiteBackupsForDate(siteId, year, month, day)`: Retrieves backups for a site for a specific date.
*   `listSiteTables(siteId)`: Lists tables for a site.