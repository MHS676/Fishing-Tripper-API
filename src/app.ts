import { createBullBoard } from '@bull-board/api';
import { BullMQAdapter } from '@bull-board/api/bullMQAdapter';
import { ExpressAdapter } from '@bull-board/express';
import bodyParser from 'body-parser';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import express, { Application, NextFunction, Request, Response } from 'express';
import session from 'express-session';
import httpStatus from 'http-status';
import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import path from 'path';
import config from './config';
import globalErrorHandler from './app/middlewares/globalErrorHandler';
import { back_endBaseUrl } from './app/utils/baseUrl';
import { webhookHandler } from './app/modules/webHook/webhook.service';
import { emailQueue } from './app/queue/queues/email/email-queue';
import router from './app/routes';
const app: Application = express();

// Serve static files from uploads directory
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

app.post(
  '/api/v1/stripe-webhook',
  bodyParser.raw({ type: 'application/json' }),
  webhookHandler
);

const serverAdapter = new ExpressAdapter();

serverAdapter.setBasePath('/admin/queues');
createBullBoard({
  queues: [new BullMQAdapter(emailQueue)],
  serverAdapter,
});

// Mount the dashboard
app.use('/admin/queues', serverAdapter.getRouter());

app.use(
  session({
    secret: config.secret as string,
    resave: false,
    saveUninitialized: true,
    cookie: {
      secure: false, // Set to true in production with HTTPS
      httpOnly: true, // Prevent client-side JavaScript from accessing the cookie
    },
  })
);

// Initialize Passport
app.use(passport.initialize());
app.use(passport.session());

// Passport serialization
passport.serializeUser((user, done) => done(null, user));
passport.deserializeUser((user, done) => done(null, user as any));

// Google OAuth Strategy
passport.use(
  new GoogleStrategy(
    {
      clientID: config.google_client_id as string,
      clientSecret: config.google_client_secret as string,
      callbackURL: `${back_endBaseUrl}/api/v1/auth/google/callback`,
    },
    (
      accessToken: any,
      refreshToken: any,
      profile: any,
      done: (arg0: null, arg1: any) => any,
    ) => {
      return done(null, profile);
    },
  ),
);

// async function invoice(){
//   const invoice = await stripe.invoices.retrieve("in_1RerSjCJ7JQjNEqYZjb8p4aL");
//   console.log('Invoice details:', invoice);
// }

// async function existPaymentMethodId(){
//   try {
//     const paymentMethod = await stripe.paymentMethods.retrieve("pm_1ResQDCJ7JQjNEqYXpU8DqO3");
//     console.log('Payment method exists:', paymentMethod.id);
//   } catch (error) {
//     console.error('Error retrieving payment method:', error);
//   }
// }

// app.use(cors());

app.use(
  cors({
    origin: [
      'http://localhost:3001',
      'http://localhost:3000',
      // 'https://fishing-tripper.vercel.app',
      // 'https://fishing-tripper.getaccomplished.co',
      // 'http://172.252.13.78:3001',
      // 'http://192.168.100.96:3000',
      // 'https://fishingtripper.com',
      // 'https://test.fishingtripper.com',
      'https://api.fishingtripper.com',
      'https://fishingtripper.com'
    ],
    credentials: true,
  })
);

// Security headers middleware for OAuth popups
app.use((req, res, next) => {
  // Allow OAuth popup windows to communicate properly
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
  res.setHeader('Cross-Origin-Embedder-Policy', 'unsafe-none');
  next();
});

//parser
app.use(express.json());
app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));

app.get('/', (req: Request, res: Response) => {
  res.send({
    Message: 'The fishing tripper server is running. . .',
  });
});

// invoice()
// existPaymentMethodId()

app.use('/api/v1', router);

app.use(globalErrorHandler);

app.use((req: Request, res: Response, next: NextFunction) => {
  res.status(httpStatus.NOT_FOUND).json({
    success: false,
    message: 'API NOT FOUND!',
    error: {
      path: req.originalUrl,
      message: 'Your requested path is not found!',
    },
  });
});

export default app;
