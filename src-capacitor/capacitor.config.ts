import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'org.capacitor.stefsquasar.app',
  appName: 'stefswebapp',
  npmClient: 'npm',
  webDir: 'www',
  android: {
    adjustMarginsForEdgeToEdge: 'force',
    zoomEnabled: true,
  },
};

export default config;
