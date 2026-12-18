module.exports = ({ config }) => {
  const partnerName = process.env.EXPO_PUBLIC_INSIDER_PARTNER;
  if (!partnerName) {
    return config;
  }
  return {
    ...config,
    plugins: config.plugins.map((plugin) =>
      Array.isArray(plugin) && plugin[0] === 'expo-insider-plugin'
        ? [plugin[0], { ...plugin[1], partnerName }]
        : plugin,
    ),
  };
};
