mapboxgl.accessToken = mapToken;

const hasValidCoordinates =
    listing &&
    listing.geometry &&
    Array.isArray(listing.geometry.coordinates) &&
    listing.geometry.coordinates.length === 2;

const coordinates = hasValidCoordinates
    ? listing.geometry.coordinates
    : [77.209, 28.6139]; // Safe fallback [lng, lat] for legacy listings without geometry

const map = new mapboxgl.Map({
    container: "map",
    style: "mapbox://styles/mapbox/streets-v12",
    center: coordinates,
    zoom: hasValidCoordinates ? 10 : 2,
});

if (hasValidCoordinates) {
    const popupContent = document.createElement("div");
    const heading = document.createElement("h5");
    heading.textContent = listing.title;
    const note = document.createElement("p");
    note.textContent = "Exact location will be provided after booking";
    popupContent.appendChild(heading);
    popupContent.appendChild(note);

    new mapboxgl.Marker({ color: "red" })
        .setLngLat(coordinates)
        .setPopup(new mapboxgl.Popup({ offset: 25 }).setDOMContent(popupContent))
        .addTo(map);
}
