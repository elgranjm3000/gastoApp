import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.tuempresa.gastosapp',
  appName: 'GastosApp',
  webDir: 'dist',
  
  server: {
    androidScheme: 'https',
    iosScheme: 'https'
  },

  plugins: {
    CapacitorSQLite: {
      iosDatabaseLocation: 'Library/CapacitorDatabase',
      iosIsEncryption: false,
      iosKeychainPrefix: 'gastos-app',
      iosBiometric: {
        biometricAuth: false,
        biometricTitle: 'Autenticación'
      },
      androidIsEncryption: false,
      androidBiometric: {
        biometricAuth: false,
        biometricTitle: 'Autenticación',
        biometricSubTitle: 'Ingresa con tu huella'
      }
    },
    SplashScreen: {
      launchShowDuration: 2000,
      backgroundColor: '#1a365d',
      showSpinner: false
    }
  },

  android: {
    allowMixedContent: true
  },

  ios: {
    contentInset: 'automatic'
  }
};

export default config;