import packageJson from '../package.json';

// ----------------------------------------------------------------------

export type ConfigValue = {
  appName: string;
  appVersion: string;
};

// Default config - will be overridden by settings context
export const CONFIG: ConfigValue = {
  appName: 'Hospital Management System',
  appVersion: packageJson.version,
};
