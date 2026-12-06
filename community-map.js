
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

            const marker = L.marker(coordinates, {
                title: city + " sample listings"
            }).addTo(map);

            const popup = document.createElement("div");

            popup.className = "community-map-popup";

            const heading = document.createElement("h3");

            heading.textContent = city;

            popup.appendChild(heading);

            const note = document.createElement("p");

            note.textContent =
                "Approximate area — sample listings only";

            popup.appendChild(note);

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
