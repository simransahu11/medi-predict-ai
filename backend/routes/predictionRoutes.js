const express = require('express');
const {
  predictDisease,
  getPredictionHistory,
  getPredictionById,
  getAllPredictions,
  getStatistics
} = require('../controllers/predictionController');
const { protect, admin } = require('../middleware/auth');

const router = express.Router();

router.post('/predict', protect, predictDisease);
router.get('/history', protect, getPredictionHistory);
router.get('/stats', protect, admin, getStatistics);
router.get('/all', protect, admin, getAllPredictions);
router.get('/:id', protect, getPredictionById);

module.exports = router;
