
"use strict";

(() => {

    let map = null;

    /* ===== APPROXIMATE DEMO CITY CENTERS ===== */

    const CITY_COORDINATES = {
        Sacramento: [38.5816, -121.4944],
        Roseville: [38.7521, -121.2880],
        Rocklin: [38.7907, -121.2358]
    };

    /* ===== REMOVE EXISTING MAP ===== */

    function destroy() {

        if (map) {
            map.remove();
            map = null;
        }

    }

    /* ===== CREATE INTERACTIVE MAP ===== */

    function mount(listings = []) {

        destroy();

        const container =
            document.getElementById("community-map");

        if (!container) return;

        if (!window.L) {
            container.textContent =
                "The map could not be loaded. Please check your connection.";
            return;
        }

        map = L.map(container, {
            scrollWheelZoom: false,
            zoomControl: true
        }).setView([38.69, -121.36], 10);

        /* ===== BASE MAP ===== */

        L.tileLayer(
            "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
            {
                maxZoom: 19,
                attribution:
                    '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            }
        ).addTo(map);

        /* ===== GROUP SAMPLE LISTINGS BY CITY ===== */

        const groups = new Map();

        listings.forEach(item => {

            const coordinates =
                CITY_COORDINATES[item.city];

            if (!coordinates) return;

            if (!groups.has(item.city)) {
                groups.set(item.city, []);
            }

            groups.get(item.city).push(item);

        });

        const bounds = [];

        /* ===== CREATE MAP MARKERS ===== */

        groups.forEach((items, city) => {

            const coordinates = CITY_COORDINATES[city];

            // Drawn with HTML and SVG rather than Leaflet's PNG icons, so the
            // pin shows even where remote images are blocked.
            const icon = L.divIcon({
                className: "community-pin",
                html: '<svg viewBox="0 0 32 42" width="32" height="42" aria-hidden="true"><path d="M16 41s14-13.2 14-24.5A14 14 0 0 0 2 16.5C2 27.8 16 41 16 41z" fill="#1E6B55" stroke="#fff" stroke-width="2"/></svg><span class="community-pin-count">' + items.length + '</span>',
                iconSize: [32, 42],
                iconAnchor: [16, 41],
                popupAnchor: [0, -36]
            });

            const marker = L.marker(coordinates, {
                title: city + ": " + items.length + (items.length === 1 ? " listing" : " listings"),
                icon
            }).addTo(map);

            const popup = document.createElement("div");

            popup.className = "community-map-popup";

            const heading = document.createElement("h3");

            heading.textContent = city;

            popup.appendChild(heading);

            items.forEach(item => {

                const listing = document.createElement("div");

                listing.className = "community-popup-listing";

                const title = document.createElement("strong");

                title.textContent = item.title;

                const description = document.createElement("p");

                description.textContent =
                    item.type + " · " + item.price;

                listing.appendChild(title);
                listing.appendChild(description);

                popup.appendChild(listing);

            });

            marker.bindPopup(popup, {
                maxWidth: 300
            });

            bounds.push(coordinates);

        });

        /* ===== FIT MAP TO FILTERED RESULTS ===== */

        if (bounds.length === 1) {

            map.setView(bounds[0], 12);

        } else if (bounds.length > 1) {

            map.fitBounds(bounds, {
                padding: [40, 40],
                maxZoom: 12
            });

        }

        map.invalidateSize();

    }

    window.ImminentCommunityMap = {
        mount,
        destroy
    };

})();
