// ============================================================
// src/routes/ai.js
// All AI endpoint routes
// ============================================================
const router = require('express').Router()
const ctrl   = require('../controllers/aiController')
const { authenticate } = require('../middleware/auth')
const { body }         = require('express-validator')
const { validate }     = require('../middleware/validate')

// Natural language → task
router.post('/create-task', authenticate,
  [body('description').trim().notEmpty(), validate],
  ctrl.createTaskFromNL
)

// Project health insights
router.post('/insights', authenticate,
  [body('project_id').isInt(), validate],
  ctrl.getInsights
)

// Multi-turn chat
router.post('/chat', authenticate,
  [body('messages').isArray({ min: 1 }), validate],
  ctrl.chat
)

// Auto-generate subtasks
router.post('/subtasks', authenticate,
  [body('title').trim().notEmpty(), validate],
  ctrl.generateSubtasks
)

// Auto-distribute tasks to team
router.post('/distribute', authenticate,
  [body('project_id').isInt(), validate],
  ctrl.distributeTasks
)

// Analyse a document
router.post('/analyse-document', authenticate,
  ctrl.analyseDocument
)

module.exports = router
