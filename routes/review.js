const express = require('express');
const router = express.Router({ mergeParams: true });
const wrapAsync = require('../utils/wrapasync.js');
const { isLoggedIn, isReviewAuthor, validateReview } = require('../middleware.js');
const reviewsController = require('../controllers/reviews.js');

// Post review route
router.post("/", isLoggedIn, validateReview, wrapAsync(reviewsController.createReview));

// Delete review route
router.delete("/:reviewId", isLoggedIn, isReviewAuthor, wrapAsync(reviewsController.destroyReview));

module.exports = router;
