import Constants from 'expo-constants';

const insiderPlugin = Constants.expoConfig?.plugins?.find(
  (plugin) => Array.isArray(plugin) && plugin[0] === 'expo-insider-plugin',
);

// Read from the app config so JavaScript and the native build use the same partner.
export const INSIDER_PARTNER: string =
  (Array.isArray(insiderPlugin) && insiderPlugin[1]?.partnerName) || '{YOUR_PARTNER_NAME}';
