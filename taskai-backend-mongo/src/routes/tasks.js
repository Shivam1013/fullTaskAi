// ============================================================
// src/routes/tasks.js
// ============================================================
const router = require('express').Router()
const ctrl   = require('../controllers/tasksController')
const { authenticate }           = require('../middleware/auth')
const { validateTask, validateId } = require('../middleware/validate')
const { body } = require('express-validator')
const { validate } = require('../middleware/validate')

router.get ('/',                authenticate, ctrl.getAll)
router.post('/',                authenticate, validateTask, ctrl.create)
router.get ('/:id',             authenticate, validateId,   ctrl.getOne)
router.put ('/:id',             authenticate, validateId,   ctrl.update)
router.delete('/:id',           authenticate, validateId,   ctrl.remove)
router.put ('/:id/move',        authenticate, validateId,   ctrl.move)
// Subtasks
router.post('/:id/subtasks',    authenticate, [body('title').trim().notEmpty(), validate], ctrl.addSubtask)
router.put ('/:id/subtasks/:sid', authenticate, ctrl.toggleSubtask)
// Comments
router.post('/:id/comments',   authenticate, [body('text').trim().notEmpty(), validate], ctrl.addComment)

module.exports = router


// ============================================================
// src/routes/team.js — saved to a separate file below
// ============================================================
