const Listing = require("../models/listing.js");
const mbxGeocoding = require("@mapbox/mapbox-sdk/services/geocoding");
const mapToken = process.env.MAP_TOKEN;
const geocodingClient = mbxGeocoding({ accessToken: mapToken });

async function geocodeLocation(location, country) {
    const query = [location, country].filter(Boolean).join(", ");
    if (!query) return null;
    const response = await geocodingClient
        .forwardGeocode({
            query,
            limit: 1,
        })
        .send();
    const feature = response.body.features && response.body.features[0];
    if (!feature || !feature.geometry || !Array.isArray(feature.geometry.coordinates)) {
        return null;
    }
    const [longitude, latitude] = feature.geometry.coordinates;
    return {
        type: "Point",
        coordinates: [longitude, latitude],
    };
}

// Fetch listings (filtered by optional ?q= search query) and render the index page
module.exports.index = async (req, res) => {
    const searchQuery = (req.query.q || "").trim();
    let filter = {};
    if (searchQuery) {
        const safeRegex = new RegExp(searchQuery.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
        filter = {
            $or: [
                { title: safeRegex },
                { location: safeRegex },
                { country: safeRegex },
            ],
        };
    }
    const allListings = await Listing.find(filter);
    res.render("listings/index.ejs", { allListings, searchQuery });
};

// Render the form to create a new listing
module.exports.renderNewForm = (req, res) => {
    res.render("listings/new.ejs");
};

// Fetch a single listing with its reviews, review authors, and owner, then render show page
module.exports.showListing = async (req, res) => {
    let { id } = req.params;
    const listing = await Listing.findById(id)
        .populate({
            path: 'reviews',
            populate: { path: 'author' },
        })
        .populate('owner');
    if (!listing) {
        req.flash("error", "Listing you requested for does not exist!");
        return res.redirect("/listings");
    }
    res.render("listings/show.ejs", { listing });
};

// Save a new listing with the logged-in user as its owner and redirect to /listings
module.exports.createListing = async (req, res, next) => {
    const geometry = await geocodeLocation(req.body.listing.location, req.body.listing.country);
    if (!geometry) {
        req.flash("error", "Could not find coordinates for that location. Please enter a valid location.");
        return res.redirect("/listings/new");
    }

    const newListing = new Listing(req.body.listing);
    newListing.owner = req.user._id;
    newListing.geometry = geometry;
    if (req.file) {
        newListing.image = {
            url: req.file.path,
            filename: req.file.filename,
        };
    }
    await newListing.save();
    req.flash("success", "Successfully created a new listing!");
    res.redirect("/listings");
};

// Fetch an existing listing and render the pre-filled edit form
module.exports.renderEditForm = async (req, res) => {
    let { id } = req.params;
    const listing = await Listing.findById(id);
    if (!listing) {
        req.flash("error", "Listing you requested for does not exist!");
        return res.redirect("/listings");
    }
    let originalImageUrl = listing.image ? listing.image.url : "";
    originalImageUrl = originalImageUrl.replace("/upload", "/upload/w_250");
    res.render("listings/edit.ejs", { listing, originalImageUrl });
};

// Update the listing fields in the DB and redirect back to its show page
module.exports.updateListing = async (req, res) => {
    let { id } = req.params;
    const existingListing = await Listing.findById(id);
    if (!existingListing) {
        req.flash("error", "Listing you requested for does not exist!");
        return res.redirect("/listings");
    }

    const updateData = { ...req.body.listing };
    if (!req.file && (!updateData.image || typeof updateData.image === "string")) {
        delete updateData.image;
    }

    const hasGeometry =
        existingListing.geometry &&
        Array.isArray(existingListing.geometry.coordinates) &&
        existingListing.geometry.coordinates.length === 2;
    const locationChanged =
        updateData.location !== existingListing.location ||
        updateData.country !== existingListing.country;

    if (locationChanged || !hasGeometry) {
        const geometry = await geocodeLocation(updateData.location, updateData.country);
        if (!geometry) {
            req.flash("error", "Could not find coordinates for that location. Please enter a valid location.");
            return res.redirect(`/listings/${id}/edit`);
        }
        updateData.geometry = geometry;
    }

    let listing = await Listing.findByIdAndUpdate(id, updateData, { new: true });

    if (typeof req.file !== "undefined") {
        let url = req.file.path;
        let filename = req.file.filename;
        listing.image = { url, filename };
        await listing.save();
    }

    req.flash("success", "Listing Updated!");
    res.redirect(`/listings/${id}`);
};

// Delete the listing (and its reviews via Mongoose post-hook) and redirect to /listings
module.exports.destroyListing = async (req, res) => {
    let { id } = req.params;
    await Listing.findByIdAndDelete(id);
    req.flash("success", "Listing Deleted!");
    res.redirect("/listings");
};