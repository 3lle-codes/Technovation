/* The city and the county of each ZIP code in js/areas.js: '95746': ['Granite Bay', 'Placer'].
   County: U.S. Census Bureau, 2020 ZCTA to county relationship file (public data), read on December 26, 2026:
   https://www2.census.gov/geo/docs/maps-data/data/rel2020/zcta520/tab20_zcta520_county20_natl.txt
   A ZIP code can cross a county line. We use the county with the most land of that ZIP code, among our six counties.
   City: the nearest city of our list inside that county, from the points in js/areas.js. A large ZIP code can belong to a bigger city next to it.
   These ZIP codes are mostly in a county outside our area, and only their edge is in it:
   94571 95620 95629 95640 95914 95930 95941 95948 95960 95966 95981 96161 */
DATA.zipPlaces = {
'94571': ['Isleton', 'Sacramento'], '95602': ['Meadow Vista', 'Placer'], '95603': ['Auburn', 'Placer'], '95604': ['Carnelian Bay', 'Placer'],
'95605': ['West Sacramento', 'Yolo'], '95606': ['Tancred', 'Yolo'], '95607': ['Guinda', 'Yolo'], '95608': ['Carmichael', 'Sacramento'],
'95610': ['Citrus Heights', 'Sacramento'], '95612': ['Clarksburg', 'Yolo'], '95613': ['Coloma', 'El Dorado'], '95614': ['Auburn Lake Trails', 'El Dorado'],
'95615': ['Courtland', 'Sacramento'], '95616': ['University of California-Davis', 'Yolo'], '95618': ['El Macero', 'Yolo'], '95619': ['Diamond Springs', 'El Dorado'],
'95620': ['University of California-Davis', 'Yolo'], '95621': ['Citrus Heights', 'Sacramento'], '95623': ['Diamond Springs', 'El Dorado'], '95624': ['Vineyard', 'Sacramento'],
'95626': ['Elverta', 'Sacramento'], '95627': ['Esparto', 'Yolo'], '95628': ['Fair Oaks', 'Sacramento'], '95629': ['Grizzly Flats', 'El Dorado'],
'95630': ['Folsom', 'Sacramento'], '95631': ['Foresthill', 'Placer'], '95632': ['Herald', 'Sacramento'], '95633': ['Georgetown', 'El Dorado'],
'95634': ['Georgetown', 'El Dorado'], '95635': ['Georgetown', 'El Dorado'], '95636': ['Grizzly Flats', 'El Dorado'], '95637': ['Rumsey', 'Yolo'],
'95638': ['Clay', 'Sacramento'], '95639': ['Hood', 'Sacramento'], '95640': ['Clay', 'Sacramento'], '95641': ['Isleton', 'Sacramento'],
'95645': ['Knights Landing', 'Yolo'], '95648': ['Lincoln', 'Placer'], '95650': ['Loomis', 'Placer'], '95651': ['Coloma', 'El Dorado'],
'95652': ['McClellan Park', 'Sacramento'], '95653': ['Madison', 'Yolo'], '95655': ['Mather', 'Sacramento'], '95658': ['Newcastle', 'Placer'],
'95659': ['Nicolaus', 'Sutter'], '95660': ['North Highlands', 'Sacramento'], '95661': ['Roseville', 'Placer'], '95662': ['Orangevale', 'Sacramento'],
'95663': ['Penryn', 'Placer'], '95664': ['Auburn Lake Trails', 'El Dorado'], '95667': ['Placerville', 'El Dorado'], '95668': ['East Nicolaus', 'Sutter'],
'95670': ['Gold River', 'Sacramento'], '95671': ['Folsom', 'Sacramento'], '95672': ['Cameron Park', 'El Dorado'], '95673': ['Rio Linda', 'Sacramento'],
'95674': ['Trowbridge', 'Sutter'], '95676': ['Robbins', 'Sutter'], '95677': ['Rocklin', 'Placer'], '95678': ['Roseville', 'Placer'],
'95679': ['Rumsey', 'Yolo'], '95680': ['Walnut Grove', 'Sacramento'], '95681': ['Sheridan', 'Placer'], '95682': ['Shingle Springs', 'El Dorado'],
'95683': ['Rancho Murieta', 'Sacramento'], '95684': ['Grizzly Flats', 'El Dorado'], '95690': ['Isleton', 'Sacramento'], '95691': ['West Sacramento', 'Yolo'],
'95692': ['Wheatland', 'Yuba'], '95693': ['Wilton', 'Sacramento'], '95694': ['Winters', 'Yolo'], '95695': ['Monument Hills', 'Yolo'],
'95697': ['Yolo', 'Yolo'], '95698': ['Dunnigan', 'Yolo'], '95701': ['Alta', 'Placer'], '95703': ['Meadow Vista', 'Placer'],
'95709': ['Camino', 'El Dorado'], '95713': ['Colfax', 'Placer'], '95714': ['Dutch Flat', 'Placer'], '95715': ['Alta', 'Placer'],
'95717': ['Dutch Flat', 'Placer'], '95720': ['Meyers', 'El Dorado'], '95721': ['Meyers', 'El Dorado'], '95722': ['Meadow Vista', 'Placer'],
'95726': ['Pollock Pines', 'El Dorado'], '95728': ['Sunnyside-Tahoe City', 'Placer'], '95735': ['Meyers', 'El Dorado'], '95736': ['Colfax', 'Placer'],
'95742': ['Rancho Cordova', 'Sacramento'], '95746': ['Granite Bay', 'Placer'], '95747': ['Roseville', 'Placer'], '95757': ['Franklin', 'Sacramento'],
'95758': ['Elk Grove', 'Sacramento'], '95762': ['El Dorado Hills', 'El Dorado'], '95765': ['Rocklin', 'Placer'], '95776': ['Woodland', 'Yolo'],
'95811': ['Sacramento', 'Sacramento'], '95814': ['Sacramento', 'Sacramento'], '95815': ['Sacramento', 'Sacramento'], '95816': ['Sacramento', 'Sacramento'],
'95817': ['Fruitridge Pocket', 'Sacramento'], '95818': ['Sacramento', 'Sacramento'], '95819': ['Sacramento', 'Sacramento'], '95820': ['Fruitridge Pocket', 'Sacramento'],
'95821': ['Arden-Arcade', 'Sacramento'], '95822': ['Lemon Hill', 'Sacramento'], '95823': ['Parkway', 'Sacramento'], '95824': ['Lemon Hill', 'Sacramento'],
'95825': ['Arden-Arcade', 'Sacramento'], '95826': ['Rosemont', 'Sacramento'], '95827': ['Rosemont', 'Sacramento'], '95828': ['Florin', 'Sacramento'],
'95829': ['Vineyard', 'Sacramento'], '95830': ['Vineyard', 'Sacramento'], '95831': ['Freeport', 'Sacramento'], '95832': ['Freeport', 'Sacramento'],
'95833': ['Sacramento', 'Sacramento'], '95834': ['Sacramento', 'Sacramento'], '95835': ['Rio Linda', 'Sacramento'], '95837': ['Elverta', 'Sacramento'],
'95838': ['McClellan Park', 'Sacramento'], '95841': ['North Highlands', 'Sacramento'], '95842': ['Foothill Farms', 'Sacramento'], '95843': ['Antelope', 'Sacramento'],
'95864': ['Arden-Arcade', 'Sacramento'], '95901': ['Marysville', 'Yuba'], '95903': ['Beale AFB', 'Yuba'], '95914': ['Loma Rica', 'Yuba'],
'95918': ['Loma Rica', 'Yuba'], '95919': ['Challenge-Brownsville', 'Yuba'], '95922': ['Camptonville', 'Yuba'], '95925': ['Challenge-Brownsville', 'Yuba'],
'95930': ['Challenge-Brownsville', 'Yuba'], '95935': ['Dobbins', 'Yuba'], '95937': ['Dunnigan', 'Yolo'], '95941': ['Challenge-Brownsville', 'Yuba'],
'95948': ['Live Oak', 'Sutter'], '95953': ['Live Oak', 'Sutter'], '95957': ['Meridian', 'Sutter'], '95960': ['Camptonville', 'Yuba'],
'95961': ['Olivehurst', 'Yuba'], '95962': ['Dobbins', 'Yuba'], '95966': ['Challenge-Brownsville', 'Yuba'], '95972': ['Challenge-Brownsville', 'Yuba'],
'95977': ['Smartsville', 'Yuba'], '95981': ['Camptonville', 'Yuba'], '95982': ['Sutter', 'Sutter'], '95991': ['Rio Oso', 'Sutter'],
'95993': ['Yuba City', 'Sutter'], '96140': ['Carnelian Bay', 'Placer'], '96141': ['Sunnyside-Tahoe City', 'Placer'], '96142': ['Tahoma', 'El Dorado'],
'96143': ['Kings Beach', 'Placer'], '96145': ['Dollar Point', 'Placer'], '96146': ['Sunnyside-Tahoe City', 'Placer'], '96148': ['Tahoe Vista', 'Placer'],
'96150': ['Meyers', 'El Dorado'], '96155': ['Meyers', 'El Dorado'], '96161': ['Carnelian Bay', 'Placer']
};
