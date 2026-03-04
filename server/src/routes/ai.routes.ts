import { Router } from 'express';
import { rewriteSection, strategySuggestions } from '../controllers/ai.controller.js';

const router = Router();

router.post('/rewrite-section', rewriteSection);
router.post('/strategy', strategySuggestions);

export default router;
