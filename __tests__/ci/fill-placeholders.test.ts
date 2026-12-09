import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const scriptSource = path.resolve(__dirname, '../../ci/fill-placeholders.js');

let workspace: string;
let appJsonPath: string;

// The script resolves app.json from its own location, so it runs from a copy inside a throwaway workspace.
function createWorkspace(appJson: string): void {
  workspace = fs.mkdtempSync(path.join(os.tmpdir(), 'fill-placeholders-'));
  fs.mkdirSync(path.join(workspace, 'ci'));
  fs.copyFileSync(scriptSource, path.join(workspace, 'ci', 'fill-placeholders.js'));
  appJsonPath = path.join(workspace, 'app.json');
  fs.writeFileSync(appJsonPath, appJson);
}

function runScript(args: string[]) {
  return spawnSync(process.execPath, [path.join(workspace, 'ci', 'fill-placeholders.js'), ...args], {
    encoding: 'utf8',
  });
}

function fixture(extra: string): string {
  return `${JSON.stringify(
    {
      expo: {
        ios: { bundleIdentifier: 'com.example.demo' },
        android: { package: 'com.example.demo', googleServicesFile: './google-services.json' },
        plugins: [['expo-insider-plugin', { partnerName: '{YOUR_PARTNER_NAME}' }]],
        extra: { note: extra },
      },
    },
    null,
    2,
  )}\n`;
}

afterEach(() => {
  fs.rmSync(workspace, { recursive: true, force: true });
});

test('refuses to run without --ci and leaves app.json untouched', () => {
  const original = fixture('none');
  createWorkspace(original);

  const result = runScript([]);

  expect(result.status).toBe(1);
  expect(result.stderr).toContain('run it only in a throwaway CI workspace');
  expect(fs.readFileSync(appJsonPath, 'utf8')).toBe(original);
});

test('fails on an unknown placeholder without rewriting app.json', () => {
  const original = fixture('{YOUR_UNKNOWN}');
  createWorkspace(original);

  const result = runScript(['--ci']);

  expect(result.status).toBe(1);
  expect(result.stderr).toContain('Unhandled placeholders in app.json: {YOUR_UNKNOWN}');
  expect(fs.readFileSync(appJsonPath, 'utf8')).toBe(original);
  expect(fs.existsSync(path.join(workspace, 'google-services.json'))).toBe(false);
});

test('fills the partner placeholder and writes google-services.json for the app package', () => {
  createWorkspace(fixture('none'));

  const result = runScript(['--ci']);

  expect(result.status).toBe(0);
  const appJson = JSON.parse(fs.readFileSync(appJsonPath, 'utf8'));
  expect(appJson.expo.plugins[0][1].partnerName).toBe('cidummypartner');
  const googleServices = JSON.parse(fs.readFileSync(path.join(workspace, 'google-services.json'), 'utf8'));
  expect(googleServices.client[0].client_info.android_client_info.package_name).toBe('com.example.demo');
});
