const { Router } = require('express');
const controller = require('../controllers/application.controller');
const validate = require('../middleware/validate');
const validateObjectId = require('../middleware/validateObjectId');
const { protect } = require('../middleware/auth');
const schemas = require('../validators/application.validator');

const router = Router();

router.use(protect);

// Static paths must come before '/:id' so they aren't treated as ids.
router.get('/stats', controller.getStats);
router.get('/follow-ups', controller.getFollowUps);

router
  .route('/')
  .get(validate(schemas.listQuery, 'query'), controller.list)
  .post(validate(schemas.createApplication), controller.create);

router
  .route('/:id')
  .all(validateObjectId('id'))
  .get(controller.getOne)
  .patch(validate(schemas.updateApplication), controller.update)
  .delete(controller.remove);

module.exports = router;
