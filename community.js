
"use strict";

/* Community discovery UI and filter logic */

window.createImminentCommunity = ({
    S,
    e,
    CULT,
    JOURNEY_LANGUAGES,
    render
}) => {

    const {
        areas: COMMUNITY_AREAS,
        listings: COMMUNITY_LISTINGS,
        today
    } = window.ImminentCommunityData;

    const COMMUNITY_TABS = {
        events: 'Events',
        organizations: 'Organizations',
        shops: 'Shops & Food'
    };

    const COMMUNITY_TYPES = {
        events: [
            'Festivals',
            'Language exchange',
            'Workshops',
            'Gatherings'
        ],
        organizations: [
            'Cultural associations',
            'Community centers'
        ],
        shops: [
            'Markets',
            'Restaurants'
        ]
    };

    const COMMUNITY_CULTURES = [
        'All cultures',
        ...new Set([
            ...CULT,
            'Japanese',
            'Spanish-speaking',
            'Multicultural'
        ])
    ];

    const COMMUNITY_LANGUAGES = [
        ...new Set([
            ...JOURNEY_LANGUAGES,
            'Japanese',
            'Hindi',
            'Tagalog'
        ])
    ];

    /* Generate dropdown options */

    const communityOptions = (values, selected) =>
        values.map(value => `
            <option ${value === selected ? 'selected' : ''}>
                ${e(value)}
            </option>
        `).join('');

    /* Location matching */

    const normalizeCommunityArea = value =>
        String(value || '')
            .toLowerCase()
            .trim()
            .replace(/\s*,?\s+(california|ca)\s*$/, '')
            .trim();

    function communityMatchesArea(item, area) {

        const q = normalizeCommunityArea(area);

        return !q ||
            [
                'sacramento region',
                'sacramento metro',
                'greater sacramento'
            ].includes(q) ||
            (COMMUNITY_AREAS[item.city] || []).includes(q);
    }

    /* The area filter starts empty. It is only pre-filled from an
       explicit ?county= link (for example, from the home page search),
       never from the profile county. */

    if (S.communityArea == null) {
        const params = new URLSearchParams(location.search);
        S.communityArea = params.has('county')
            ? (params.get('county') || '').trim().slice(0, 80)
            : '';
    }

    const communityArea = () =>
        S.communityArea || '';

    /* Filter listings */

    function communityFiltered() {

        const q = S.communityQuery.trim().toLowerCase();

        return COMMUNITY_LISTINGS.filter(item =>

            item.tab === S.communityTab &&

            communityMatchesArea(item, communityArea()) &&

            (
                S.communityCulture === 'All cultures' ||
                item.culture === S.communityCulture
            ) &&

            (
                S.communityLanguage === 'All languages' ||
                item.languages.includes(S.communityLanguage)
            ) &&

            (
                S.communityType === 'All types' ||
                item.type === S.communityType
            ) &&

            (
                !q ||
                [
                    item.title,
                    item.description,
                    item.type,
                    item.culture,
                    item.city,
                    ...item.languages
                ].join(' ').toLowerCase().includes(q)
            ) &&

            (
                !item.date ||
                item.date >= today()
            )

        ).sort((a, b) =>
            (a.date || '').localeCompare(b.date || '') ||
            a.title.localeCompare(b.title)
        );

    }

    /* ========================
       INDIVIDUAL LISTING CARDS
       ======================== */

    function communityCard(item) {

        const d = item.date
            ? new Date(item.date + 'T12:00:00')
            : null;

        const dateLabel = d
            ? d.toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                weekday: 'short'
            })
            : '';

        /* Culture is only shown when it adds something the
           language list does not already say. */
        const showCulture = !item.languages.includes(item.culture);

        return `

            <article class="discover-card">

                <p class="discover-card-type">
                    ${e(item.type)}${showCulture
                        ? ' · ' + e(item.culture)
                        : ''}
                </p>

                <h3>${e(item.title)}</h3>

                ${d ? `
                    <p class="discover-card-date">
                        ${e(dateLabel)}${item.time
                            ? ' · ' + e(item.time)
                            : ''}
                    </p>
                ` : ''}

                <p class="discover-card-location">
                    ${e(item.city)}, CA · ${e(item.price)}
                </p>

                <p class="discover-card-copy">
                    ${e(item.description)}
                </p>

                <p class="discover-card-meta">
                    <span>Languages: ${e(item.languages.join(', '))}</span>
                    ${item.audience ? `
                        <span>Audience: ${e(item.audience)}</span>
                    ` : ''}
                </p>

            </article>

        `;
    }

    /* ========================
       RESULTS (list + map)
       ======================== */

    function resultsSummary(listings) {

        const area = communityArea();

        return `${listings.length} sample ${listings.length === 1
            ? 'listing'
            : 'listings'}${area ? ' in ' + e(area) : ''}`;
    }

    function resultsView(listings) {

        return `

            <div class="discover-results-head">

                <h2>
                    ${S.communityTab === 'events'
                        ? 'Upcoming events'
                        : e(COMMUNITY_TABS[S.communityTab])}
                </h2>

                <p id="discover-count" aria-live="polite">
                    ${resultsSummary(listings)}
                </p>

            </div>

            <div class="discover-list">

                ${listings.length

                    ? listings.map(communityCard).join('')

                    : `

                        <div class="discover-empty">

                            <h3>No matching listings</h3>

                            <p>
                                Sample listings only cover Sacramento,
                                Roseville and Rocklin.
                            </p>

                            <button
                                class="btn o"
                                type="button"
                                data-a="communityReset"
                            >
                                Clear filters
                            </button>

                        </div>

                    `

                }

            </div>

            <section
                class="discover-map-section"
                aria-labelledby="discover-map-title"
            >

                <h3 id="discover-map-title">Map</h3>

                <div id="community-map"
                    role="region"
                    aria-label="Map of community listing areas">
                </div>

                <p class="discover-map-note">
                    Markers show approximate city locations, not venues.
                </p>

            </section>

        `;
    }

    /* ========================
       MAIN COMMUNITY PAGE
       ======================== */

    function com() {

        const listings = communityFiltered();

        const types = COMMUNITY_TYPES[S.communityTab];

        return `

            <section class="discover-page" lang="en">

                <header class="discover-hero">

                    <h1>Communities</h1>

                    <p class="lead">
                        Explore cultural events, local organizations,
                        and familiar places in one space.
                    </p>

                </header>

                <p class="discover-sample-note" role="note">
                    These are sample listings, not real events or businesses.
                </p>

                <!-- CATEGORY TABS -->

                <nav
                    class="discover-tabs"
                    aria-label="Listing categories"
                >

                    ${Object.entries(COMMUNITY_TABS)
                        .map(([key, title]) => `

                        <button
                            type="button"
                            class="discover-tab
                                ${key === S.communityTab
                                    ? 'selected'
                                    : ''}"
                            data-a="communityTab"
                            data-v="${key}"
                            aria-pressed="${key === S.communityTab}"
                        >
                            ${e(title)}
                        </button>

                    `).join('')}

                </nav>

                <!-- SEARCH AND FILTERS
                     Filters apply as they change; submitting the form
                     (Enter key) applies them too. -->

                <form
                    class="discover-filters"
                    data-f="communityFilters"
                    role="search"
                    aria-label="Filter listings"
                >

                    <div class="discover-area">

                        <label for="discover-area">
                            Sample area (Sacramento, Roseville, Rocklin)
                        </label>

                        <input
                            id="discover-area"
                            name="area"
                            value="${e(communityArea())}"
                            maxlength="80"
                            placeholder="City, county, or ZIP code"
                            autocomplete="off"
                        >

                    </div>

                    <div class="discover-query">

                        <label for="discover-query">
                            Search listings
                        </label>

                        <input
                            id="discover-query"
                            name="query"
                            type="search"
                            maxlength="100"
                            value="${e(S.communityQuery)}"
                            placeholder="Try cooking, festivals, or language"
                            autocomplete="off"
                        >

                    </div>

                    <div>

                        <label for="discover-culture">
                            Culture
                        </label>

                        <select
                            id="discover-culture"
                            name="culture"
                        >

                            ${communityOptions(
                                COMMUNITY_CULTURES,
                                S.communityCulture
                            )}

                        </select>

                    </div>

                    <div>

                        <label for="discover-language">
                            Language
                        </label>

                        <select
                            id="discover-language"
                            name="language"
                        >

                            ${communityOptions(
                                COMMUNITY_LANGUAGES,
                                S.communityLanguage
                            )}

                        </select>

                    </div>

                    <div>

                        <label for="discover-type">
                            Activity type
                        </label>

                        <select
                            id="discover-type"
                            name="type"
                        >

                            ${communityOptions(
                                ['All types', ...types],
                                S.communityType
                            )}

                        </select>

                    </div>

                    <div class="discover-filter-actions">

                        <button
                            class="text-action"
                            type="button"
                            data-a="communityReset"
                        >
                            Clear filters
                        </button>

                    </div>

                </form>

                <!-- RESULTS, THEN MAP -->

                <div class="discover-results">
                    ${resultsView(listings)}
                </div>

                <div class="discover-footer">

                    <h3>
                        Looking for conversations instead?
                    </h3>

                    <p>
                        Ask questions and connect through
                        Community Circle.
                    </p>

                    <button
                        class="text-action"
                        data-a="nav"
                        data-v="circle"
                    >
                        Visit Community Circle
                    </button>

                </div>

            </section>

        `;
    }

    /* ========================
       TAB AND FILTER ACTIONS
       ======================== */

    function selectTab(v) {

        if (
            !Object.prototype.hasOwnProperty.call(
                COMMUNITY_TABS,
                v
            )
        ) return;

        S.communityTab = v;
        S.communityType = 'All types';

        render();

        requestAnimationFrame(() =>
            document
                .querySelector('.discover-tab.selected')
                ?.focus({ preventScroll: true })
        );

    }

    function reset() {

        S.communityArea = '';
        S.communityCulture = 'All cultures';
        S.communityLanguage = 'All languages';
        S.communityType = 'All types';
        S.communityQuery = '';

        render();

        requestAnimationFrame(() =>
            document
                .querySelector('#discover-area')
                ?.focus({ preventScroll: true })
        );

    }

    function readFilters(d) {

        S.communityArea =
            (d.area || '').trim().slice(0, 80);

        S.communityCulture =
            COMMUNITY_CULTURES.includes(d.culture)
                ? d.culture
                : 'All cultures';

        S.communityLanguage =
            COMMUNITY_LANGUAGES.includes(d.language)
                ? d.language
                : 'All languages';

        S.communityType =
            COMMUNITY_TYPES[S.communityTab].includes(d.type)
                ? d.type
                : 'All types';

        S.communityQuery =
            (d.query || '').trim().slice(0, 100);

    }

    function applyFilters(d) {

        readFilters(d);

        render();

    }

    /* Live filtering: update only the results and map so the
       form keeps focus and the caret position while typing. */

    function refreshResults() {

        const target =
            document.querySelector('.discover-results');

        if (!target) return render();

        const listings = communityFiltered();

        window.ImminentCommunityMap?.destroy();

        target.innerHTML = resultsView(listings);

        window.ImminentCommunityMap?.mount(listings);

    }

    function applyFromForm(form) {

        readFilters(Object.fromEntries(new FormData(form)));

        refreshResults();

    }

    let inputTimer = 0;

    document.addEventListener('change', ev => {

        const form = ev.target.closest?.(
            'form[data-f="communityFilters"]'
        );

        if (!form || ev.target.tagName !== 'SELECT') return;

        applyFromForm(form);

    });

    document.addEventListener('input', ev => {

        const form = ev.target.closest?.(
            'form[data-f="communityFilters"]'
        );

        if (!form || ev.target.tagName !== 'INPUT') return;

        clearTimeout(inputTimer);

        inputTimer = setTimeout(() => {
            if (form.isConnected) applyFromForm(form);
        }, 200);

    });

    return {
        render: com,
        selectTab,
        reset,
        applyFilters,
        getListings: communityFiltered
    };

};
