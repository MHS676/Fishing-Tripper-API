import nodemailer from 'nodemailer';
import config from '../../config';

type EmailPayload = {
  to: string | string[];
  subject: string;
  html: string;
  user?: string;
  pass?: string;
  cc?: string | string[];
  bcc?: string | string[];
  replyTo?: string;
};

export const sendMail = async ({
  to,
  subject,
  html,
  cc,
  bcc,
  replyTo,
}: EmailPayload) => {
  console.log('🔧 Creating transporter with config:', {
    host: config.email.smtp_host,
    port: config.email.smtp_port,
    user: config.email.smtp_user,
    hasPassword: !!config.email.smtp_pass,
  });

  // Try different configurations
  const transporter = nodemailer.createTransport({
    host: config.email.smtp_host,
    port: parseInt(config.email.smtp_port!),
    //secureConnection: false,
    secure: false, // false for port 587
    auth: {
      user: config.email.smtp_user,
      pass: config.email.smtp_pass,
    },
    tls: {
      rejectUnauthorized: false, // Important for development
      // ciphers: 'SSLv3',
      ciphers: 'TLSv1.2',
    },
    requireTLS: true, // Office365 requires this
    connectionTimeout: 30000, // 30 seconds
    greetingTimeout: 30000, // 30 seconds
    socketTimeout: 30000, // 30 seconds
    logger: config.env === 'development' ? true : false,
    debug: true, // This will show detailed SMTP conversation
  });

  const mailOptions: nodemailer.SendMailOptions = {
    from: `"Fishing Tripper" <${config.email.transport_email}>`,
    to: to,
    subject: subject,
    html: html,
    date: new Date().toUTCString(),
    priority: 'high',
    cc: cc,
    bcc: bcc,
    replyTo: replyTo,
  };

  try {
    console.log('🔐 Verifying SMTP connection...');
    await transporter.verify();
    console.log('✅ SMTP connection verified successfully');

    console.log('📤 Sending email...', {
      to,
      subject,
      from: config.email.transport_email,
    });

    const result = await transporter.sendMail(mailOptions);
    console.log('Message sent: %s', result.messageId);

    console.log('✅ Email sent successfully:', {
      messageId: result.messageId,
      response: result.response,
      accepted: result.accepted,
      rejected: result.rejected,
    });

    return result;
  } catch (error) {
    console.error('❌ Email sending failed with details:', {
      error: error instanceof Error ? error.message : error,
      code: (error as any).code,
      command: (error as any).command,
      response: (error as any).response,
      responseCode: (error as any).responseCode,
      address: config.email.smtp_host,
      port: config.email.smtp_port,
      user: config.email.smtp_user,
    });

    // Re-throw with more context
    throw new Error(
      `Email sending failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
    );
  } finally {
    // Close the transporter
    transporter.close();
  }
};
