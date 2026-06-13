import Config from 'react-native-config';

/**
 * Configuration for external services.
 * Secrets are stored in environment variables and accessed via react-native-config.
 */
export const ROBOFLOW_CONFIG = {
  API_KEY: Config.ROBOFLOW_API_KEY || '',
  MODEL_ID: 'bottle-zbrfk',
  VERSION: '6',
};
