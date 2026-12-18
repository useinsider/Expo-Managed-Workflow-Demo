import appJson from '../app.json';

const appConfig = require('../app.config.js');

const insiderPlugin = (config: { plugins: unknown[] }) =>
  config.plugins.find((plugin) => Array.isArray(plugin) && plugin[0] === 'expo-insider-plugin') as [
    string,
    { partnerName: string; appGroup: string },
  ];

afterEach(() => {
  delete process.env.EXPO_PUBLIC_INSIDER_PARTNER;
});

test('keeps app.json unchanged when EXPO_PUBLIC_INSIDER_PARTNER is not set or empty', () => {
  expect(appConfig({ config: appJson.expo })).toBe(appJson.expo);

  process.env.EXPO_PUBLIC_INSIDER_PARTNER = '';
  expect(appConfig({ config: appJson.expo })).toBe(appJson.expo);
});

test('sets the expo-insider-plugin partner from EXPO_PUBLIC_INSIDER_PARTNER', () => {
  process.env.EXPO_PUBLIC_INSIDER_PARTNER = 'examplepartner';

  const [, options] = insiderPlugin(appConfig({ config: appJson.expo }));

  expect(options.partnerName).toBe('examplepartner');
  expect(options.appGroup).toBe('group.com.useinsider.mobile-ios');
});
