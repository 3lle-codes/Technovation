
/* Community discovery — sample dataset */

(() => {
    'use strict';

    const COMMUNITY_AREAS = {
        Sacramento: [
            'sacramento',
            'sacramento county',
            '95814'
        ],
        Roseville: [
            'roseville',
            'placer county',
            '95678'
        ],
        Rocklin: [
            'rocklin',
            'placer county',
            '95765',
            '95677'
        ]
    };

    const sampleDate = offset => {
        const d = new Date();
        d.setDate(d.getDate() + offset);

        return `${d.getFullYear()}-${String(
            d.getMonth() + 1
        ).padStart(2, '0')}-${String(
            d.getDate()
        ).padStart(2, '0')}`;
    };

    const COMMUNITY_LISTINGS = [

        /* ========================
           EVENTS
           ======================== */

        {
            id: 'demo-kfestival',
            tab: 'events',
            type: 'Festivals',
            title: 'Korean cultural celebration',
            culture: 'Korean',
            languages: ['Korean', 'English'],
            city: 'Sacramento',
            date: sampleDate(6),
            time: '11 AM – 3 PM',
            price: 'Free',
            description: 'Traditional music, cultural activities and food stalls.',
            audience: 'All ages'
        },

        {
            id: 'demo-spanish',
            tab: 'events',
            type: 'Language exchange',
            title: 'Spanish conversation circle',
            culture: 'Spanish-speaking',
            languages: ['Spanish', 'English'],
            city: 'Roseville',
            date: sampleDate(8),
            time: '2–3 PM',
            price: 'Free',
            description: 'Informal conversation practice for different language levels.',
            audience: 'All ages'
        },

        {
            id: 'demo-cooking',
            tab: 'events',
            type: 'Workshops',
            title: 'Korean cooking workshop',
            culture: 'Korean',
            languages: ['Korean', 'English'],
            city: 'Rocklin',
            date: sampleDate(13),
            time: '10 AM – noon',
            price: '$15',
            description: 'Learn about familiar ingredients and traditional recipes.',
            audience: 'Families'
        },

        {
            id: 'demo-japanese',
            tab: 'events',
            type: 'Festivals',
            title: 'Japanese cultural arts day',
            culture: 'Japanese',
            languages: ['Japanese', 'English'],
            city: 'Sacramento',
            date: sampleDate(15),
            time: '1–4 PM',
            price: 'Free',
            description: 'Explore traditional arts, crafts and community performances.',
            audience: 'All ages'
        },

        {
            id: 'demo-welcome',
            tab: 'events',
            type: 'Gatherings',
            title: 'Newcomer community afternoon',
            culture: 'Multicultural',
            languages: ['English', 'Spanish'],
            city: 'Rocklin',
            date: sampleDate(20),
            time: '2–4 PM',
            price: 'Free',
            description: 'Meet neighbors and learn about local community programs.',
            audience: 'Families'
        },

        /* ========================
           ORGANIZATIONS
           ======================== */

        {
            id: 'demo-korg',
            tab: 'organizations',
            type: 'Cultural associations',
            title: 'Korean heritage association',
            culture: 'Korean',
            languages: ['Korean', 'English'],
            city: 'Sacramento',
            price: 'Varies',
            description: 'Heritage education, cultural programs and community gatherings.'
        },

        {
            id: 'demo-latinorg',
            tab: 'organizations',
            type: 'Cultural associations',
            title: 'Latino community association',
            culture: 'Mexican',
            languages: ['Spanish', 'English'],
            city: 'Roseville',
            price: 'Varies',
            description: 'Cultural celebrations and community connections for local families.'
        },

        {
            id: 'demo-center',
            tab: 'organizations',
            type: 'Community centers',
            title: 'Multicultural welcome center',
            culture: 'Multicultural',
            languages: ['English', 'Spanish'],
            city: 'Rocklin',
            price: 'Varies',
            description: 'Community classes, orientation and newcomer programs.'
        },

        /* ========================
           SHOPS AND FOOD
           ======================== */

        {
            id: 'demo-kmarket',
            tab: 'shops',
            type: 'Markets',
            title: 'Korean neighborhood market',
            culture: 'Korean',
            languages: ['Korean', 'English'],
            city: 'Sacramento',
            price: 'Varies',
            description: 'Explore Korean pantry staples and familiar ingredients.'
        },

        {
            id: 'demo-mexmarket',
            tab: 'shops',
            type: 'Markets',
            title: 'Mexican specialty market',
            culture: 'Mexican',
            languages: ['Spanish', 'English'],
            city: 'Roseville',
            price: 'Varies',
            description: 'Traditional ingredients and specialty groceries.'
        },

        {
            id: 'demo-jrestaurant',
            tab: 'shops',
            type: 'Restaurants',
            title: 'Japanese family café',
            culture: 'Japanese',
            languages: ['Japanese', 'English'],
            city: 'Rocklin',
            price: 'Varies',
            description: 'A casual place to enjoy Japanese food.'
        }

    ];

    window.ImminentCommunityData = {
        areas: COMMUNITY_AREAS,
        listings: COMMUNITY_LISTINGS,
        today: () => sampleDate(0)
    };

})();
