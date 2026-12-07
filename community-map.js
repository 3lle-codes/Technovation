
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

        const tiles = L.tileLayer(
            "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
            {
                maxZoom: 19,
                attribution:
                    '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            }
        ).addTo(map);

        /* ===== FALLBACK WHEN STREET TILES CANNOT LOAD =====
           Some places (offline, strict networks, embedded previews) block the
           tile server. Draw county outlines instead so the pins keep context. */

        let fallbackShown = false;

        tiles.on("tileerror", () => {

            if (fallbackShown || !map || !window.ImminentRegionOutline) return;
            fallbackShown = true;

            map.removeLayer(tiles);
            container.classList.add("map-fallback");

            const outline = L.geoJSON(window.ImminentRegionOutline, {
                interactive: false,
                style: feature => ({
                    color: "#1E6B55",
                    weight: feature.properties.focus ? 2 : 1,
                    opacity: feature.properties.focus ? .7 : .4,
                    fillColor: feature.properties.focus ? "#F2B441" : "#FFFFFF",
                    fillOpacity: feature.properties.focus ? .16 : .5
                }),
            }).addTo(map);

            // Label the two counties the sample listings are in, near the listings.
            [["Sacramento County", [38.52, -121.24]], ["Placer County", [38.86, -121.10]], ["Yolo County", [38.62, -121.78]]].forEach(([name, point]) => {
                L.tooltip({ permanent: true, direction: "center", className: "county-label", interactive: false })
                    .setLatLng(point).setContent(name).addTo(map);
            });

            outline.bringToBack();

            const note = document.createElement("p");
            note.className = "map-fallback-note";
            note.textContent = "Street map unavailable here. Showing county outlines.";
            container.appendChild(note);

        });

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

            marker.bindTooltip(city, { permanent: true, direction: "right", offset: [14, -24], className: "city-label" });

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
