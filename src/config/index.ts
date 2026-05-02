import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.join(process.cwd(), '.env') });

export default {
  env: process.env.NODE_ENV,
  port: process.env.PORT,
  admin_mail: process.env.ADMIN_MAIL,
  admin_pass: process.env.ADMIN_PASS,
  default_oauth_pass: process.env.OAUTH_DEFAULT_PASS,
  secret: process.env.SECRET,

  super_admin_password: process.env.SUPER_ADMIN_PASSWORD,
  bcrypt_salt_rounds: process.env.BCRYPT_SALT_ROUNDS,
  mail: process.env.MAIL,
  mail_password: process.env.MAIL_PASS,

  base_url_server: process.env.BASE_URL_SERVER,
  prod_base_url_server: process.env.PROD_BASE_URL_SERVER,

  base_url_client: process.env.BASE_URL_CLIENT,
  prod_base_url_client: process.env.PROD_BASE_URL_CLIENT,
  redis_password: process.env.REDIS_PASSWORD,
  email: {
    smtp_host: process.env.SMTP_HOST,
    smtp_port: process.env.SMTP_PORT,
    smtp_user: process.env.SMTP_USER,
    smtp_pass: process.env.SMTP_PASS,
    transport_email: process.env.TRANSPORT_EMAIL,
  },
  stripe: {
    public_key: process.env.STRIPE_PUBLIC_KEY,
    secret_key: process.env.STRIPE_SECRET_KEY,
    webhook_secret_dev: process.env.WEBHOOK_SECRET_DEV,
    webhook_secret_prod: process.env.WEBHOOK_SECRET_PROD,
  },
  jwt: {
    access_secret: process.env.JWT_ACCESS_SECRET,
    access_expires_in: process.env.JWT_ACCESS_EXPIRES_IN,
    refresh_secret: process.env.JWT_REFRESH_SECRET,
    refresh_expires_in: process.env.JWT_REFRESH_EXPIRES_IN,
    reset_password_secret: process.env.JWT_RESET_PASSWORD_SECRET,
    reset_password_expires_in: process.env.JWT_RESET_PASSWORD_EXPIRES_IN,
    password_reset_secret: process.env.JWT_PASSWORD_RESET_SECRET,
    password_reset_expires_in: process.env.JWT_PASSWORD_RESET_EXPIRES_IN,
  },

  redis: {
    redis_url: process.env.REDIS_URL,
    redis_port: process.env.REDIS_PORT,
    redis_password: process.env.REDIS_PASSWORD,
  },

  google_client_id: process.env.GOOGLE_CLIENT_ID,
  google_client_secret: process.env.GOOGLE_CLIENT_SECRET,

  facebook_client_id: process.env.FACEBOOK_CLIENT_ID,
  facebook_client_secret: process.env.FACEBOOK_CLIENT_SECRET,
};
