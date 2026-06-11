/** @type {import('expo/config').ExpoConfig} */
module.exports = {
  expo: {
    name: 'KidScope',
    slug: 'kidscope',
    version: '1.0.0',
    orientation: 'portrait',
    icon: './assets/icon.png',
    userInterfaceStyle: 'light',
    scheme: 'kidscope',
    ios: {
      supportsTablet: true,
      bundleIdentifier: 'com.kidscope.app',
      infoPlist: {
        NSAppTransportSecurity: {
          NSAllowsArbitraryLoads: false,
        },
      },
    },
    android: {
      package: 'com.kidscope.app',
      adaptiveIcon: {
        backgroundColor: '#FCF8FF',
        foregroundImage: './assets/android-icon-foreground.png',
        backgroundImage: './assets/android-icon-background.png',
        monochromeImage: './assets/android-icon-monochrome.png',
      },
      predictiveBackGestureEnabled: false,
    },
    web: {
      favicon: './assets/favicon.png',
    },
    plugins: ['expo-secure-store', 'expo-font'],
    extra: {
      eas: {
        projectId: process.env.EAS_PROJECT_ID ?? '',
      },
    },
  },
};
