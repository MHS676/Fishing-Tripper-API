// import { Worker } from 'bullmq';
// import { connection } from './email.queue';
// import { sendEmailProcess } from './sendEmailProcess';

// export const worker = new Worker('email', async job => {
//   const { to, subject, html } = job.data;
//   const user ={
//     email: to
//   }
//   await sendEmailProcess(user, subject, html);
// }, { connection: connection });