import express from 'express';
import passport from 'passport';
import validateRequest from '../../middlewares/validateRequest';
import { front_endBaseUrl } from '../../utils/baseUrl';
import { AuthControllers } from './auth.controller';
import { AuthServices } from './auth.service';
import { authValidation } from './auth.validation';

const router = express.Router();

declare module 'express-session' {
  interface SessionData {
    passport?: {
      user?: any;
    };
  }
}

interface IUserInfo {
  id: string;
  displayName: string;
  provider: string;
  email?: string;
}

router.post(
  '/login',
  validateRequest(authValidation.loginUser),
  AuthControllers.loginUser,
);

router.get(
  '/google',
  passport.authenticate('google', {
    scope: ['profile', 'email'],
    prompt: 'select_account',
  }),
);

router.get(
  '/google/callback',
  passport.authenticate('google', { failureRedirect: '/' }),
  (req, res) => {
    res.redirect('/api/v1/auth/success');
  },
);

router.get('/success', async (req, res) => {
  const user = req.session?.passport?.user;

  if (!user) {
    return res.status(401).send('User not authenticated');
  }

  const givenName = user.name?.givenName;
  const familyName = user.name?.familyName;
  const email = user.emails?.[0]?.value;
  const photo = user.photos?.[0]?.value;

  const token = await AuthServices.userInsertIntoDbFromGoogleLogIn({
    givenName,
    familyName,
    email,
    photo,
  });
  // res.cookie('accessToken', token, { httpOnly: true, secure: false });
  res.redirect(`${front_endBaseUrl}/?token=${token}`);
});

router.get('/google/logout', (req, res, next) => {
  req.session.destroy(() => {
    res.redirect(`${front_endBaseUrl}/`);
  });
});

router.get(
  '/facebook',
  passport.authenticate('facebook', {
    scope: ['public_profile', 'email'],
    authType: 'reauthenticate',
  } as any),
);

router.get(
  '/facebook/callback',
  passport.authenticate('facebook', { failureRedirect: '/' }),
  (req, res) => {
    // console.log('request:- ',req)
    res.redirect('/api/v1/auth/facebook/success');
  },
);

router.get('/facebook/success', (req, res) => {
  if (!req.session.passport?.user) {
    return res.redirect('/auth/facebook/error');
  }

  const userInfo: IUserInfo = {
    id: req.session.passport.user.id,
    displayName: req.session.passport.user.displayName,
    provider: req.session.passport.user.provider,
    email: req.session.passport.user.emails?.[0]?.value,
  };

  // console.log('facebook userinfo:- ', userInfo)
  res.redirect('/');
});

router.get('/facebook/logout', (req, res, next) => {
  try {
    req.session.destroy(err => {
      if (err) {
        // console.error('Error destroying session:', err);
        return res.status(500).send({ message: 'Failed to sign out fb user' });
      }
      // console.log('session destroyed.');
      res.render('auth');
    });
  } catch (err) {
    res.status(400).send({ message: 'Failed to sign out fb user' });
  }
});

router.post('/forget-password', AuthControllers.sendEmailWithToken);

router.get('/verify', AuthControllers.verify);

router.post('/reset-password', AuthControllers.resetPassword);

router.post('/test-mail', AuthControllers.sendEmail);

export const AuthRouters = router;
