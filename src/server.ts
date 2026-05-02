import { Server } from 'http';
import app from './app';
import seedSuperAdmin from './app/DB';
import { createEmailWorker } from './app/queue/worker/email-worker';
import getLocalIPAddress from './app/utils/getLocalIpAdd';
import config from './config';

const port = Number(config.port) || 5135;
let workers: {
  email: any;
} = {
  email: null,
};
async function main() {
  try {
    workers.email = createEmailWorker();
    const server: Server = app.listen(port, '0.0.0.0', () => {
      const address = server.address();
      console.log('🚀 Server started successfully!');
      console.log('Server address:', address);
      console.log(`  ➜ Local:   http://localhost:${port}`);
      console.log(`  ➜ Network: http://${getLocalIPAddress()}:${port}`);
      console.log(`  ➜ Available: http://0.0.0.0:${port}`);

      // Test if we can bind to the port by checking the server address
      if (address && typeof address === 'object') {
        console.log(`✅ Server successfully bound to port ${address.port}`);
      }

      console.log('Starting super admin seeding...');
      seedSuperAdmin()
        .then(() => {
          console.log('Super admin seeding completed');
        })
        .catch((err) => {
          console.error('Super admin seeding error:', err);
        });
    });

    server.on('error', (error: any) => {
      console.error('❌ Server error:', error);
      if (error.code === 'EADDRINUSE') {
        console.log(`❌ Port ${port} is already in use`);
      }
      if (error.code === 'EACCES') {
        console.log(`❌ Permission denied for port ${port}`);
      }
    });

    server.on('listening', () => {
      console.log('✅ Server listening event fired');
    });
    const exitHandler = () => {
      if (server) {
        server.close(() => {
          console.log('Server closed!');
        });
      }
      process.exit(1);
    };

    process.on('uncaughtException', (error) => {
      console.error('Uncaught Exception:', error);
      exitHandler();
    });

    process.on('unhandledRejection', (error) => {
      console.error('Unhandled Rejection:', error);
      exitHandler();
    });
  } catch (error) {
    console.error('Error in main function:', error);
    process.exit(1);
  }
}

main().catch((error) => {
  console.error('Fatal error starting application:', error);
  process.exit(1);
});
