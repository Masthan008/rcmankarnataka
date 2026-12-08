-- Existing local catalogue seed. Safe to run more than once.
insert into public.products (
  slug, name, subtitle, category_slug, vehicle_type_label, price, original_price,
  availability, availability_label, is_featured, is_bestseller, is_new_arrival,
  is_sample_listing, is_published, images, image_public_ids, video_url, video_public_id,
  description, highlights, specs, created_at
) values
(
  'titan-18-monster-truck-demo', 'Titan 1/8 Monster Truck', 'Heavy-Chassis Off-Road Basher',
  'monster-trucks', 'Monster Truck', 18990,
  21490, 'sample-available',
  'Available', true,
  false, false, true, true,
  array['/images/products/titan-monster-truck.jpg', '/images/categories/monster-trucks.jpg']::text[], array[]::text[], null, null,
  'Flagship 1/8 scale matte black and racing red monster truck with tall ground clearance, anodized coilover suspension, and deep-lugged tires for rugged terrain.', array['Long-travel coilover suspension setup', 'Oversized deep-lugged all-terrain tires', 'Reinforced chassis for gravel, dirt, and ramps']::text[], '{"vehicleType":"RC Monster Truck","scale":"1/8 Scale","driveSystem":"4WD Shaft Drive","batteryDetails":"Rechargeable LiPo / Li-Ion Pack","controlRange":"2.4GHz Radio Control","topSpeed":"High-Torque Basher Setup","recommendedAge":"14+ years","chargingTime":"Standard USB / Balance Charger","includedAccessories":["2.4GHz Pistol Transmitter","Rechargeable Battery & Charger","User Manual"]}'::jsonb,
  '2026-12-01'::timestamptz
),
(
  'crusher-6x6-heavy-hauler-demo', 'Crusher 6x6 Heavy Truck', 'Six-Wheel Utility Monster Build',
  'monster-trucks', '6x6 Monster Truck', 24990,
  null, 'sample-available',
  'Available', false,
  true, false, true, true,
  array['/images/products/crusher-6x6.jpg', '/images/categories/monster-trucks.jpg']::text[], array[]::text[], null, null,
  'Triple-axle 6x6 heavy monster truck finished in matte charcoal and electric orange accents, built for high-traction trail climbs and heavy utility presence.', array['Triple-axle 6-wheel configuration', 'High-grip beadlock-style tires', 'Durable steel-look chassis rails']::text[], '{"vehicleType":"6x6 RC Heavy Monster Truck","scale":"1/8 Scale","driveSystem":"6WD Multi-Axle","batteryDetails":"Rechargeable Pack","controlRange":"2.4GHz Radio Control","topSpeed":"Heavy-Torque Utility Drive","recommendedAge":"14+ years","chargingTime":"Standard Charger","includedAccessories":["2.4GHz Transmitter","Battery & Charger","Spare Body Clips"]}'::jsonb,
  '2026-11-28'::timestamptz
),
(
  'baja-apex-offroad-buggy-demo', 'Baja Apex Desert Buggy', 'High-Speed Dirt & Gravel Buggy',
  'off-road', 'Off-Road Buggy', 14490,
  16200, 'sample-available',
  'Available', true,
  false, false, true, true,
  array['/images/products/baja-buggy.jpg', '/images/categories/off-road.jpg']::text[], array[]::text[], null, null,
  'Electric orange and carbon-black off-road desert buggy featuring a rear downforce wing and wide-track independent suspension arms for fast dirt cornering.', array['Low center-of-gravity buggy stance', 'Independent front and rear shock towers', 'High-downforce rear wing']::text[], '{"vehicleType":"RC Off-Road Buggy","scale":"1/10 Scale","driveSystem":"4WD Independent Suspension","batteryDetails":"Rechargeable Battery Pack","controlRange":"2.4GHz Radio Control","topSpeed":"High-Speed Dirt Setup","recommendedAge":"12+ years","chargingTime":"Standard Charger","includedAccessories":["2.4GHz Radio Controller","Rechargeable Battery","Charger"]}'::jsonb,
  '2026-11-25'::timestamptz
),
(
  'dune-rally-short-course-demo', 'Dune Rally Short-Course', 'Trophy Desert Truck Silhouette',
  'off-road', 'Short Course Truck', 16490,
  null, 'sample-available',
  'Available', false,
  false, true, true, true,
  array['/images/products/dune-rally-sct.jpg', '/images/categories/off-road.jpg']::text[], array[]::text[], null, null,
  'Rally-inspired short-course desert truck with dual rear spare tire cage styling, full-fender body shell, and long-travel suspension.', array['Short-course desert trophy truck styling', 'Full-fender body shell protects wheel arches', 'Twin rear spare wheels in roll cage']::text[], '{"vehicleType":"Short Course RC Truck","scale":"1/10 Scale","driveSystem":"4WD","batteryDetails":"Rechargeable Battery Pack","controlRange":"2.4GHz Radio Control","topSpeed":"All-Terrain Trophy Setup","recommendedAge":"12+ years","chargingTime":"Standard Charger","includedAccessories":["Transmitter","Battery & Charger","Instruction Manual"]}'::jsonb,
  '2026-11-22'::timestamptz
),
(
  'apex-widebody-drift-coupe-demo', 'Apex Widebody Drift Coupe', 'Street-Spec Sideways Chassis',
  'drift-cars', 'Drift Coupe', 11990,
  13500, 'sample-available',
  'Available', true,
  false, false, true, true,
  array['/images/categories/drift-cars.jpg', '/images/categories/racing-cars.jpg']::text[], array[]::text[], null, null,
  '1/10 widebody street drift coupe built around crisp tarmac transitions, low-profile slick drift tires, and aggressive aero styling.', array['Widebody coupe silhouette with rear wing', 'Precision steering angle for controlled slides', 'Smooth indoor & asphalt drift balance']::text[], '{"vehicleType":"RC Drift Car","scale":"1/10 Scale","driveSystem":"AWD / RWD Drift Setup","batteryDetails":"Rechargeable Battery Pack","controlRange":"2.4GHz Radio Control","topSpeed":"Tarmac Drift Tuned","recommendedAge":"12+ years","chargingTime":"Standard Charger","includedAccessories":["2.4GHz Transmitter","Drift Tire Set","Charger & Battery"]}'::jsonb,
  '2026-11-20'::timestamptz
),
(
  'touge-noir-street-drifter-demo', 'Touge Noir Street Drifter', 'Low-Profile Asphalt Drift Build',
  'drift-cars', 'Street Drift Car', 9490,
  null, 'sample-unavailable',
  'Currently Unavailable', false,
  false, false, true, true,
  array['/images/categories/drift-cars.jpg', '/images/categories/racing-cars.jpg']::text[], array[]::text[], null, null,
  'Low-profile street drifter engineered for smooth asphalt corners and indoor drift layouts. Enquire via WhatsApp for restock updates.', array['Sleek low-slung street stance', 'Hard-compound drift tires for predictable slip', 'WhatsApp restock notifications available']::text[], '{"vehicleType":"RC Street Drift Car","scale":"1/10 Scale","driveSystem":"4WD Drift Chassis","batteryDetails":"Rechargeable Pack","controlRange":"2.4GHz Radio Control","topSpeed":"Drift Spec","recommendedAge":"12+ years","chargingTime":"Standard Charger","includedAccessories":["Transmitter","Extra Drift Wheels"]}'::jsonb,
  '2026-11-14'::timestamptz
),
(
  'circuit-gt-endurance-racer-demo', 'Circuit GT Endurance Racer', 'On-Road Aerodynamic GT Platform',
  'racing-cars', 'GT Track Racer', 15990,
  17990, 'sample-available',
  'Available', false,
  true, false, true, true,
  array['/images/categories/racing-cars.jpg', '/images/categories/drift-cars.jpg']::text[], array[]::text[], null, null,
  'Track-focused GT racer with front splitter, rear diffuser aerodynamics, and asphalt-tuned ride height for sharp apex response.', array['Endurance GT aerodynamic profile', 'High-grip on-road racing slicks', 'Low ride height for asphalt stability']::text[], '{"vehicleType":"RC On-Road GT Racing Car","scale":"1/8 Scale","driveSystem":"4WD Track Drive","batteryDetails":"Rechargeable Pack","controlRange":"2.4GHz Radio Control","topSpeed":"Circuit Track Setup","recommendedAge":"14+ years","chargingTime":"Standard Charger","includedAccessories":["2.4GHz Transmitter","Battery & Charger","Manual"]}'::jsonb,
  '2026-11-18'::timestamptz
),
(
  'tarmac-rs-touring-pro-demo', 'Tarmac RS Touring Spec', 'Lightweight Asphalt Circuit Car',
  'racing-cars', 'Touring Racer', 12990,
  null, 'sample-available',
  'Available', false,
  false, false, true, true,
  array['/images/categories/racing-cars.jpg', '/images/categories/stunt-cars.jpg']::text[], array[]::text[], null, null,
  'Lightweight asphalt touring car built for tight hairpin turn-in and responsive throttle control on smooth paved surfaces.', array['Touring car geometry & low ride height', 'Responsive proportional steering', 'Balanced front/rear weight distribution']::text[], '{"vehicleType":"RC Touring Car","scale":"1/10 Scale","driveSystem":"4WD","batteryDetails":"Rechargeable Pack","controlRange":"2.4GHz Radio Control","topSpeed":"On-Road Touring Setup","recommendedAge":"12+ years","chargingTime":"Standard Charger","includedAccessories":["Transmitter","Battery Pack"]}'::jsonb,
  '2026-11-10'::timestamptz
),
(
  'granite-4x4-scale-crawler-demo', 'Granite 4x4 Trail Crawler', 'Articulated Rock & Overland Rig',
  'crawlers', 'Rock Crawler', 17490,
  19490, 'sample-available',
  'Available', true,
  false, false, true, true,
  array['/images/categories/crawlers.jpg', '/images/categories/monster-trucks.jpg']::text[], array[]::text[], null, null,
  'Scale 4x4 overland rock crawler featuring beadlock-style wheels, roof rack, LED lightbar, and high-articulation solid axles for steep rock lines.', array['Scale overland roof rack & cage details', 'High-articulation suspension travel', 'Built for technical rock & trail sections']::text[], '{"vehicleType":"RC 4x4 Rock Crawler","scale":"1/10 Scale","driveSystem":"4WD High-Torque Crawler","batteryDetails":"Rechargeable Pack","controlRange":"2.4GHz Proportional Control","topSpeed":"High-Torque Trail Crawl","recommendedAge":"12+ years","chargingTime":"Standard Charger","includedAccessories":["Proportional Transmitter","Battery & Charger","Scale Trail Accessories"]}'::jsonb,
  '2026-11-16'::timestamptz
),
(
  'western-ghats-expedition-4x4-demo', 'Ridge Trail Expedition 4x4', 'Long-Wheelbase Rock Climber',
  'crawlers', 'Expedition Crawler', 15290,
  null, 'sample-unavailable',
  'Currently Unavailable', false,
  false, false, true, true,
  array['/images/categories/crawlers.jpg', '/images/categories/off-road.jpg']::text[], array[]::text[], null, null,
  'Expedition-style 4x4 trail crawler built for mossy rocks, stream beds, and long outdoor trail runs.', array['Scale expedition roof hardware', 'Soft-compound rock-crawling tires', 'High-torque low-speed gearing']::text[], '{"vehicleType":"RC Trail Crawler","scale":"1/10 Scale","driveSystem":"4WD","batteryDetails":"Rechargeable Pack","controlRange":"2.4GHz Radio Control","topSpeed":"Trail Crawl Setup","recommendedAge":"12+ years","chargingTime":"Standard Charger","includedAccessories":["Transmitter","Manual"]}'::jsonb,
  '2026-11-08'::timestamptz
),
(
  'vortex-wheelie-stunt-truggy-demo', 'Vortex Stunt Truggy', 'Ramp-Ready Wheelie & Jump Platform',
  'stunt-cars', 'Stunt Truggy', 13490,
  14990, 'sample-available',
  'Available', false,
  true, false, true, true,
  array['/images/products/vortex-stunt-truggy.jpg', '/images/categories/stunt-cars.jpg']::text[], array[]::text[], null, null,
  'Racing red and black stunt truggy complete with deep chevron tires, rear wing, and wheelie bar for high-energy jumps and backyard stunts.', array['Rear wheelie bar & impact-resistant bumper', 'Wide chevron tires for dirt or park ramps', 'Punchy acceleration for quick launches']::text[], '{"vehicleType":"RC Stunt Truggy","scale":"1/10 Scale","driveSystem":"4WD Stunt Setup","batteryDetails":"Rechargeable Pack","controlRange":"2.4GHz Radio Control","topSpeed":"High-Acceleration Stunt Spec","recommendedAge":"10+ years","chargingTime":"Standard Charger","includedAccessories":["2.4GHz Transmitter","Wheelie Bar Installed","Battery & Charger"]}'::jsonb,
  '2026-11-27'::timestamptz
),
(
  'nitro-style-air-jumper-demo', 'Rampage Freestyle Stunt Rig', 'All-Surface Freestyle Basher',
  'stunt-cars', 'Freestyle Stunt Car', 8990,
  null, 'sample-available',
  'Available', false,
  false, false, true, true,
  array['/images/categories/stunt-cars.jpg', '/images/products/vortex-stunt-truggy.jpg']::text[], array[]::text[], null, null,
  'Compact freestyle stunt rig built for park ramps, hardpack dirt jumps, and agile landings.', array['Compact freestyle wheelbase', 'Impact-absorbing suspension arms', 'Easy-handling 2.4GHz control']::text[], '{"vehicleType":"RC Stunt Car","scale":"1/10 Scale","driveSystem":"4WD","batteryDetails":"Rechargeable Pack","controlRange":"2.4GHz Radio Control","topSpeed":"Freestyle Setup","recommendedAge":"8+ years","chargingTime":"Standard Charger","includedAccessories":["Transmitter","Battery & Charger"]}'::jsonb,
  '2026-11-05'::timestamptz
),
(
  'titan-14-rc-excavator-demo', 'Titan 1/14 RC Excavator', 'Multi-Channel Tracked Digger',
  'construction-toys', 'RC Excavator', 12490,
  14290, 'sample-available',
  'Available', false,
  true, false, true, true,
  array['/images/categories/construction-toys.jpg', '/images/products/crusher-6x6.jpg']::text[], array[]::text[], null, null,
  '1/14 scale tracked RC construction excavator with independent boom, arm, metal-look bucket, and 360-degree cab rotation.', array['Tracked undercarriage & articulated digging arm', 'Independent boom, stick, and bucket control', 'Realistic site work operation']::text[], '{"vehicleType":"RC Construction Excavator","scale":"1/14 Scale","driveSystem":"Dual Track Crawler Drive","batteryDetails":"Rechargeable Battery Pack","controlRange":"Multi-Channel 2.4GHz","topSpeed":"Precision Hydraulic-Style Operation","recommendedAge":"8+ years","chargingTime":"USB Charger","includedAccessories":["Multi-Channel Transmitter","Rechargeable Battery & USB Charger","User Manual"]}'::jsonb,
  '2026-12-03'::timestamptz
),
(
  'quarry-6wd-rc-dump-hauler-demo', 'Quarry 6WD RC Dump Hauler', 'Heavy-Duty Tipping Site Truck',
  'construction-toys', 'RC Dump Truck', 10990,
  null, 'sample-available',
  'Available', false,
  false, true, true, true,
  array['/images/products/crusher-6x6.jpg', '/images/categories/construction-toys.jpg']::text[], array[]::text[], null, null,
  '6-wheel heavy RC construction tipper truck built to haul sand, gravel, and scale site loads alongside RC excavators.', array['6x6 heavy-hauler axle layout', 'Motorized tipping dump bed', 'Pairs with 1/14 scale RC excavators']::text[], '{"vehicleType":"RC Construction Dump Truck","scale":"1/14 Scale","driveSystem":"6WD Heavy Haul","batteryDetails":"Rechargeable Pack","controlRange":"2.4GHz Radio Control","topSpeed":"Heavy Haul Drive","recommendedAge":"8+ years","chargingTime":"Standard Charger","includedAccessories":["2.4GHz Transmitter","Battery & Charger"]}'::jsonb,
  '2026-12-02'::timestamptz
),
(
  'gravel-spec-wheelie-rally-demo', 'Montero Rally-Raid Edition', 'Classic Rally & Wheelie Trail Rig',
  'rally-cars', 'Rally Raid RC', 13990,
  15490, 'sample-available',
  'Available', true,
  false, false, true, true,
  array['/images/categories/rally-cars.jpg', '/images/products/dune-rally-sct.jpg']::text[], array[]::text[], null, null,
  'Retro rally-raid RC silhouette featuring roof-mounted rally spotlights, bullbar front bumper, and oversized all-terrain chevron tires.', array['Rally-raid roof light pods & bullbar styling', 'Mixed gravel & tarmac versatility', 'High-grip chevron tread tires']::text[], '{"vehicleType":"RC Rally-Raid Vehicle","scale":"1/10 Scale","driveSystem":"Rally Drive","batteryDetails":"Rechargeable Pack","controlRange":"2.4GHz Radio Control","topSpeed":"Mixed-Surface Rally Setup","recommendedAge":"12+ years","chargingTime":"Standard Charger","includedAccessories":["Transmitter","Battery & Charger"]}'::jsonb,
  '2026-12-04'::timestamptz
),
(
  'monsoon-stage-rally-truck-demo', 'Monsoon Stage Rally Truck', 'Mixed-Surface Trophy Rally Build',
  'rally-cars', 'Stage Rally Truck', 15490,
  null, 'sample-available',
  'Available', false,
  false, true, true, true,
  array['/images/products/dune-rally-sct.jpg', '/images/categories/rally-cars.jpg']::text[], array[]::text[], null, null,
  'Aggressive geometric-livery rally truck designed for rapid dirt-to-asphalt transitions with twin rear spare wheels and LED lightbar styling.', array['Full-fender rally-raid body shell', 'Twin rear spare wheels & LED lightbar styling', 'Tuned for gravel stages and paved hairpins']::text[], '{"vehicleType":"RC Rally Truck","scale":"1/10 Scale","driveSystem":"4WD","batteryDetails":"Rechargeable Pack","controlRange":"2.4GHz Radio Control","topSpeed":"Stage Rally Setup","recommendedAge":"12+ years","chargingTime":"Standard Charger","includedAccessories":["Transmitter","Battery & Charger"]}'::jsonb,
  '2026-12-02'::timestamptz
)
on conflict (slug) do nothing;
