const fs = require('node:fs');
const path = require('node:path');
const { AndroidConfig, withAndroidManifest, withDangerousMod } = require('expo/config-plugins');

const RESOURCE_NAME = 'network_security_config';

// With a network security config present, Android ignores usesCleartextTraffic, so debug variants re-allow it for Metro.
const networkSecurityConfig = (cleartext) => `<?xml version="1.0" encoding="utf-8"?>
<network-security-config>
    <base-config${cleartext ? ' cleartextTrafficPermitted="true"' : ''}>
        <trust-anchors>
            <certificates src="system" />
            <certificates src="user" />
        </trust-anchors>
    </base-config>
</network-security-config>
`;

const SOURCE_SETS = { main: false, debug: true, debugOptimized: true };

function withNetworkSecurityConfigFile(config) {
  return withDangerousMod(config, [
    'android',
    async (config) => {
      for (const [sourceSet, cleartext] of Object.entries(SOURCE_SETS)) {
        const xmlDir = path.join(config.modRequest.platformProjectRoot, `app/src/${sourceSet}/res/xml`);
        fs.mkdirSync(xmlDir, { recursive: true });
        fs.writeFileSync(path.join(xmlDir, `${RESOURCE_NAME}.xml`), networkSecurityConfig(cleartext));
      }
      return config;
    },
  ]);
}

function withNetworkSecurityConfigAttribute(config) {
  return withAndroidManifest(config, (config) => {
    const application = AndroidConfig.Manifest.getMainApplicationOrThrow(config.modResults);
    application.$['android:networkSecurityConfig'] = `@xml/${RESOURCE_NAME}`;
    return config;
  });
}

module.exports = (config) => withNetworkSecurityConfigAttribute(withNetworkSecurityConfigFile(config));
