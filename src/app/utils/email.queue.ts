// import { Queue } from 'bullmq';
// import IORedis from 'ioredis';

// export const connection = new IORedis('redis://localhost:6379', {
//   maxRetriesPerRequest: null,
// });

// export const emailQueue = new Queue('email', {
//   connection,
//   defaultJobOptions: {
//     attempts: 3,
//     backoff: {
//       type: 'exponential', 
//       delay: 1000,
//     },
//   }
// });

// setInterval(async () => {
//   await emailQueue.clean(1000 * 60 * 60 * 24, 1000, "completed");
// }, 1000 * 60 * 60 * 24); 