const Review = require("../models/review.js");
const Listing = require("../models/listing.js");

// Save a new review linked to the listing and logged-in user, then redirect to the show page
module.exports.createReview = async (req, res) => {
    let { id } = req.params;
    let listing = await Listing.findById(id);
    if (!listing) {
        req.flash("error", "Listing you requested for does not exist!");
        return res.redirect("/listings");
    }
    let newReview = new Review(req.body.review);
    newReview.author = req.user._id;
    await newReview.save();
    await Listing.findByIdAndUpdate(id, { $push: { reviews: newReview._id } });
    req.flash("success", "New Review Created!");
    res.redirect(`/listings/${id}`);
};

// Delete the review document and pull its ID from the listing's reviews array
module.exports.destroyReview = async (req, res) => {
    let { id, reviewId } = req.params;
    await Review.findByIdAndDelete(reviewId);
    await Listing.findByIdAndUpdate(id, { $pull: { reviews: reviewId } });
    req.flash("success", "Review Deleted!");
    res.redirect(`/listings/${id}`);
};
