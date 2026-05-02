import config from '../../config';

// The frontend base URL is used for redirecting users after actions like login or password reset
export const front_endBaseUrl =
  config.env !== 'production'
    ? config.base_url_client
    : config.prod_base_url_client;

// The backend base URL is used for API calls from the frontend
export const back_endBaseUrl =
  config.env !== 'production'
    ? config.base_url_server
    : config.prod_base_url_server;
