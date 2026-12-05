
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

    const communityArea = () =>
        S.communityArea ?? S.county;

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

        const label = d
            ? d.toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                weekday: 'short'
            })
            : item.type;

        return `

            <article class="discover-card">

                <div class="discover-card-top">

                    <span class="discover-card-type">
                        ${e(item.type)}
                    </span>

                    <span class="discover-demo-label">
                        Sample
                    </span>

                </div>

                <div class="discover-card-date">
                    ${e(label)}
                    ${d ? ' · ' + e(item.time) : ''}
                </div>

                <h3>${e(item.title)}</h3>

                <p class="discover-card-location">
                    ${e(item.city)}, CA · ${e(item.price)}
                </p>

                <p class="discover-card-copy">
                    ${e(item.description)}
                </p>

                <div class="discover-chips">

                    <span>${e(item.culture)}</span>

                    ${item.languages.map(language => `
                        <span>${e(language)}</span>
                    `).join('')}

                </div>

                <details class="discover-details">

                    <summary>View details</summary>

                    <dl>

                        <dt>Location</dt>
                        <dd>
                            ${e(item.city)}, California
                            (example only)
                        </dd>

                        <dt>Languages</dt>
                        <dd>
                            ${e(item.languages.join(', '))}
                        </dd>

                        ${d ? `
                            <dt>Example date</dt>
                            <dd>
                                ${e(d.toLocaleDateString(
                                    'en-US',
                                    { dateStyle: 'long' }
                                ))}
                                · ${e(item.time)}
                            </dd>
                        ` : ''}

                        <dt>Cost</dt>
                        <dd>${e(item.price)} (example)</dd>

                        ${item.audience ? `
                            <dt>Audience</dt>
                            <dd>${e(item.audience)}</dd>
                        ` : ''}

                    </dl>

                    <p class="sm">
                        Fictional listing for interface testing.
                        Official organizer and directions links
                        will appear here for verified listings.
                    </p>

                </details>

            </article>

        `;
    }

    /* ========================
       MAIN COMMUNITY PAGE
       ======================== */

    function com() {

        const listings = communityFiltered();

        const types = COMMUNITY_TYPES[S.communityTab];

        return `

            <section class="discover-page">

                <header class="discover-hero">

                    <span class="discover-eyebrow">
                        COMMUNITIES AROUND YOU
                    </span>

                    <h1>Find your community.</h1>

                    <p>
                        Explore cultural events, local organizations,
                        and familiar places in one space.
                    </p>

                    <button
                        class="btn o"
                        data-a="nav"
                        data-v="circle"
                    >
                        Visit Community Circle →
                    </button>

                </header>

                <div class="discover-prototype" role="note">

                    <strong>Preview mode</strong>

                    <span>
                        These are fictional Sacramento-area examples,
                        not real events or businesses.
                        Live listings are not connected yet.
                    </span>

                </div>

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

                <!-- SEARCH AND FILTERS -->

                <form
                    class="discover-filters"
                    data-f="communityFilters"
                >

                    <div>

                        <label for="discover-area">
                            City, county, or ZIP code
                        </label>

                        <input
                            id="discover-area"
                            name="area"
                            value="${e(communityArea())}"
                            maxlength="80"
                            placeholder="e.g. Sacramento or 95765"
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

                    <div class="discover-query">

                        <label for="discover-query">
                            Search listings
                        </label>

                        <input
                            id="discover-query"
                            name="query"
                            maxlength="100"
                            value="${e(S.communityQuery)}"
                            placeholder="Try cooking, festivals, or language"
                        >

                    </div>

                    <div class="discover-filter-actions">

                        <button
                            class="btn"
                            type="submit"
                        >
                            Apply filters
                        </button>

                        <button
                            class="btn o"
                            type="button"
                            data-a="communityReset"
                        >
                            Reset
                        </button>

                    </div>

                </form>

                <!-- RESULTS HEADER -->

                <div class="discover-results-head">

                    <div>

                        <span class="discover-eyebrow">
                            EXPLORE
                        </span>

                        <h2>
                            ${S.communityTab === 'events'
                                ? 'Upcoming events'
                                : e(COMMUNITY_TABS[S.communityTab])}
                        </h2>

                        <p>
                            ${communityArea()
                                ? 'Matching area: ' + e(communityArea())
                                : 'Showing all Sacramento-region examples'}

                            · ${listings.length}
                            ${listings.length === 1
                                ? 'listing'
                                : 'listings'}
                        </p>

                    </div>

                </div>
                <!-- INTERACTIVE COMMUNITY MAP -->

                <section class="discover-map-section">

                    <div class="discover-map-heading">

                        <h3>Explore your area</h3>

                        <p>
                            Select a marker to explore matching community listings.
                        </p>

                    </div>

                    <div id="community-map"
                        aria-label="Map of community listing areas">
                    </div>

                    <p class="discover-map-note">
                        Preview mode: markers indicate approximate city locations,
                        not actual event venues.
                    </p>

                </section>

                <!-- LISTING RESULTS -->

                <div class="discover-list">

                    ${listings.length

                        ? listings.map(communityCard).join('')

                        : `

                            <div class="discover-empty">

                                <h3>
                                    No matching sample listings
                                </h3>

                                <p>
                                    Try Sacramento, Roseville,
                                    Rocklin, or clear the filters.
                                    This prototype does not calculate
                                    distance or search other cities yet.
                                </p>

                                <button
                                    class="btn o"
                                    data-a="communityReset"
                                >
                                    Clear filters
                                </button>

                            </div>

                        `

                    }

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
                        class="btn o"
                        data-a="nav"
                        data-v="circle"
                    >
                        Open Community Circle →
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

    function applyFilters(d) {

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

        render();

    }

    return {
        render: com,
        selectTab,
        reset,
        applyFilters,
        getListings: communityFiltered
    };

};
