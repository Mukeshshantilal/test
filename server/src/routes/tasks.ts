import { Router } from 'express'
import {
  createTaskHandler,
  deleteTaskHandler,
  listTasks,
  updateTaskStatusHandler,
} from '../controllers/tasksController.js'
import { asyncHandler } from '../middleware/asyncHandler.js'
import { validateCreateTask, validateUpdateStatus } from '../middleware/validateTask.js'

const router = Router()

router.get('/', asyncHandler(listTasks))
router.post('/', validateCreateTask, asyncHandler(createTaskHandler))
router.patch('/:id', validateUpdateStatus, asyncHandler(updateTaskStatusHandler))
router.delete('/:id', asyncHandler(deleteTaskHandler))

export default router
