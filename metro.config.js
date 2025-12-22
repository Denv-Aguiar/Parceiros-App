// Learn more https://docs.expo.dev/guides/customizing-metro
const { getDefaultConfig } = require('expo/metro-config');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

// Adiciona suporte para socket.io-client
config.resolver.extraNodeModules = {
  ...config.resolver.extraNodeModules,
  'socket.io-client': require.resolve('socket.io-client'),
};

module.exports = config;
