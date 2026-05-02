import express from 'express';
import { DocsController } from './docs.controller';

const router = express.Router();

router.get('/api-docs', DocsController.getAPIDocumentation);

export const DocsRoutes = router;