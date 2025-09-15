#!/usr/bin/env node

// index.js
import { Command } from 'commander';
import chalk from 'chalk';
import inquirer from 'inquirer';
import fs from 'fs-extra';
import os from 'os';
import path from 'path';
import { createApiClient } from './api.js';

// --- Configuration ---
const CONFIG_DIR = path.join(os.homedir(), '.mwp-cli');
const CONFIG_FILE = path.join(CONFIG_DIR, 'config.json');

const program = new Command();

// --- Helper Functions ---
async function loadConfig() {
  try {
    const config = await fs.readJson(CONFIG_FILE);
    return config;
  } catch (error) {
    console.error(chalk.red.bold('Configuration not found or is invalid.'));
    console.log(`Please run ${chalk.cyan('mwp configure')} to set up your authentication cookies.`);
    process.exit(1);
  }
}

async function saveConfig(config) {
  await fs.ensureDir(CONFIG_DIR);
  await fs.writeJson(CONFIG_FILE, config, { spaces: 2 });
}

function printResponse(data) {
  if (data) {
    console.log(JSON.stringify(data, null, 2));
  } else {
     console.log(chalk.green('Request successful, but no data was returned.'));
  }
}

// --- CLI Definition ---
program
  .name('mwp')
  .description('A CLI for the unofficial ManageWP API.')
  .version('1.0.0');

// --- Configure Command ---
program
  .command('configure')
  .description('Save your ManageWP authentication cookies.')
  .action(async () => {
    const { cookies } = await inquirer.prompt([
      {
        type: 'password',
        name: 'cookies',
        message: 'Enter your full ManageWP cookie string:',
        mask: '*',
        validate: input => input ? true : 'Cookie string cannot be empty.',
      },
    ]);
    await saveConfig({ cookies });
    console.log(chalk.green.bold('Configuration saved successfully!'));
  });

// --- User Command Group ---
const user = program.command('user').description('Commands for user data.');

user
  .command('me')
  .description('Get current user details.')
  .action(async () => {
    const config = await loadConfig();
    const api = createApiClient(config.cookies);
    const data = await api.getUserMe();
    printResponse(data);
  });
  
user
  .command('static-dashboard')
  .description('Get the static dashboard for the current user.')
  .action(async () => {
    const config = await loadConfig();
    const api = createApiClient(config.cookies);
    const data = await api.getUserStaticDashboard();
    printResponse(data);
  });
  
user
  .command('clients')
  .description("Get the current user's clients.")
  .action(async () => {
    const config = await loadConfig();
    const api = createApiClient(config.cookies);
    const data = await api.getUserClients();
    printResponse(data);
  });

user
  .command('backup-info')
  .description('Get backup settings/info for the current user.')
  .action(async () => {
    const config = await loadConfig();
    const api = createApiClient(config.cookies);
    const data = await api.getUserBackupInfo();
    printResponse(data);
  });

user
  .command('saved-code-snippets')
  .description('Get saved code snippets for the current user.')
  .action(async () => {
    const config = await loadConfig();
    const api = createApiClient(config.cookies);
    const data = await api.getUserSavedCodeSnippets();
    printResponse(data);
  });

user
  .command('bundles')
  .description('Get bundles for the current user.')
  .action(async () => {
    const config = await loadConfig();
    const api = createApiClient(config.cookies);
    const data = await api.getUserBundles();
    printResponse(data);
  });

user
  .command('tool-activation')
  .description('Get tool activation info for the current user.')
  .action(async () => {
    const config = await loadConfig();
    const api = createApiClient(config.cookies);
    const data = await api.getUserToolActivation();
    printResponse(data);
  });

user
  .command('clone-templates')
  .description('Get clone templates for the current user.')
  .action(async () => {
    const config = await loadConfig();
    const api = createApiClient(config.cookies);
    const data = await api.getUserCloneTemplates();
    printResponse(data);
  });

user
  .command('sync-request <sync_request_id>')
  .description('Get details of a specific sync request for the current user.')
  .action(async (sync_request_id) => {
    const config = await loadConfig();
    const api = createApiClient(config.cookies);
    const data = await api.getUserSyncRequest(sync_request_id);
    printResponse(data);
  });

user
  .command('poll-events <last_event_id>')
  .description('Poll for user events.')
  .action(async (last_event_id) => {
    const config = await loadConfig();
    const api = createApiClient(config.cookies);
    const data = await api.pollUserEvents(last_event_id);
    printResponse(data);
  });

// --- Client Command Group ---
const client = program.command('client').description('Commands for specific clients.');

client
  .command('report-settings <client_id>')
  .description('Get client report settings for a specific client.')
  .action(async (client_id) => {
    const config = await loadConfig();
    const api = createApiClient(config.cookies);
    const data = await api.getClientReportSettings(client_id);
    printResponse(data);
  });

// --- Site Command Group ---
const site = program.command('site').description('Commands for specific sites.');

site
  .command('get <siteId>')
  .description('Get details for a specific site.')
  .action(async (siteId) => {
    const config = await loadConfig();
    const api = createApiClient(config.cookies);
    const data = await api.getSiteDetails(siteId);
    printResponse(data);
  });
  
site
  .command('sync <siteId>')
  .description('Trigger a data sync for a specific site.')
  .action(async (siteId) => {
    const config = await loadConfig();
    const api = createApiClient(config.cookies);
    console.log(chalk.yellow(`Triggering sync for site ${siteId}...`));
    const data = await api.syncSite(siteId);
    printResponse(data);
    console.log(chalk.green.bold(`\nSync request sent successfully for site ${siteId}!`));
  });

site
  .command('backup-dates <siteId>')
  .description('Get available backup dates for a site.')
  .action(async (siteId) => {
    const config = await loadConfig();
    const api = createApiClient(config.cookies);
    const data = await api.getSiteBackupDates(siteId);
    printResponse(data);
  });

site
  .command('list')
  .description('Get a list of all sites.')
  .action(async () => {
    const config = await loadConfig();
    const api = createApiClient(config.cookies);
    const data = await api.getSites();
    printResponse(data);
  });

site
  .command('security-scans <siteId>')
  .description('Get security scans for a site.')
  .option('-p, --page <page>', 'Page number', '1')
  .option('--per-page <perPage>', 'Items per page', '50')
  .action(async (siteId, options) => {
    const config = await loadConfig();
    const api = createApiClient(config.cookies);
    const data = await api.getSiteSecurityScans(siteId, options.page, options.perPage);
    printResponse(data);
  });

site
  .command('performance-scans <siteId>')
  .description('Get performance scans for a site.')
  .option('-p, --page <page>', 'Page number', '1')
  .option('--per-page <perPage>', 'Items per page', '50')
  .action(async (siteId, options) => {
    const config = await loadConfig();
    const api = createApiClient(config.cookies);
    const data = await api.getSitePerformanceScans(siteId, options.page, options.perPage);
    printResponse(data);
  });

site
  .command('maintenance-status <siteId>')
  .description('Get maintenance status for a site.')
  .action(async (siteId) => {
    const config = await loadConfig();
    const api = createApiClient(config.cookies);
    const data = await api.getSiteMaintenanceStatus(siteId);
    printResponse(data);
  });

site
  .command('server-info <siteId>')
  .description('Get server info for a site.')
  .action(async (siteId) => {
    const config = await loadConfig();
    const api = createApiClient(config.cookies);
    const data = await api.getSiteServerInfo(siteId);
    printResponse(data);
  });

site
  .command('client-reports <siteId>')
  .description('Get client reports for a site.')
  .option('-l, --limit <limit>', 'Number of reports to retrieve', '10')
  .option('-p, --page <page>', 'Page number', '1')
  .action(async (siteId, options) => {
    const config = await loadConfig();
    const api = createApiClient(config.cookies);
    const data = await api.getSiteClientReports(siteId, options.limit, options.page);
    printResponse(data);
  });

site
  .command('security-scan-detail <siteId> <scanId>')
  .description('Get details of a specific security scan for a site.')
  .option('--s3-link <s3_link_param>', 'S3 link parameter')
  .action(async (siteId, scanId, options) => {
    const config = await loadConfig();
    const api = createApiClient(config.cookies);
    const data = await api.getSiteSecurityScanDetail(siteId, scanId, options.s3Link);
    printResponse(data);
  });

site
  .command('update-last-used <siteId>')
  .description('Update the last used timestamp for a site in ManageWP.')
  .action(async (siteId) => {
    const config = await loadConfig();
    const api = createApiClient(config.cookies);
    const data = await api.updateSiteLastUsedAtManagewp(siteId);
    printResponse(data);
  });

site
  .command('list-files <siteId>')
  .description('List files for a site.')
  .option('--path <path>', 'Path to list files from')
  .action(async (siteId, options) => {
    const config = await loadConfig();
    const api = createApiClient(config.cookies);
    const data = await api.listSiteFiles(siteId, { path: options.path });
    printResponse(data);
  });

site
  .command('backups-for-date <siteId> <year> <month> <day>')
  .description('Get backups for a site for a specific date.')
  .action(async (siteId, year, month, day) => {
    const config = await loadConfig();
    const api = createApiClient(config.cookies);
    const data = await api.getSiteBackupsForDate(siteId, year, month, day);
    printResponse(data);
  });

site
  .command('list-tables <siteId>')
  .description('List tables for a site.')
  .action(async (siteId) => {
    const config = await loadConfig();
    const api = createApiClient(config.cookies);
    const data = await api.listSiteTables(siteId);
    printResponse(data);
  });

program.parse(process.argv);