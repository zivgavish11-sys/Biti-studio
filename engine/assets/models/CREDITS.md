# Model credits / licenses

| Folder | Source | License | Credit needed |
|---|---|---|---|
| robot/RobotExpressive.glb | three.js examples (Tomás Laulhé, Quaternius style; mods Don McCurdy) | CC0 | No |
| city/*.glb | Kenney — Starter Kit City Builder (github.com/KenneyNL/Starter-Kit-City-Builder) | CC0 models | No |
| vehicles/*.glb | Kenney — Starter Kit Racing (github.com/KenneyNL/Starter-Kit-Racing) | CC0 models | No |
| vehicles/car-sedan, car-taxi, car-suv.glb | Kenney — Car Kit (via github.com/kidscancode/3d_car_sphere) | CC0 | No |
| home/*.glb (140) | Kenney — Furniture Kit 2.0 (kenney.nl; copy via github.com/jaredbahr/foolskitchen assets/kenney/furniture, License.txt CC0). Media pro 2026-11-04: removed KHR_materials_unlit so they take our lights/shadows | CC0 | No |
| people/character-{male,female}-{a..f}.glb + Textures/colormap.png | Kenney — Mini Characters 1.0 (same source, License.txt CC0). 32 clips: idle walk sprint sit pick-up emote-yes emote-no interact-right ... | CC0 | No |
| medical/*.glb (8), home/robotVacuum.glb, home/robotVacuumDock.glb | In-house procedural kit by Media pro (source engine/props/kit.js, export tools/make_props.py), generic designs, no real brands | CC0 (our own) | No |
| space/Rover_1, Rover_2, Rover_Round, SolarPanel_Ground/Roof/Structure.glb; home/phone.glb | Quaternius — Ultimate Space Kit + Survival Pack (quaternius.com), via github.com/trebeljahr/quaternius-showcase (LICENSES.md: CC0-1.0); Draco decoded with gltf-transform | CC0 | No |
| drone/quadcopter.glb, home/trayGlasses.glb | In-house procedural kit by Media pro (engine/props/kit.js), generic designs | CC0 (our own) | No |
| outdoor/*.glb (15) | Quaternius — Ultimate Nature Pack, Medieval Village Pack (Bench_1), Modular Streets Pack (Streetlight_Single), Ultimate Buildings Pack (2Story_Balcony, 3Story_Balcony, 4Story), via github.com/trebeljahr/quaternius-showcase (LICENSES.md: CC0-1.0) | CC0 | No |

| body/hand-left.glb, body/hand-right.glb | W3C immersive-web webxr-input-profiles, profile 'generic-hand' (github.com/immersive-web/webxr-input-profiles/packages/assets, © 2019 Amazon). Re-rigged by Media pro: finger bones re-parented into chains (were flat) so a curl bends the whole finger | MIT | No |
| body/gripper.glb | In-house procedural kit by Media pro (engine/props/kit.js), generic 2-jaw gripper | CC0 (our own) | No |
| robots/{humanoid,robotDog,deliveryBot,robotArm,driveUnit,shelfPod}.glb, vehicles/{robotaxi,forklift}.glb, everyday/servo.glb, buildings/factoryHall.glb | In-house procedural kit by Media pro (engine/props/kit.js), generic designs, no real brands (2026-11-08 run 4; welded with gltf-transform) | CC0 (our own) | No |
| buildings/Building1_Small, Building2_Large, Building3_Big, Building3_Small, Building4.glb | Quaternius — Ultimate Textured Buildings Pack, via github.com/trebeljahr/quaternius-showcase (LICENSES.md: CC0-1.0); Draco decoded, textures 512 px webp | CC0 | No |
| street/TrafficLight, TrafficLight_2, Sign_Stop, Sign_NoParking, Sign_Triangle, Street_Straight, Street_4Way, Streetlight_Double.glb | Quaternius — Modular Streets Pack, same source (CC0-1.0) | CC0 | No |

# HDRI credits (engine/assets/hdri/)
| File | Source | License |
|---|---|---|
| moonless_golf_1k.hdr, venice_sunset_1k.hdr | Poly Haven (polyhaven.com), via three.js examples/textures/equirectangular | CC0 |
- everyday/smartphone, router, cellTower, busStop — in-house (Media pro, engine/props/kit.js), CC0, 2026-11-07.
- lab/workbench, lab/printer3d, lab/chargingWall, buildings/labRoom, vehicles/farmRobot — in-house (Media pro, engine/props/kit.js), CC0, 2026-11-12.
- home2056/* (villa, sealedDoor, frostedRoom, pool, hotTub, lounger, umbrella, outdoorKitchen, firePit, kitchenIsland, kitchenRun, sofaModern, loungeSet, mediaWall, diningSet, bedModern, planterTall, arcLamp, artFrame, garage), vehicles/autoCar, drone/deliveryDrone — in-house (Media pro, engine/props/kit.js), CC0, 2026-11-14.
- citycorner/* (storefront, cafe, bauhausCorner, streetCorner, statue), space/gpsSatellite, people/mannequin-scan + mannequin-walk — in-house (Media pro, engine/props/kit.js), CC0, 2026-11-15. FX helpers engine/props/fx-city.js — in-house, CC0.
- vehicles/robotaxiXray (robotaxi + brake-by-wire insides: computer, cable, brake unit, lines, discs, calipers, pedal) — in-house (Media pro, engine/props/kit.js), CC0, 2026-11-15. FX helpers engine/props/fx-car.js — in-house, CC0.
- robots/humanoidSafe (humanoid + joint motors, chest brain, wires, soft knit cover), people/mannequin-child + mannequin-childKneel, home2056/livingRoom, home/laundryPile, foldedShirt, foldedStack, laundryBasket, mug — in-house (Media pro, engine/props/kit.js), CC0, 2026-11-15. FX helpers engine/props/fx-arm.js — in-house, CC0.
- robots/lawnMower, robots/poolCleaner, robots/windowCleaner, robots/kitchenChef, robots/solarCleaner, home2056/mowerDock, home2056/poolCaddy, home2056/windowStation — in-house (Media pro, engine/props/kit.js), CC0, 2026-11-16.
- pro/* (humanoid, quadruped, industrialArm, amr, palletLoad, liquidHandler, serviceRobot, espressoBar, robotaxi) — in-house realistic kit (Media pro, engine/props/kit-pro.js), generic, no brands, CC0, 2026-11-20. Look kit engine/news/look.js (studio env, lights, cyclorama, procedural PBR textures, grain/vignette) — in-house, CC0.
- tlv/* (Bauhaus blocks A–E + hero terrace block, boulevard, promenade/beach, ficus, palm, solar heater, skyline towers), drone/winchDrone, drone/droidPod, people/mannequin-reach — in-house (Media pro, engine/props/kit-tlv.js), generic, CC0, 2026-11-20. FX helpers engine/props/fx-tlv.js — in-house, CC0.
- pro/evtol, pro/surgicalRobot, pro/officeTower — in-house (Media pro, engine/props/kit-pro.js), generic, CC0, 2026-11-20. engine/lib/look-pro.js — in-house, CC0.
- pro/humanoidXray, pro/smartphone, pro/servo — in-house (Media pro, engine/props/kit-pro.js), generic, no brands, CC0, 2026-11-20 (run 13).
- pool/* (backyard, wallSocket, powerBox, poolBot, electricPanel), people/mannequin-tread, people/mannequin-childTread — in-house (Media pro, engine/props/kit-pool.js), generic, no brands, CC0, 2026-11-22. FX engine/props/fx-pool.js — in-house, CC0.
- farm/* (orchard, appleTree, appleTreeLow, pickerDrone, groundUnit, apple), space/deepProbe — in-house (Media pro, engine/props/kit-farm.js), generic, no brands/mission names, CC0, 2026-11-24 (run 15). FX engine/props/fx-farm.js — in-house, CC0.
- car/cabinCar, road/nightHighway, people/mannequin-driver — in-house (Media pro, engine/props/kit-cabin.js), generic sedan + generic highway (blank sign, no brand/logo/place names), CC0, 2026-11-25 (run 16). FX engine/props/fx-cabin.js + look-pro.js mode 'night' — in-house, CC0.
- robots/windowBotPro, buildings/tlvWindowRoom (kit-window.js) and pro/gpuRack, pro/robotModules (kit-newsparts.js) — in-house (Media pro), generic, no brands/logos, CC0, 2026-11-25 (run 16). FX engine/props/fx-window.js — in-house, CC0.
- pro/showroom, pro/geofenceMap, buildings/restaurant (kit-showroom.js), Biti stickers engine/assets/stickers/biti-*.png (rendered from robots/bitiOrb) — in-house (Media pro), generic, no brands/logos, CC0, 2026-11-26 (run 18).
- buildings/apartment31, everyday/{homeHub, splitAC, mamadDoor, milkCarton}, home/{fridgeOpen, shabbatTable} (kit-ep031.js) — in-house (Media pro), generic, no brands/logos/emblems, CC0, 2026-11-27 (run 19). FX engine/props/fx-ep031.js (commandLine, coldAir, appCloud with 10 generic drawn icons, floorPaths, hubRims) — in-house, CC0.
- road/dayHighway, car/radarSedan, car/sedanLite (kit-ep029.js, built on our cabinCar) — in-house (Media pro), generic, no brands/logos/real place names, CC0, 2026-11-27 (run 19b). FX engine/props/fx-radar.js — in-house, CC0.
- outdoor/parkingLot, car/familyCar, everyday/{infantSeat, blanket, babyBag}, people/mannequin-baby (kit-ep030.js) — in-house (Media pro), generic, no brands/logos, CC0, 2026-11-27 (run 19c).
- car/familyCar cutaway groups, infantSeat low side, mannequin-baby face/hands, blanket to the chest (kit-ep030.js, run 20) — in-house (Media pro), CC0, 2026-11-27.
- fab/{wafer, foup, processTool, cleanroomBay, mobileManipulator}, buildings/aptEntrance (kit-fab.js) — in-house (Media pro), generic, no brands/logos/real chip layouts, CC0, 2026-11-28 (run 21). mobileManipulator reuses our pro/industrialArm.
- Batch run 22 (2026-12-02): buildings/{playroom32, elderApt33, kitchen34, nursery35, gateEntrance}, everyday/{blockTower, toyBlock, cuttingBoard34, currentMeter34, cutGuard34, safetyCam34, phoneNight35, wheelchair}, pro/kneeBrake, robots/{fallCatcher, kitchenCobot34, jointXray34, smartBassinet35}, lab/testRig34, outdoor/slidingGate, street/rewalkStreet, people/{mannequin-elder, mannequin-forearm34, mannequin-babySwaddle35, mannequin-schoolkid, mannequin-exo} (kit-ep032..037.js) — in-house (Media pro), generic, original designs (no replicas of E-BAR/SNOO/ReWalk or any brand), no logos, CC0. FX engine/props/fx-ep032..037.js — in-house, CC0.
- Run 23 (2026-12-04): buildings/serviceBalcony38, robots/{litterDrum38, companion38, guideBot38}, animals/cat38 (kit-ep038.js) — in-house (Media pro), generic, original designs (litter drum is a horizontal barrel, not a Litter-Robot globe; companion is not a Moxie look-alike), no logos, CC0. FX engine/props/fx-ep038.js — in-house, CC0.
- Run 24 (2026-12-08): pro/{careDog, truckUnloader, trailerBoxes, aircraftSection}, outdoor/suburbYard (kit-news24.js) — in-house (Media pro), generic original designs (careDog is not a LEO/aibo look-alike; truckUnloader is not a Stretch replica; aircraft has no markings), no logos, CC0.
- Run 25 (2026-12-10): buildings/lounge39, robots/homeDog39, people/kidArm39, everyday/manual39 (kit-ep039.js + kitlib.js) — in-house (Media pro), generic, original designs (the dog is not a Go2/Spot look-alike: flat-top shell, round cheeks, top lidar puck, no handles), no logos, CC0.
- Run 25 (2026-12-10): buildings/gaitLab40, robots/bigBiped40, lab/legRig40 (kit-ep040.js) — in-house (Media pro), generic, original designs (the big biped is not an Atlas look-alike), no logos, CC0.
- Run 25 (2026-12-10): buildings/nightBath41, robots/radarBox41 (kit-ep041.js) — in-house (Media pro), generic, original designs (the radar box is not a copy of any real product), no logos, CC0.
- Run 25 (2026-12-10): buildings/nyApt42, robots/tableBuddy42 (kit-ep042.js) — in-house (Media pro), generic, original designs (the companion is not an ElliQ replica: oak puck base, pebble head, segmented band), no logos, CC0.
- Run 25 (2026-12-10): buildings/careLounge43, robots/sealBot43, everyday/plushSeal43 (kit-ep043.js) — in-house (Media pro), generic, original designs (the seal is not a PARO replica), no logos, CC0.
- Run 25 (2026-12-10): buildings/expoStage44, robots/washPod44, everyday/retroBath44 (kit-ep044.js) — in-house (Media pro), original designs (our own pod per Ziv, not the company's; the 1970 bath is invented), no logos, CC0.
- Run 25 (2026-12-10): buildings/spaRoom45, robots/massageArm45 (kit-ep045.js) — in-house (Media pro), original designs (not a copy of any massage-robot product), no logos, CC0.
- Run 26 (2026-12-10): buildings/therapyRoom46, buildings/homeNook46, robots/screenBuddy46 (kit-ep046.js) — in-house (Media pro), original designs (the table robot is not a QTrobot replica: egg body, chest band, cam bar), no logos, CC0.
- Run 26 (2026-12-10): buildings/grandKitchen47, buildings/cityDesk47, robots/pillBox47, everyday/pillBottle47 (kit-ep047.js) — in-house (Media pro), original designs (the pill box is not a copy of any dispenser product), no logos, CC0.
- Run 26 (2026-12-10): buildings/drawClinic48, robots/veinBot48, people/patientArm48 (kit-ep048.js) — in-house (Media pro), original designs (the blood-draw machine is not a copy of any product), no logos, CC0.
- Run 27 (2026-12-12): everyday/laundryBasketFull, everyday/towelHeld, everyday/towelStack (kit-news27.js) + home-humanoid pose set engine/props/poses-soft.js — in-house (Media pro), original designs, no logos, CC0.
- Run 28 (2026-12-14): pro/dogArm, pro/quadrupedArm (kit-pro.js) — in-house (Media pro), original generic design (not a copy of any robot-dog arm product), no logos, CC0.
