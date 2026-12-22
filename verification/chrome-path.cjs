// The direct CDP checks do not require a Playwright install.
const {existsSync} = require('node:fs');
const {join} = require('node:path');
const env = process.env;
const windows = [env.ProgramFiles, env['ProgramFiles(x86)'], env.LOCALAPPDATA]
  .filter(Boolean).map(dir => join(dir, 'Google', 'Chrome', 'Application', 'chrome.exe'));
module.exports = env.CHROME_BIN || (process.platform === 'win32' ? windows.find(existsSync) || 'chrome.exe' :
  process.platform === 'darwin' ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' : 'google-chrome');
