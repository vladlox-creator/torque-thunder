// Car makes and models the booking form recognises, used to price a car by its size.
// Each make: [small and sports cars, family cars, SUVs vans and pickups], models separated by |.
// Spelling is forgiving: case, accents, hyphens and spaces are ignored, so "cx5" matches "CX-5".
// A make on this list with a model that isn't asks the customer to describe the car instead.
const CAR_MODELS = {
  'Abarth': ['500|595|695|500C|500e|124 Spider|Punto|Grande Punto', '600e', ''],
  'Acura': ['NSX', 'Integra|ILX|TLX|RLX|TSX|TL|RSX', 'MDX|RDX|ZDX'],
  'Aion': ['', 'S|S Plus|Y|Y Plus|UT|RT|Hyper GT', 'V|LX|Hyper HT'],
  'Aiways': ['', '', 'U5|U6'],
  'Alfa Romeo': ['MiTo|4C|8C|Brera|Spider|Junior', 'Giulietta|Giulia|147|156|159|166|GT|Tonale', 'Stelvio'],
  'Alpine': ['A110|A290', 'A390', ''],
  'Aston Martin': ['Vantage|DB7|DB9|DB11|DB12|DBS|DBS Superleggera|Vanquish|Virage|Rapide|Valkyrie|Valhalla|One-77', '', 'DBX|DBX707'],
  'Audi': ['A1|S1|TT|TTS|TT RS|R8', 'A3|S3|RS3|A4|S4|RS4|A5|S5|RS5|A6|S6|RS6|A7|S7|RS7|A8|S8|e-tron GT|RS e-tron GT|Q2|SQ2|Q3|RS Q3|Q4 e-tron|Q4|A4 Allroad|A6 Allroad|80|100',
    'Q5|SQ5|Q5 Sportback|Q6 e-tron|Q6|Q7|SQ7|Q8|SQ8|RS Q8|Q8 e-tron|e-tron'],
  'Avatr': ['', '12', '11|07|06'],
  'BAIC': ['', 'EU5|U5|X35|X55|Beijing EU7', 'BJ40|BJ60|BJ80|X7'],
  'Bentley': ['Continental|Continental GT|Continental GTC', 'Flying Spur|Mulsanne|Arnage|Brooklands', 'Bentayga'],
  'BMW': ['1 Series|2 Series|Z3|Z4|Z8|i3|i8|M2|114|116|118|120|123|125|128|135|218|220|223|225|228|230|235|240',
    '3 Series|4 Series|5 Series|6 Series|7 Series|8 Series|M3|M4|M5|M6|M8|i4|i5|i7|X1|X2|iX1|iX2|316|318|320|323|325|328|330|335|340|420|428|430|435|440|518|520|523|525|528|530|535|540|545|550|630|635|640|645|650|730|735|740|745|750|760|840|850',
    'X3|X4|X5|X6|X7|XM|iX|iX3|X3 M|X5 M|X6 M'],
  'Buick': ['', 'Regal|LaCrosse|Verano|Encore|Envista|Excelle|GL8', 'Enclave|Envision|Encore GX|Rainier'],
  'BYD': ['Dolphin|Dolphin Mini|Dolphin Surf|Seagull|F0|e1', 'Atto 2|Atto 3|Seal|Seal 05|Seal 06|Seal 6|Han|Han L|Qin|Qin Plus|Qin L|Destroyer 05|Yuan Plus|Yuan Up|Song|Song Pro|M6|e2|e3|F3',
    'Seal U|Sealion 5|Sealion 6|Sealion 7|Song Plus|Song L|Tang|Tang L|Atto 8|Shark'],
  'Cadillac': ['XLR', 'ATS|CTS|CT4|CT5|CT6|DTS|STS|ELR|Celestiq', 'Escalade|XT4|XT5|XT6|SRX|Lyriq|Optiq|Vistiq'],
  'Changan': ['Lumin|Benni', 'CS35|CS35 Plus|Eado|Alsvin|Uni-V', 'CS55|CS75|CS75 Plus|CS85|CS95|Uni-K|Uni-T|Hunter'],
  'Chery': ['QQ|QQ Ice Cream|eQ1|Little Ant', 'Arrizo 5|Arrizo 6|Arrizo 8|Tiggo 2|Tiggo 3|Tiggo 4|Tiggo 4 Pro|Fulwin', 'Tiggo 7|Tiggo 7 Pro|Tiggo 8|Tiggo 8 Pro|Tiggo 9'],
  'Chevrolet': ['Spark|Aveo|Sonic|Matiz|Kalos|Corvette|Camaro|Bolt', 'Cruze|Malibu|Impala|Volt|Orlando|Lacetti|Trax|Bolt EUV|Onix',
    'Equinox|Blazer|Traverse|Tahoe|Suburban|Silverado|Colorado|Trailblazer|Captiva|Express|Avalanche|HHR'],
  'Chrysler': ['Crossfire', '200|300|300C|Sebring|Pacifica|Voyager|Grand Voyager|PT Cruiser|Ypsilon|Delta', 'Aspen'],
  'Citroen': ['C1|C2|C3|DS3|Ami|Saxo|AX|C-Zero|e-C3', 'C4|e-C4|C4 X|C4 Cactus|C4 Picasso|Grand C4 Picasso|C4 SpaceTourer|C5|C5 X|C3 Aircross|C3 Picasso|Xsara|Xsara Picasso|Xantia|DS4|DS5|C-Crosser',
    'C5 Aircross|Berlingo|Dispatch|Relay|SpaceTourer|Jumpy|Jumper|Nemo'],
  'Cupra': ['Raval', 'Born|Leon|Formentor|Ateca', 'Tavascan|Terramar'],
  'Dacia': ['Sandero|Sandero Stepway|Spring|Logan', 'Jogger|Lodgy|Logan MCV', 'Duster|Bigster|Dokker'],
  'Daewoo': ['Matiz|Kalos|Lanos|Tico', 'Nubira|Lacetti|Leganza|Nexia|Espero|Tacuma', ''],
  'Daihatsu': ['Sirion|Charade|Cuore|Copen|Materia|Move|Move Canbus|Tanto|Mira|Mira e:S|Taft|Wake|Thor|Boon|YRV|Ayla|Hijet|Atrai', 'Rocky|Terios|Xenia|Sigra', 'Gran Max'],
  'Datsun': ['Go|redi-GO|240Z|260Z|280Z|Cherry', 'Sunny|Bluebird|on-DO|mi-DO', ''],
  'Deepal': ['', 'SL03|L07', 'S07|S05|G318'],
  'Denza': ['', 'N7|Z9 GT', 'D9|N8|N9|Z9'],
  'Dodge': ['Viper', 'Charger|Challenger|Avenger|Dart|Caliber|Neon|Hornet', 'Durango|Journey|Grand Caravan|Caravan|Nitro|Ram'],
  'Dongfeng': ['Box|Nano', 'Aeolus|Shine|Fengon 500', 'Fengon 580|Fengon ix5|Rich|Mage'],
  'DS': ['DS 3|DS 3 Crossback', 'DS 4|DS 5|DS 9', 'DS 7|DS 7 Crossback|DS 8'],
  'Exeed': ['', '', 'LX|TXL|VX|RX|Sterra ES|Sterra ET'],
  'Ferrari': ['458|488|F8|F8 Tributo|296|SF90|812|Roma|Portofino|California|F12|LaFerrari|Enzo|F40|F50|348|355|360|430|F430|599|612|GTC4Lusso|FF|Daytona SP3|12Cilindri|Amalfi|Testarossa|849 Testarossa',
    '', 'Purosangue'],
  'Fiat': ['500|500C|500e|Panda|Grande Panda|Punto|Grande Punto|Punto Evo|Uno|Seicento|Cinquecento|124 Spider|Topolino|Barchetta', 'Tipo|Bravo|Brava|Stilo|500L|500X|600|600e|Doblo|Qubo|Multipla|Idea|Croma|Sedici',
    'Ducato|Fullback|Freemont|Talento|Scudo|Fiorino'],
  'Fisker': ['', '', 'Ocean'],
  'Ford': ['Fiesta|Ka|StreetKa|Mustang|GT|Cougar|Probe', 'Focus|Mondeo|Fusion|Puma|C-Max|Grand C-Max|B-Max|S-Max|Galaxy|EcoSport|Escort|Sierra|Granada|Orion|Capri|Taurus|Tourneo Connect|Tourneo Courier',
    'Kuga|Edge|Explorer|Expedition|Bronco|Bronco Sport|Escape|Maverick|Ranger|Ranger Raptor|F-150|F-250|F-350|Transit|Transit Custom|Transit Connect|Transit Courier|Tourneo Custom|Mustang Mach-E|Flex|Territory|Everest'],
  'Geely': ['Panda|EX2', 'Emgrand|Coolray|Preface|Galaxy E5|Galaxy L6|Geometry C|Binyue', 'Atlas|Monjaro|Okavango|Tugella|Boyue|Xingyue L|Galaxy L7|Starray|EX5'],
  'Genesis': ['', 'G70|G80|G90', 'GV60|GV70|GV80'],
  'GMC': ['', '', 'Sierra|Canyon|Yukon|Acadia|Terrain|Envoy|Savana|Hummer EV'],
  'Great Wall': ['', '', 'Wingle|Poer|Cannon|Steed|Hover'],
  'Haval': ['', 'Jolion|H2|M6', 'H6|H6 GT|H9|Dargo|F7|Big Dog|Raptor|Xiaolong'],
  'Holden': ['Barina|Spark', 'Commodore|Astra|Cruze', 'Colorado|Captiva|Trailblazer|Acadia'],
  'Honda': ['Jazz|Fit|e|S2000|S660|CR-Z|NSX|Logo|City|Beat|N-Box|N-WGN|N-One|N-Van|Life|Zest|Brio|Amaze',
    'Civic|Civic Type R|Accord|Insight|HR-V|Vezel|ZR-V|FR-V|Freed|Stepwgn|Grace|Stream|Airwave|Prelude|Integra|Odyssey|Shuttle|e:Ny1|WR-V|BR-V|Elevate|Crossroad',
    'CR-V|Pilot|Passport|Ridgeline|Element|Elysion|Prologue'],
  'Hongqi': ['', 'H5|H7|H9|E-QM5|EH7', 'HS3|HS5|HS7|E-HS9|EHS7|HQ9'],
  'Hummer': ['', '', 'H1|H2|H3|EV'],
  'Hyundai': ['i10|Grand i10|i20|i20 N|Getz|Atos|Amica|Inster|Casper|Veloster|Accent|Coupe|Santro|Exter',
    'i30|i30 N|i40|Elantra|Avante|Sonata|Grandeur|Ioniq|Ioniq 6|Kona|Kona N|Kona Electric|Bayon|ix20|Matrix|Venue|Creta|Verna|Aura|Xcent',
    'Tucson|Santa Fe|ix35|Palisade|Ioniq 5|Ioniq 5 N|Ioniq 9|Nexo|Terracan|Santa Cruz|i800|H-1|Staria|Alcazar|Custin|Mufasa'],
  'Ineos': ['', '', 'Grenadier|Quartermaster'],
  'Infiniti': ['', 'Q30|Q50|Q60|Q70|G35|G37', 'QX30|QX50|QX55|QX60|QX70|QX80|FX|EX'],
  'Isuzu': ['', '', 'D-Max|MU-X|MU-7|Trooper|Rodeo|Bighorn|Panther|Elf'],
  'Iveco': ['', '', 'Daily'],
  'JAC': ['J2|iEV|E10X', 'J7|Sei 2|JS3', 'JS4|JS6|T6|T8|T9|Sunray|Refine'],
  'Jaecoo': ['', '', '5|J5|7|J7|8|J8'],
  'Jaguar': ['F-Type|XK|XKR', 'XE|XF|XJ|X-Type|S-Type|E-Pace', 'F-Pace|I-Pace'],
  'Jeep': ['', 'Renegade|Avenger|Compass', 'Wrangler|Cherokee|Grand Cherokee|Gladiator|Wagoneer|Grand Wagoneer|Commander|Patriot|Liberty'],
  'Jetour': ['', '', 'X50|X70|X90|Dashing|Traveller|T1|T2'],
  'KGM': ['', 'Tivoli', 'Rexton|Korando|Musso|Torres|Rodius|Kyron|Actyon'],
  'Kia': ['Picanto|Morning|Rio|Pride|Ray', "Ceed|Cee'd|ProCeed|XCeed|Optima|K3|K5|K8|K9|Stinger|Niro|e-Niro|Soul|Stonic|Carens|Venga|EV3|EV4|Forte|Cerato|Seltos|Sonet|Syros",
    'Sportage|Sorento|EV5|EV6|EV9|Telluride|Carnival|Sedona|Mohave|PV5'],
  'Lada': ['Granta|Kalina|Oka', 'Vesta|Priora|Largus|Samara|2107', 'Niva|4x4|Niva Travel|XRAY'],
  'Lamborghini': ['Huracan|Aventador|Revuelto|Temerario|Gallardo|Murcielago|Countach|Diablo|Sian', '', 'Urus'],
  'Lancia': ['Ypsilon|Musa', 'Delta|Lybra|Thema|Thesis', ''],
  'Land Rover': ['', '', 'Defender|Discovery|Discovery Sport|Range Rover|Range Rover Sport|Range Rover Velar|Range Rover Evoque|Freelander'],
  'Leapmotor': ['T03', 'C01|B10|B05', 'C10|C11|C16'],
  'LEVC': ['', '', 'TX|VN5'],
  'Lexus': ['LC|LFA|SC', 'CT|IS|ES|GS|LS|RC|UX|LBX|HS', 'NX|RX|GX|LX|RZ|TX|LM'],
  'Li Auto': ['', '', 'L6|L7|L8|L9|i6|i8|Mega|One'],
  'Lincoln': ['', 'MKZ|Continental|Town Car', 'Navigator|Aviator|Nautilus|Corsair|MKX|MKC|MKT'],
  'Lotus': ['Elise|Exige|Evora|Emira|Evija|Esprit|Elan|Europa', 'Emeya', 'Eletre'],
  'Lucid': ['', 'Air', 'Gravity'],
  'Lynk & Co': ['', '02|03|06|Z10', '01|05|08|09|900'],
  'Mahindra': ['KUV100', 'XUV 3XO|XUV300|Marazzo|BE 6', 'Scorpio|Scorpio N|XUV700|XUV500|Thar|Bolero|XEV 9e'],
  'Maserati': ['MC20|GranTurismo|GranCabrio|MCPura|Spyder|Coupe', 'Ghibli|Quattroporte', 'Levante|Grecale'],
  'Maxus': ['', '', 'T60|T90|eT90|Deliver 9|eDeliver 3|eDeliver 9|D60|D90|G10|G50|Mifa 9|Euniq 6|V80'],
  'Mazda': ['2|MX-5|Miata|Roadster|RX-7|RX-8|121|Demio|Carol|Flair|AZ-1', '3|6|5|323|626|Premacy|Axela|Atenza|Biante|MPV|Verisa|Familia|MX-30|CX-3|CX-30',
    'CX-5|CX-50|CX-60|CX-70|CX-7|CX-8|CX-80|CX-9|CX-90|BT-50|Tribute|Bongo'],
  'McLaren': ['540C|570S|570GT|600LT|620R|650S|675LT|720S|750S|765LT|Artura|GT|GTS|P1|Senna|Elva|Speedtail|MP4-12C|12C|W1|F1', '', ''],
  'Mercedes-Benz': ['SLK|SLC|SL|AMG GT|SLS|SLR',
    'A-Class|B-Class|C-Class|E-Class|S-Class|CLA|CLS|CLK|CL|GLA|EQA|EQE|EQS|A 160|A 180|A 200|A 220|A 250|A 35|A 45|B 180|B 200|C 180|C 200|C 220|C 250|C 300|C 350|C 43|C 63|E 200|E 220|E 250|E 300|E 350|E 400|E 53|E 63|S 350|S 400|S 500|S 580|S 63',
    'GLB|GLC|GLE|GLS|GLK|G-Class|G Wagon|ML|M-Class|GL|EQB|EQC|EQE SUV|EQS SUV|Sprinter|Vito|V-Class|Citan|X-Class|Viano|eVito|eSprinter|T-Class'],
  'MG': ['3|Cyberster|TF|ZR|F', '4|5|6|ZS|ZT|S5|ZS EV|GT|One', 'HS|Marvel R|RX5|RX8|7|HS PHEV|IM5|IM6|Gloster|Hector|Extender'],
  'Mini': ['Cooper|Cooper S|One|Hatch|Convertible|Coupe|Roadster|Clubman|Paceman|Aceman|John Cooper Works|Electric', 'Countryman', ''],
  'Mitsubishi': ['Mirage|Space Star|Colt|i-MiEV|i|3000GT|eK Wagon|eK X|eK Space|Delica Mini|Minica',
    'Lancer|Lancer Evolution|ASX|RVR|Eclipse Cross|Grandis|Carisma|Galant|Xpander|Attrage|Dion',
    'Outlander|Shogun|Pajero|Montero|Shogun Sport|Pajero Sport|Montero Sport|L200|Triton|Delica|Delica D:5|Xforce|Destinator'],
  'NIO': ['', 'ET5|ET5 Touring|ET7|ET9', 'ES6|ES7|ES8|EC6|EC7|EL6|EL7|EL8|L60'],
  'Nissan': ['Micra|March|Note|Pixo|Cube|Dayz|Roox|Sakura|Moco|Figaro|Silvia|Fairlady Z|350Z|370Z|Z|GT-R',
    'Leaf|Juke|Kicks|Pulsar|Almera|Primera|Sentra|Sylphy|Altima|Teana|Maxima|Skyline|Tiida|Versa|Bluebird|Serena|Lafesta|Wingroad|Magnite|Kait',
    'Qashqai|Dualis|X-Trail|Rogue|Murano|Pathfinder|Xterra|Navara|Frontier|Titan|Ariya|Patrol|Safari|Armada|Terrano|Elgrand|Caravan|NV350|Primastar|Interstar|NV200|e-NV200|NV300|NV400|Townstar'],
  'Omoda': ['', '3|5|E5|C5|7', '9'],
  'Opel': ['Corsa|Adam|Agila|Karl|Tigra|Speedster|GT', 'Astra|Insignia|Vectra|Zafira|Meriva|Mokka|Crossland|Crossland X|Frontera|Cascada|Ampera|Kadett|Omega',
    'Grandland|Grandland X|Antara|Combo|Vivaro|Movano|Zafira Life'],
  'Ora': ['Funky Cat|03|Good Cat|Ballet Cat|Black Cat|White Cat', 'Lightning Cat|07|5', ''],
  'Perodua': ['Myvi|Axia|Bezza|Kancil|Viva|Kelisa', 'Alza|Aruz|Ativa', ''],
  'Peugeot': ['106|107|108|206|207|208|e-208|1007|RCZ', '306|307|308|e-308|406|407|408|508|2008|e-2008|807',
    '3008|e-3008|5008|e-5008|4007|4008|Rifter|Partner|Expert|Boxer|Traveller|Landtrek'],
  'Polestar': ['', '1|2', '3|4'],
  'Pontiac': ['Solstice|Fiero|Firebird', 'G6|Grand Am|Grand Prix|Vibe|Bonneville|GTO', 'Aztek|Torrent|Montana'],
  'Porsche': ['911|718|Boxster|Cayman|Carrera|Carrera GT|918|944|928|968', 'Panamera|Taycan', 'Cayenne|Macan'],
  'Proton': ['Saga|Iriz', 'Persona|Preve|Exora|S70|Wira|Waja', 'X50|X70|X90|e.MAS 7'],
  'Ram': ['', '', '1500|2500|3500|ProMaster|ProMaster City|Dakota'],
  'Renault': ['Clio|Twingo|Zoe|5|R5|4|R4|Wind|Modus|Kwid', 'Megane|Megane E-Tech|Captur|Scenic|Grand Scenic|Laguna|Fluence|Talisman|Arkana|Symbioz|Kangoo Passenger|Kiger|Triber',
    'Austral|Kadjar|Koleos|Espace|Rafale|Kangoo|Trafic|Master|Alaskan'],
  'Rivian': ['', '', 'R1T|R1S|R2|R3'],
  'Rolls-Royce': ['', 'Ghost|Phantom|Wraith|Dawn|Spectre|Silver Shadow|Silver Spur', 'Cullinan'],
  'Rover': ['25|Metro|100|Mini', '45|75|200|400|600|800|214|216', ''],
  'Saab': ['', '9-3|9-5|900|9000', '9-7X'],
  'Scion': ['iQ|xA|FR-S|tC', 'xB|xD|iM|iA', ''],
  'Seat': ['Ibiza|Mii|Arosa', 'Leon|Toledo|Arona|Altea|Exeo|Cordoba|Alhambra', 'Ateca|Tarraco'],
  'Skoda': ['Fabia|Citigo|Citigo e iV', 'Octavia|Superb|Scala|Rapid|Kamiq|Roomster|Yeti|Felicia|Epiq|Kushaq|Slavia', 'Kodiaq|Karoq|Enyaq|Elroq|Kylaq'],
  'Smart': ['Fortwo|Forfour|Roadster|EQ Fortwo|EQ Forfour', '1|3', '5'],
  'Subaru': ['BRZ|Justy|Pleo|R2|Stella|Rex', 'Impreza|Legacy|WRX|WRX STI|WRX S4|Levorg|Levorg Layback|XV|Crosstrek|Exiga|Trezia', 'Forester|Outback|Ascent|Solterra|Tribeca'],
  'Suzuki': ['Swift|Ignis|Alto|Celerio|Splash|Jimny|Jimny Sierra|Baleno|Wagon R|Cappuccino|Hustler|Spacia|Lapin|Every|Cervo|Kei|Dzire|S-Presso',
    'SX4|S-Cross|Vitara|e Vitara|Liana|Kizashi|Swace|Ertiga|XL6|Fronx|Brezza|Solio|Landy|Ciaz|Eeco', 'Grand Vitara|Escudo|Across|XL7|Invicto'],
  'Tank': ['', '', '300|400|500|700'],
  'Tata': ['Nano|Tiago|Altroz|Punch|Indica', 'Tigor|Nexon|Indigo|Curvv', 'Harrier|Safari|Sierra|Hexa|Xenon'],
  'Tesla': ['Roadster', 'Model 3|Model S', 'Model X|Model Y|Cybertruck'],
  'Toyota': ['Aygo|Aygo X|Yaris|GR Yaris|Vitz|Passo|Roomy|iQ|GR86|GT86|86|Supra|GR Supra|MR2|Celica|Starlet',
    'Corolla|GR Corolla|Corolla Touring|Corolla Fielder|Corolla Axio|Auris|Avensis|Camry|Crown|Mark X|Allion|Premio|Prius|Prius+|Prius Alpha|Aqua|C-HR|Yaris Cross|Raize|Sienta|Noah|Voxy|Estima|Wish|Isis|Verso|Corolla Cross|Mirai|Urban Cruiser|Century|bZ3',
    'RAV4|Harrier|Land Cruiser|Land Cruiser Prado|Prado|Land Cruiser 70|Hilux|Hilux Surf|Highlander|Grand Highlander|Sequoia|Tundra|Tacoma|4Runner|bZ4X|bZ|Proace|Proace City|Proace Max|Hiace|Granvia|Sienna|Alphard|Vellfire|Fortuner|Innova|Previa|FJ Cruiser|Venza'],
  'Vauxhall': ['Corsa|Corsa-e|Adam|Agila|Viva|Karl|Tigra|VXR8', 'Astra|Insignia|Vectra|Zafira|Meriva|Mokka|Crossland|Crossland X|Frontera|Cascada|Ampera|Cavalier|Omega',
    'Grandland|Grandland X|Antara|Combo|Vivaro|Movano|Zafira Life'],
  'VinFast': ['VF 3|VF 5|Fadil', 'VF 6|Lux A2.0', 'VF 7|VF 8|VF 9|Lux SA2.0|VF e34'],
  'Volkswagen': ['Polo|Up|e-Up|Lupo|Fox|Beetle|Scirocco|ID.2', 'Golf|e-Golf|Jetta|Passat|Arteon|Bora|Touran|Sharan|T-Roc|T-Cross|Taigo|ID.3|ID.7|Eos|CC|Corrado|Virtus|Lavida|Sagitar',
    'Tiguan|Tiguan Allspace|Touareg|Atlas|ID.4|ID.5|ID.6|ID. Buzz|Amarok|Transporter|Caddy|Crafter|Caravelle|Multivan|California|Tayron|Teramont|Taos'],
  'Volvo': ['C30|C70|EX30', 'S40|S60|S80|S90|V40|V50|V60|V70|V90|XC40|EX40|C40|EC40|ES90|850|240', 'XC60|XC70|XC90|EX90'],
  'Voyah': ['', 'Courage|Zhiyin|Passion', 'Free|Dreamer'],
  'Wey': ['', '', 'Coffee 01|Coffee 02|Mocha|Latte|Macchiato|VV5|VV6|VV7|Lanshan|Gaoshan'],
  'Wuling': ['Hongguang Mini EV|Mini EV|Air ev|Bingo|Binguo|Nano EV', '', 'Almaz|Hongguang|Confero|Cortez'],
  'Xiaomi': ['', 'SU7|SU7 Ultra', 'YU7'],
  'Xpeng': ['', 'P5|P7|P7+|Mona M03|M03', 'G3|G6|G7|G9|X9'],
  'Zeekr': ['', '001|007|X|Mix', '7X|009|9X'],
};

// Other names people type for a make
const CAR_ALIASES = {
  'vw': 'Volkswagen', 'merc': 'Mercedes-Benz', 'mercedes': 'Mercedes-Benz', 'benz': 'Mercedes-Benz', 'chevy': 'Chevrolet',
  'range rover': 'Land Rover', 'landrover': 'Land Rover', 'alfa': 'Alfa Romeo', 'aston': 'Aston Martin', 'lambo': 'Lamborghini',
  'rolls': 'Rolls-Royce', 'ssangyong': 'KGM', 'gwm': 'Great Wall', 'gac': 'Aion', 'lynk': 'Lynk & Co', 'ldv': 'Maxus',
  'li': 'Li Auto', 'lixiang': 'Li Auto', 'xiaopeng': 'Xpeng', 'maruti': 'Suzuki',
};

// Suggested first, in this order; every other model follows in list order
const CAR_POPULAR = ('Ford Fiesta|Ford Focus|Volkswagen Golf|Volkswagen Polo|Vauxhall Corsa|Toyota Corolla|Toyota Yaris|Nissan Qashqai|'
  + 'Ford Puma|Ford Kuga|Kia Sportage|Hyundai Tucson|Toyota RAV4|Tesla Model Y|Tesla Model 3|Volkswagen Tiguan|Honda Civic|Honda CR-V|'
  + 'Honda Jazz|Mini Cooper|BMW 3 Series|BMW 1 Series|BMW X5|BMW 5 Series|Audi A3|Audi A4|Audi Q5|Mercedes-Benz C-Class|Mercedes-Benz A-Class|'
  + 'Mercedes-Benz E-Class|Mercedes-Benz GLC|Nissan Juke|Nissan Micra|Peugeot 208|Peugeot 2008|Peugeot 3008|Renault Clio|Renault Captur|'
  + 'Dacia Sandero|Dacia Duster|Skoda Octavia|Skoda Fabia|Seat Ibiza|Seat Leon|Fiat 500|Fiat Panda|Citroen C3|Kia Picanto|Kia Ceed|Kia Niro|'
  + 'Hyundai i10|Hyundai i20|Hyundai i30|Hyundai Kona|Mazda CX-5|Mazda 3|Mazda MX-5|Suzuki Swift|Suzuki Vitara|Mitsubishi Outlander|'
  + 'Subaru Forester|Subaru Outback|Volvo XC40|Volvo XC60|Volvo XC90|Land Rover Range Rover Evoque|Land Rover Defender|'
  + 'Land Rover Range Rover Sport|Jeep Wrangler|Ford Ranger|Ford Transit|Ford Mustang|Toyota Hilux|Toyota Prius|Toyota C-HR|Toyota Camry|'
  + 'Toyota Land Cruiser|Lexus RX|Lexus NX|Porsche 911|Porsche Cayenne|Vauxhall Astra|Vauxhall Mokka|Volkswagen T-Roc|Volkswagen Passat|'
  + 'Volkswagen Transporter|Mercedes-Benz Sprinter|MG ZS|MG 4|MG HS|BYD Atto 3|BYD Seal|BYD Dolphin|BYD Song Plus|BYD Qin Plus|'
  + 'Chery Tiggo 7|Chery Tiggo 8|Omoda 5|Jaecoo 7|Geely Coolray|Geely Monjaro|Haval H6|Haval Jolion|Great Wall Cannon|Changan CS75|'
  + 'Xpeng G6|NIO ES6|Zeekr 001|Li Auto L9|Xiaomi SU7|Leapmotor C10|Toyota Aqua|Honda N-Box|Honda Vezel|Honda Freed|Nissan Serena|'
  + 'Nissan Note|Toyota Sienta|Toyota Noah|Toyota Voxy|Toyota Alphard|Toyota Harrier|Toyota Land Cruiser Prado|Suzuki Hustler|'
  + 'Suzuki Spacia|Daihatsu Tanto|Daihatsu Mira|Honda Accord|Nissan X-Trail|Nissan Leaf|Hyundai Santa Fe|Kia Sorento|Tata Nexon|'
  + 'Mahindra Scorpio').split('|');

// Works out a typed car's size group, which sets its price
const SIZES = ['small', 'family', 'large'];
// Case, accents, hyphens and spacing don't matter: "Mazda3", "mazda-3" and "Mazda 3" all become "mazda 3"
const norm = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  .replace(/(?<=[a-z])(?=\d)|(?<=\d)(?=[a-z])/g, ' ').replace(/[^a-z0-9]+/g, ' ').trim();
const has = (text, key) => ` ${text} `.includes(` ${key} `);
const CARS = Object.entries(CAR_MODELS).map(([make, groups]) => ({
  make,
  keys: [make, ...Object.keys(CAR_ALIASES).filter((a) => CAR_ALIASES[a] === make)].map(norm),
  models: groups.flatMap((list, i) => list.split('|').filter(Boolean).map((m) => ({ name: m, key: norm(m), size: SIZES[i] }))),
}));
// { size } for a car we know, with the make if it was left out, { unknown } for a known make with a model we don't have, otherwise { error }
const checkCar = (raw) => {
  const text = norm(raw);
  if (text.length < 2) return { error: 'Which car is it? Make and model, e.g. Ford Focus.' };
  const makes = CARS.filter((c) => c.keys.some((k) => has(text, k)));
  for (const { models } of makes) {
    // Longest match wins, so "Range Rover Sport" beats "Range Rover"
    const model = models.filter((m) => has(text, m.key)).sort((a, b) => b.key.length - a.key.length)[0];
    if (model) return { size: model.size };
  }
  if (!makes.length) {
    // "Golf" or "Golf GTI" without the make: fine when only one make has a model with that name
    const found = CARS.flatMap(({ make, models }) => models.filter((m) => `${text} `.startsWith(`${m.key} `)).map((m) => ({ make, ...m })));
    const longest = Math.max(...found.map((m) => m.key.length));
    const [best, other] = found.filter((m) => m.key.length === longest);
    if (best && !other) return { size: best.size, make: best.make };
  }
  if (!makes.length) return { error: "We couldn't find this make. Start with the make, e.g. Ford Focus." };
  const { make, keys } = makes[0];
  const model = keys.reduce((t, k) => ` ${t} `.replace(` ${k} `, ' ').trim(), text);
  return model ? { unknown: true } : { error: `Which ${make}? Add the model too.` };
};
