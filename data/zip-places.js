/* The city and the county of each ZIP code in js/areas.js: '95746': ['Granite Bay', 'Placer'].
   Source: U.S. Census Bureau, 2020 ZCTA to county and ZCTA to place relationship files (public data), read on December 26, 2026:
   https://www2.census.gov/geo/docs/maps-data/data/rel2020/zcta520/
   County: a ZIP code can cross a county line. We use the county with the most land of that ZIP code, among our six counties.
   City: the place that covers at least half of the ZIP code's land. If there is none, the city or town that covers most of it, from 3%.
   If there is none, the nearest place of our list inside the county.
   '' as the county: most of this ZIP code is in a county we don't cover, so we show the nearest place as “Near …” and give no county help.
   95604 is for post office boxes in Auburn. The Census puts its point near Lake Tahoe, so we use the point of Auburn. */
DATA.zips['95604'] = DATA.cities.Auburn;
DATA.zipPlaces = {
'94571': ['Isleton', ''], '95602': ['Meadow Vista', 'Placer'], '95603': ['Auburn', 'Placer'], '95604': ['Auburn', 'Placer'],
'95605': ['West Sacramento', 'Yolo'], '95606': ['Tancred', 'Yolo'], '95607': ['Guinda', 'Yolo'], '95608': ['Carmichael', 'Sacramento'],
'95610': ['Citrus Heights', 'Sacramento'], '95612': ['Clarksburg', 'Yolo'], '95613': ['Coloma', 'El Dorado'], '95614': ['Auburn Lake Trails', 'El Dorado'],
'95615': ['Courtland', 'Sacramento'], '95616': ['Davis', 'Yolo'], '95618': ['Davis', 'Yolo'], '95619': ['Diamond Springs', 'El Dorado'],
'95620': ['Davis', ''], '95621': ['Citrus Heights', 'Sacramento'], '95623': ['Diamond Springs', 'El Dorado'], '95624': ['Elk Grove', 'Sacramento'],
'95626': ['Elverta', 'Sacramento'], '95627': ['Esparto', 'Yolo'], '95628': ['Fair Oaks', 'Sacramento'], '95629': ['Grizzly Flats', ''],
'95630': ['Folsom', 'Sacramento'], '95631': ['Foresthill', 'Placer'], '95632': ['Galt', 'Sacramento'], '95633': ['Georgetown', 'El Dorado'],
'95634': ['Georgetown', 'El Dorado'], '95635': ['Georgetown', 'El Dorado'], '95636': ['Grizzly Flats', 'El Dorado'], '95637': ['Rumsey', 'Yolo'],
'95638': ['Clay', 'Sacramento'], '95639': ['Hood', 'Sacramento'], '95640': ['Clay', ''], '95641': ['Isleton', 'Sacramento'],
'95645': ['Knights Landing', 'Yolo'], '95648': ['Lincoln', 'Placer'], '95650': ['Loomis', 'Placer'], '95651': ['Coloma', 'El Dorado'],
'95652': ['McClellan Park', 'Sacramento'], '95653': ['Madison', 'Yolo'], '95655': ['Mather', 'Sacramento'], '95658': ['Newcastle', 'Placer'],
'95659': ['Nicolaus', 'Sutter'], '95660': ['North Highlands', 'Sacramento'], '95661': ['Roseville', 'Placer'], '95662': ['Orangevale', 'Sacramento'],
'95663': ['Penryn', 'Placer'], '95664': ['Auburn Lake Trails', 'El Dorado'], '95667': ['Placerville', 'El Dorado'], '95668': ['East Nicolaus', 'Sutter'],
'95670': ['Rancho Cordova', 'Sacramento'], '95671': ['Folsom', 'Sacramento'], '95672': ['Cameron Park', 'El Dorado'], '95673': ['Rio Linda', 'Sacramento'],
'95674': ['Trowbridge', 'Sutter'], '95676': ['Robbins', 'Sutter'], '95677': ['Rocklin', 'Placer'], '95678': ['Roseville', 'Placer'],
'95679': ['Rumsey', 'Yolo'], '95680': ['Walnut Grove', 'Sacramento'], '95681': ['Sheridan', 'Placer'], '95682': ['Shingle Springs', 'El Dorado'],
'95683': ['Rancho Murieta', 'Sacramento'], '95684': ['Grizzly Flats', 'El Dorado'], '95690': ['Isleton', 'Sacramento'], '95691': ['West Sacramento', 'Yolo'],
'95692': ['Wheatland', 'Yuba'], '95693': ['Wilton', 'Sacramento'], '95694': ['Winters', 'Yolo'], '95695': ['Woodland', 'Yolo'],
'95697': ['Yolo', 'Yolo'], '95698': ['Dunnigan', 'Yolo'], '95701': ['Alta', 'Placer'], '95703': ['Meadow Vista', 'Placer'],
'95709': ['Camino', 'El Dorado'], '95713': ['Colfax', 'Placer'], '95714': ['Dutch Flat', 'Placer'], '95715': ['Alta', 'Placer'],
'95717': ['Dutch Flat', 'Placer'], '95720': ['Meyers', 'El Dorado'], '95721': ['Meyers', 'El Dorado'], '95722': ['Meadow Vista', 'Placer'],
'95726': ['Pollock Pines', 'El Dorado'], '95728': ['Sunnyside-Tahoe City', 'Placer'], '95735': ['Meyers', 'El Dorado'], '95736': ['Colfax', 'Placer'],
'95742': ['Rancho Cordova', 'Sacramento'], '95746': ['Granite Bay', 'Placer'], '95747': ['Roseville', 'Placer'], '95757': ['Elk Grove', 'Sacramento'],
'95758': ['Elk Grove', 'Sacramento'], '95762': ['El Dorado Hills', 'El Dorado'], '95765': ['Rocklin', 'Placer'], '95776': ['Woodland', 'Yolo'],
'95811': ['Sacramento', 'Sacramento'], '95814': ['Sacramento', 'Sacramento'], '95815': ['Sacramento', 'Sacramento'], '95816': ['Sacramento', 'Sacramento'],
'95817': ['Sacramento', 'Sacramento'], '95818': ['Sacramento', 'Sacramento'], '95819': ['Sacramento', 'Sacramento'], '95820': ['Sacramento', 'Sacramento'],
'95821': ['Arden-Arcade', 'Sacramento'], '95822': ['Sacramento', 'Sacramento'], '95823': ['Sacramento', 'Sacramento'], '95824': ['Sacramento', 'Sacramento'],
'95825': ['Arden-Arcade', 'Sacramento'], '95826': ['Sacramento', 'Sacramento'], '95827': ['Rancho Cordova', 'Sacramento'], '95828': ['Florin', 'Sacramento'],
'95829': ['Vineyard', 'Sacramento'], '95830': ['Vineyard', 'Sacramento'], '95831': ['Sacramento', 'Sacramento'], '95832': ['Sacramento', 'Sacramento'],
'95833': ['Sacramento', 'Sacramento'], '95834': ['Sacramento', 'Sacramento'], '95835': ['Sacramento', 'Sacramento'], '95837': ['Elverta', 'Sacramento'],
'95838': ['Sacramento', 'Sacramento'], '95841': ['North Highlands', 'Sacramento'], '95842': ['Foothill Farms', 'Sacramento'], '95843': ['Antelope', 'Sacramento'],
'95864': ['Arden-Arcade', 'Sacramento'], '95901': ['Marysville', 'Yuba'], '95903': ['Beale AFB', 'Yuba'], '95914': ['Loma Rica', ''],
'95918': ['Loma Rica', 'Yuba'], '95919': ['Challenge-Brownsville', 'Yuba'], '95922': ['Camptonville', 'Yuba'], '95925': ['Challenge-Brownsville', 'Yuba'],
'95930': ['Challenge-Brownsville', ''], '95935': ['Dobbins', 'Yuba'], '95937': ['Dunnigan', 'Yolo'], '95941': ['Challenge-Brownsville', ''],
'95948': ['Live Oak', ''], '95953': ['Live Oak', 'Sutter'], '95957': ['Meridian', 'Sutter'], '95960': ['Camptonville', ''],
'95961': ['Olivehurst', 'Yuba'], '95962': ['Dobbins', 'Yuba'], '95966': ['Challenge-Brownsville', ''], '95972': ['Challenge-Brownsville', 'Yuba'],
'95977': ['Smartsville', 'Yuba'], '95981': ['Camptonville', ''], '95982': ['Sutter', 'Sutter'], '95991': ['Yuba City', 'Sutter'],
'95993': ['Yuba City', 'Sutter'], '96140': ['Carnelian Bay', 'Placer'], '96141': ['Sunnyside-Tahoe City', 'Placer'], '96142': ['Tahoma', 'El Dorado'],
'96143': ['Kings Beach', 'Placer'], '96145': ['Dollar Point', 'Placer'], '96146': ['Sunnyside-Tahoe City', 'Placer'], '96148': ['Tahoe Vista', 'Placer'],
'96150': ['South Lake Tahoe', 'El Dorado'], '96155': ['Meyers', 'El Dorado'], '96161': ['Carnelian Bay', '']
};
