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
  .command('clients')
  .description("Get the current user's clients.")
  .action(async () => {
    const config = await loadConfig();
    const api = createApiClient(config.cookies);
    const data = await api.getUserClients();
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

program.parse(process.argv);