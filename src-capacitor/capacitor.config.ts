import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'org.capacitor.quasar.app',
  appName: 'stefs-app',
  npmClient: 'npm',
  webDir: 'www',
  android: {
    adjustMarginsForEdgeToEdge: 'force',
    zoomEnabled: true,
  },
};

export default config;
