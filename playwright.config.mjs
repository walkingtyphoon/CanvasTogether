import {defineConfig} from '@playwright/test';
export default defineConfig({testDir:'tests/browser',timeout:30000,workers:1,use:{headless:true,viewport:{width:1440,height:900},launchOptions:process.env.CTC_CHROME_PATH?{executablePath:process.env.CTC_CHROME_PATH}:{}},reporter:'list',outputDir:'test-results'});
