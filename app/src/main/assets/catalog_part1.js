/* ============================================================================
   EXERCISE LIBRARY CATALOG — PART 1 OF 2 (All 18 Uploaded Screenshots, D–Z)
   Format: [name, muscle, rig, equipment, category]
   ============================================================================ */
const RAW_CATALOG_PART1=[
 // D
 ['Dumbbell Shoulder Press','Shoulders arms','press','Dumbbells','Free Weights'],
 ['Dumbbell Shoulder Press 1&1/2','Shoulders delts arms','press','Dumbbells','Free Weights'],
 ['Dumbbell Shrug','Traps','shrug','Dumbbells','Free Weights'],
 ['Dumbbell Side Bend','Abs','wood_chop','Dumbbells','Free Weights'],
 ['Dumbbell Squat','Legs Quads Glutes','squat','Dumbbells','Free Weights'],
 ['Dumbbell Squat Press','Full Body','olympic_lift','Dumbbells','Free Weights'],
 ['Dumbbell Squat To A Bench','Quads','squat','Dumbbells & Bench','Free Weights'],
 ['Dumbbell Step Ups','Legs Glutes Core','lunge','Dumbbells & Bench','Free Weights'],
 ['Dumbbell Sumo Squat','Hamstrings','squat','Dumbbells','Free Weights'],
 ['Dumbbell Swiss Ball Bicep Curl','Biceps Arms Core','swiss_ball','Dumbbells & Swiss Ball','Swiss Ball & TRX'],
 ['Dumbbell Swiss Ball Chest Flyes','Core Chest','swiss_ball','Dumbbells & Swiss Ball','Swiss Ball & TRX'],
 ['Dumbbell Swiss Ball Chest Press','Chest','swiss_ball','Dumbbells & Swiss Ball','Swiss Ball & TRX'],
 ['Dumbbell Swiss Ball Chest Press One Arm','Chest','swiss_ball','Dumbbells & Swiss Ball','Swiss Ball & TRX'],
 ['Dumbbell Swiss Ball Front Lateral Raise','Shoulders','swiss_ball','Dumbbells & Swiss Ball','Swiss Ball & TRX'],
 ['Dumbbell Swiss Ball Kneeling Lateral Raise','Shoulders','swiss_ball','Dumbbells & Swiss Ball','Swiss Ball & TRX'],
 ['Dumbbell Swiss Ball Kneeling Shoulder Press','Shoulders','swiss_ball','Dumbbells & Swiss Ball','Swiss Ball & TRX'],
 ['Dumbbell Swiss Ball Kneeling Shoulder Press One Arm','Shoulders','swiss_ball','Dumbbells & Swiss Ball','Swiss Ball & TRX'],
 ['Dumbbell Swiss Ball Seated Lateral Raise','Shoulders','swiss_ball','Dumbbells & Swiss Ball','Swiss Ball & TRX'],
 ['Dumbbell Swiss Ball Seated Shoulder Press One Arm','Shoulders','swiss_ball','Dumbbells & Swiss Ball','Swiss Ball & TRX'],
 ['Dumbbell Swiss Ball Shoulder Press','Shoulders','swiss_ball','Dumbbells & Swiss Ball','Swiss Ball & TRX'],
 ['Dumbbell Swiss Ball Skull Crusher','Triceps','swiss_ball','Dumbbells & Swiss Ball','Swiss Ball & TRX'],
 ['Dumbbell Swiss Ball Squats','Legs Core Glutes','swiss_ball','Dumbbells & Swiss Ball','Swiss Ball & TRX'],
 ['Dumbbell Swiss Ball Squats Wide Stance','Quads','swiss_ball','Dumbbells & Swiss Ball','Swiss Ball & TRX'],
 ['Dumbbell Wood Chop','Obliques, Core','wood_chop','Dumbbells','Free Weights'],
 ['Dynamic Calf Stretch','Calves','stretch','Bodyweight','Mobility'],
 ['Dynamic Chest Stretch','Chest','stretch','Bodyweight','Mobility'],
 ['Dynamic Lying Crossovers','Back','stretch','Bodyweight','Mobility'],
 // E
 ['Eccentric Chin Up','Upper Back & Arms','pullup','Pull-Up Bar','Bodyweight'],
 ['Elbow Circles','Shoulders','stretch','Bodyweight','Mobility'],
 ['Elbows Back Chest Stretch','Chest','stretch','Bodyweight','Mobility'],
 ['Elevated Reverse Lunge','Legs','lunge','Bench / Box','Bodyweight'],
 ['Extended Range One Arm Kettlebell Floor Press','Chest','bench','Kettlebell','Free Weights'],
 ['EZ Bar Curl','Biceps Arms','curl','EZ Bar','Free Weights'],
 ['EZ Bar Lying Triceps Extension','Triceps Arms','skull_crusher','EZ Bar & Bench','Free Weights'],
 ['EZ Bar Preacher Curl','Arms Biceps','preacher_curl','EZ Bar & Preacher Bench','Free Weights'],
 ['EZ Bar Preacher Curl Close Grip','Biceps','preacher_curl','EZ Bar & Preacher Bench','Free Weights'],
 ['EZ Bar Spider Curl Close Grip','Biceps','preacher_curl','EZ Bar & Bench','Free Weights'],
 ['EZ Bar Swiss Ball Skull Crusher','Triceps','swiss_ball','EZ Bar & Swiss Ball','Swiss Ball & TRX'],
 // F
 ['Farmers Walk','Forearms','shrug','Dumbbells / Kettlebells','Free Weights'],
 ['Fast Feet','Speed','jump','Bodyweight','Cardio'],
 ['Fastest 500m Row','Full body; legs, back, core','rowing_erg','Rowing Machine','Cardio'],
 ['Finisher — 700m Ski Erg','Lats, Core, Biceps, Forearms','ski_erg','Ski Erg Machine','Cardio'],
 ['Flat Bench Alternate Leg Pull','Abs Core','crunch','Flat Bench','Bodyweight'],
 ['Flat Bench Cable Flyes','Chest','cable_fly','Cable Machine & Bench','Cables'],
 ['Flat Bench Leg Pull In','Abs','crunch','Flat Bench','Bodyweight'],
 ['Flat Bench Lying Leg Raise','Abs','crunch','Flat Bench','Bodyweight'],
 ['Flexor Incline Dumbbell Curls','Biceps','curl','Dumbbells & Incline Bench','Free Weights'],
 ['Floor Press','Chest Arms','bench','Barbell / Dumbbells','Free Weights'],
 ['Floor to Ceiling Bag','Shoulders Arms Chest Core Torso Glutes Legs','heavy_bag','Floor-to-Ceiling Bag','Cardio'],
 // H
 ['Hang Clean Below The Knees','Quads','olympic_lift','Barbell','Free Weights'],
 ['Hang Snatch','Hamstrings','olympic_lift','Barbell','Free Weights'],
 ['Hang Snatch Below Knees','Hamstrings','olympic_lift','Barbell','Free Weights'],
 ['Hanging Knee Raise','Core, hip flexor complex','hanging_leg_raise','Pull-Up Bar','Bodyweight'],
 ['Hanging Leg Raise','Abs Core','hanging_leg_raise','Pull-Up Bar','Bodyweight'],
 ['Hanging Pike','Abs','hanging_leg_raise','Pull-Up Bar','Bodyweight'],
 ['Happy Cat Angry Cat','Back','stretch','Bodyweight','Mobility'],
 ['Heaving Snatch Balance','Quads','olympic_lift','Barbell','Free Weights'],
 ['Heavy Bag','Shoulders Arms Chest Core Torso Glutes Legs','heavy_bag','Heavy Bag','Cardio'],
 ['Heel Elevated Goblet Squat','Quads','squat','Dumbbell / Kettlebell','Free Weights'],
 ['Hex/Trap Bar Deadlift','Back legs glutes','deadlift','Trap Bar','Free Weights'],
 ['High Knees','Cardio Legs','cardio','Bodyweight','Cardio'],
 ['Hinge — Deadlifts x7','Glutes, Hamstrings, Core','deadlift','Barbell / Dumbbells','Free Weights'],
 ['Hip Abduction Machine','Glutes','hip_abduction','Hip Abduction Machine','Machines'],
 ['Hip Adduction Machine','Adductors','hip_abduction','Hip Adduction Machine','Machines'],
 ['Hip Lift With Band','Glutes Hips','bridge','Resistance Band','Bodyweight'],
 ['Hip Thrust Barbell & Bench','Glutes hips','bridge','Barbell & Bench','Free Weights'],
 ['Hip Thrust Machine','Hips Glutes','bridge','Hip Thrust Machine','Machines'],
 ['Hollow Body Hold','Core','plank','Bodyweight','Bodyweight'],
 ['Horizontal Leg Press','Quads','leg_press','Leg Press Machine','Machines'],
 ['Horizontal Leg Press Wide Stance','Quads','leg_press','Leg Press Machine','Machines'],
 ['Hug A Ball','Back','swiss_ball','Swiss Ball','Swiss Ball & TRX'],
 ['Hug Knees To Chest Stretch','Back','stretch','Bodyweight','Mobility'],
 // I
 ['Incline Bench Barbell Row','Back','row','Barbell & Incline Bench','Free Weights'],
 // J
 ['Jump Squat','Legs core quads glutes','jump','Bodyweight','Cardio'],
 ['Jump Squats Onto A Bench','Quads','jump','Bench / Box','Cardio'],
 ['Jump Tuck - HOME','Legs','jump','Bodyweight','Cardio'],
 ['Jumping Jack (Star Jump)','Cardio Plyometric Bodyweight','jump','Bodyweight','Cardio'],
 // K
 ['Kettlebell Goblet Squat','Quads','squat','Kettlebell','Free Weights'],
 ['Kettlebell Halo','Shoulders','kb_swing','Kettlebell','Free Weights'],
 ['Kettlebell Pistol Squat','Quads','squat','Kettlebell','Free Weights'],
 ['Kettlebell Row Rotating Wrists','Back','row','Kettlebell','Free Weights'],
 ['Kettlebell Seesaw Press','Shoulders','press','Kettlebells','Free Weights'],
 ['Kettlebell Sumo Squat','Glutes, quads, back, lats','squat','Kettlebell','Free Weights'],
 ['Kettlebell Swings','Full Body','kb_swing','Kettlebell','Free Weights'],
 ['Kettlebell Turkish Get Up Lunge Style','Shoulders','kb_swing','Kettlebell','Free Weights'],
 ['Kettlebell Turkish Get Up Squat Style','Shoulders','kb_swing','Kettlebell','Free Weights'],
 ['Kettlebell Upper Back Row','Back Lats','row','Kettlebell','Free Weights'],
 ['Knee Circles','Calves','stretch','Bodyweight','Mobility'],
 ['Knee to Elbow','Abdominals, Obliques','crunch','Bodyweight','Bodyweight'],
 ['Knee/Hip Raise On Parallel Bars','Abs Core','hanging_leg_raise','Parallel Bars','Bodyweight'],
 ['Kneeling Bent Leg Hamstring Stretch','Hamstrings','stretch','Bodyweight','Mobility'],
 ['Kneeling Cable Crunch','Abs','cable_crunch','Cable Machine','Cables'],
 ['Kneeling Cable Triceps Extension','Triceps','cable_pushdown','Cable Machine','Cables'],
 ['Kneeling Forearm Stretch','Forearms','stretch','Bodyweight','Mobility'],
 ['Kneeling Straight Leg Hamstring Stretch','Hamstrings','stretch','Bodyweight','Mobility'],
 // L
 ['Lat Machine Reverse Grip','Lats','lat_pulldown','Lat Pulldown Machine','Machines'],
 ['Lat Pulldown Close Grip','Lats Back Biceps Arms','lat_pulldown','Lat Pulldown Machine','Machines'],
 ['Lat Pulldown Machine Wide Grip','Lats','lat_pulldown','Lat Pulldown Machine','Machines'],
 ['Lat Pulldown Wide Grip','Lats Back bicep arm','lat_pulldown','Lat Pulldown Machine','Machines'],
 ['Lat Pulldown Wide Neutral Grip','Lats','lat_pulldown','Lat Pulldown Machine','Machines'],
 ['Lat Pulldowns Close Grip Supinated','Lats','lat_pulldown','Lat Pulldown Machine','Machines'],
 ['Lat Stretch One Arm Against Wall','Lats','stretch','Bodyweight','Mobility'],
 ['Lateral Band Walks','Glutes, hips, and thighs','cardio','Resistance Band','Bodyweight'],
 ['Lateral Lunge','Glutes, Quads, Abductors','lunge','Bodyweight','Bodyweight'],
 ['Lateral Raise Machine','Shoulders','lateral_raise','Lateral Raise Machine','Machines'],
 ['Lateral Raise With Bands','Shoulders','lateral_raise','Resistance Band','Bodyweight'],
 ['Latissimus Dorsi Foam Roller','Lats','foam_roller','Foam Roller','Mobility'],
 ['Laying Leg Curl','Hamstrings','leg_curl_lying','Lying Leg Curl Machine','Machines'],
 ['Leg Curl','Hamstrings legs','leg_curl_lying','Leg Curl Machine','Machines'],
 ['Leg Extensions','Quads Legs','leg_extension','Leg Extension Machine','Machines'],
 ['Leg Lift','Glutes','bridge','Bodyweight','Bodyweight'],
 ['Leg Press','Legs, Quads, Glutes','leg_press','Leg Press Machine','Machines'],
 ['Leg Press 1&1/2','Leg quads glutes hamstrings','leg_press','Leg Press Machine','Machines'],
 ['Leg Press Narrow Stance','Quads','leg_press','Leg Press Machine','Machines'],
 ['Leg Press Wide Stance','Quads','leg_press','Leg Press Machine','Machines'],
 ['Leg Pull In','Abs','crunch','Bodyweight','Bodyweight'],
 ['Leg Throughs','Legs Core Cardio','mountain_climber','Bodyweight','Cardio'],
 ['Low Cable Triceps Extension','Triceps','cable_pushdown','Cable Machine','Cables'],
 ['Lower Back Curl','Back','bridge','Bodyweight','Bodyweight'],
 ['Lower Back Foam Roller','Back','foam_roller','Foam Roller','Mobility'],
 ['Lunge — Lunges x14 (7/side)','Quads, Core','lunge','Bodyweight','Bodyweight'],
 ['Lunge Twist','Hamstring','lunge','Bodyweight','Bodyweight'],
 ['Lying Barbell Tricep Extension','Tricep arms','skull_crusher','Barbell & Bench','Free Weights'],
 ['Lying Cable Curl','Biceps','cable_curl','Cable Machine','Cables'],
 ['Lying Cable Triceps Extension','Triceps','cable_pushdown','Cable Machine','Cables'],
 ['Lying Chest Press Machine','Chest','chest_press_machine','Chest Press Machine','Machines'],
 ['Lying Face Down Neck Resistance Dumbbell','Neck','neck_ext','Dumbbell & Bench','Free Weights'],
 ['Lying Face Down Plate Neck Resistance','Neck','neck_ext','Weight Plate & Bench','Free Weights'],
 ['Lying Face Up Plate Neck Resistance','Neck','neck_ext','Weight Plate & Bench','Free Weights'],
 ['Lying Glute Stretch With Partner','Glutes','stretch','Partner / Mat','Mobility'],
 ['Lying Hamstring Curl','Hamstrings','leg_curl_lying','Lying Leg Curl Machine','Machines'],
 ['Lying Hamstring Stretch','Hamstring','stretch','Bodyweight','Mobility'],
 ['Lying Hamstring Stretch With Partner','Hamstring','stretch','Partner / Mat','Mobility'],
 ['Lying High Cable Curl','Biceps','cable_curl','Cable Machine','Cables'],
 ['Lying Hip Extension','Glutes','bridge','Bodyweight','Bodyweight'],
 ['Lying Incline Chest Press Machine','Chest','chest_press_machine','Incline Chest Press Machine','Machines'],
 ['Lying Leg Raise','Abs Core Stomach','crunch','Bodyweight','Bodyweight'],
 ['Lying One Arm Dumbbell Raise','Shoulders','lateral_raise','Dumbbell','Free Weights'],
 ['Lying Prone Raise Abdominal Stretch','Abs','stretch','Bodyweight','Mobility'],
 ['Lying Rear Delt Raise','Shoulders','lateral_raise','Dumbbells & Bench','Free Weights'],
 // M
 ['Machine Seated Shoulder Press','Shoulders','shoulder_press_machine','Shoulder Press Machine','Machines'],
 ['Man Makers','Core Shoulders Cardio','jump','Dumbbells','Free Weights'],
 ['Mountain Climber Push Up','Chest Cardio Abs Core','mountain_climber','Bodyweight','Cardio'],
 ['Mountain Climbers','Abs Core','mountain_climber','Bodyweight','Cardio'],
 ['Mountain Climbers Double Leg','Quads','mountain_climber','Bodyweight','Cardio'],
 ['Multi Trainer','Quads','trx','Multi Trainer / Suspension','Swiss Ball & TRX'],
 // O
 ['Oblique Crunch - HOME','Abs','crunch','Bodyweight','Bodyweight'],
 ['Oblique Crunches','Abs','crunch','Bodyweight','Bodyweight'],
 ['Oblique Crunches On The Floor','Abs','crunch','Bodyweight','Bodyweight'],
 ['One Arm Alternating Barbell End Push Press','Shoulders','press','Landmine Barbell','Free Weights'],
 ['One Arm Alternating Barbell End Push Press With Side Step','Shoulders','press','Landmine Barbell','Free Weights'],
 ['One Arm Barbell Shoulder Press','Shoulders','press','Barbell','Free Weights'],
 ['One Arm Barbell Shoulder Press Neutral Grip','Shoulders','press','Barbell','Free Weights'],
 ['One Arm Dumbbell Bench Press','Chest','bench','Dumbbell & Bench','Free Weights'],
 ['One Arm Dumbbell Row','Back Lats Arms','row','Dumbbell & Bench','Free Weights'],
 ['One Arm Dumbbell Shoulder Press Neutral Grip','Shoulders','press','Dumbbell','Free Weights'],
 ['One Arm Flat Bench Dumbbell Flye','Chest','bench','Dumbbell & Bench','Free Weights'],
 ['One Arm Floor Press','Triceps','bench','Dumbbell / Kettlebell','Free Weights'],
 ['One Arm Hang Lat Stretch','Lats','pullup','Pull-Up Bar','Mobility'],
 ['One Arm Incline Lateral Raise','Shoulders','lateral_raise','Dumbbell & Incline Bench','Free Weights'],
 ['One Arm Kettlebell Clean','Hamstrings','olympic_lift','Kettlebell','Free Weights'],
 ['One Arm Kettlebell Clean And Jerk','Shoulders','olympic_lift','Kettlebell','Free Weights'],
 ['One Arm Kettlebell Floor Press','Chest Arms','bench','Kettlebell','Free Weights'],
 ['One Arm Kettlebell Split Jerk','Shoulders','olympic_lift','Kettlebell','Free Weights'],
 ['One Arm Kettlebell Split Snatch','Shoulders','olympic_lift','Kettlebell','Free Weights'],
 ['One Arm Kettlebell Tricep Floor Press','Triceps','bench','Kettlebell','Free Weights'],
 ['One Arm Open Palm Kettlebell Clean','Hamstrings','olympic_lift','Kettlebell','Free Weights'],
 ['One Knee To Chest Glute Stretch','Glutes','stretch','Bodyweight','Mobility'],
 ['One Legged Cable Kickback','Glutes','cable_kickback','Cable Machine','Cables'],
 ['Open Palm Kettlebell Clean','Hamstrings','olympic_lift','Kettlebell','Free Weights'],
 ['Outside Walk','Walk Cardio Legs','cardio','Bodyweight','Cardio'],
 ['Overhead Cable Curl','Biceps','cable_curl','Cable Machine','Cables'],
 ['Overhead Lat Stretch With Partner','Lats','stretch','Partner','Mobility'],
 ['Overhead Squat','Quads','squat','Barbell','Free Weights'],
 ['Overhead Triceps Stretch With Partner','Triceps','stretch','Partner','Mobility'],
 // P
 ['Pallof Press','Core, Shoulders','wood_chop','Cable / Band','Cables'],
 ['Palms Down Barbell Wrist Curl Over A Bench','Forearms','wrist_curl','Barbell & Bench','Free Weights'],
 ['Palms Down Dumbbell Wrist Curl Over A Bench','Forearms','wrist_curl','Dumbbells & Bench','Free Weights'],
 ['Palms Up Barbell Wrist Curl Over A Bench','Forearms','wrist_curl','Barbell & Bench','Free Weights'],
 ['Palms Up Dumbbell Curl Over A Bench','Forearms','wrist_curl','Dumbbells & Bench','Free Weights'],
 ['Pause Push Up','Chest','pushup','Bodyweight','Bodyweight'],
 ['Pec Fly Machine','Chest','pec_fly_machine','Pec Fly Machine','Machines'],
 ['Pelvic Tilt Into Bridge','Back','bridge','Bodyweight','Bodyweight'],
 ['Penguin March','Feet, Ankles, Calves','cardio','Bodyweight','Mobility'],
 ['Peroneals Foam Roller','Calves','foam_roller','Foam Roller','Mobility'],
 ['Pilates 300','Core Abs','crunch','Bodyweight / Mat','Bodyweight'],
 ['Pilates Reformer','Full body','rowing_erg','Pilates Reformer Machine','Machines'],
 ['Pin Presses','Triceps','bench','Barbell & Power Rack','Free Weights'],
 ['Pistol Squat','Quads','squat','Bodyweight','Bodyweight'],
 ['Pistol Squat Box Touch','Quads','squat','Box / Bench','Bodyweight'],
 ['Plank','Abs Core Back Stability','plank','Bodyweight','Bodyweight'],
 ['Plank Shoulder Taps','Core','plank','Bodyweight','Bodyweight'],
 ['Plate Loaded Chest Press','Chest','chest_press_machine','Plate-Loaded Machine','Machines'],
 ['Plate Pinch','Forearms','wrist_curl','Weight Plates','Free Weights'],
 ['Plate Raise On A Swiss Ball Leaning Forward','Shoulders','swiss_ball','Weight Plate & Swiss Ball','Swiss Ball & TRX'],
 ['Plie Dumbbell Squat','Legs Hips Quads Glutes','squat','Dumbbell','Free Weights'],
 ['Plie Dumbbell Squat Off Two Boxes','Quads','squat','Dumbbell & Boxes','Free Weights'],
 ['Plyo Kettlebell Pushups','Chest','pushup','Kettlebells','Free Weights'],
 ['Posterior Tibialis Stretch','Calves','stretch','Bodyweight','Mobility'],
 ['Power Clean From Blocks','Quads','olympic_lift','Barbell & Blocks','Free Weights'],
 ['Power Jerk','Quads','olympic_lift','Barbell','Free Weights'],
 ['Power Snatch','Hamstrings','olympic_lift','Barbell','Free Weights'],
 ['Power Snatch From Blocks','Quads','olympic_lift','Barbell & Blocks','Free Weights'],
 ['Press Sit Up','Abs','crunch','Barbell / Dumbbells','Free Weights'],
 ['Principal Pilates (Level 2)','Core Full Body','crunch','Bodyweight / Mat','Bodyweight'],
 ['Pull — Bent Over Rows x7','Rear Delts, Core, Forearms','row','Barbell / Dumbbells','Free Weights'],
 ['Pull Ups','Lats Back Arms','pullup','Pull-Up Bar','Bodyweight'],
 ['Push — Push-Ups x7','Chest, Shoulders, Core','pushup','Bodyweight','Bodyweight'],
 ['Push Back Pushups - HOME','Chest','pushup','Bodyweight','Bodyweight'],
 ['Push Press','Shoulders Core Arms','olympic_lift','Barbell','Free Weights'],
 ['Push Press Behind The Neck','Shoulders','olympic_lift','Barbell','Free Weights'],
 ['Push Up Bear Crawl - HOME','Chest','mountain_climber','Bodyweight','Bodyweight'],
 ['Push Up Superman','Abs','plank','Bodyweight','Bodyweight'],
 ['Push Ups','Chest Arms Triceps Core','pushup','Bodyweight','Bodyweight'],
 ['Push Ups 1&1/2','Chest, triceps, core','pushup','Bodyweight','Bodyweight'],
 ['Push Ups Close Triceps Position','Triceps chest arms','pushup','Bodyweight','Bodyweight'],
 ['Push Ups Wide','Chest','pushup','Bodyweight','Bodyweight'],
 ['Push Ups With Close Grip Feet Elevated','Triceps','pushup','Bench / Box','Bodyweight'],
 ['Push Ups With Feet Elevated','Chest','pushup','Bench / Box','Bodyweight'],
 ['Push Ups With Feet On An Swiss Ball','Chest','swiss_ball_pullin','Swiss Ball','Swiss Ball & TRX'],
 ['Push Ups With Wide Grip Feet Elevated','Chest','pushup','Bench / Box','Bodyweight'],
 ['Pyramid Swiss Ball Stretch','Back','swiss_ball','Swiss Ball','Swiss Ball & TRX'],
 // Q
 ['Quad Stretch With Band','Quads','stretch','Resistance Band','Mobility'],
 // R
 ['Rack Pull With Bands','Back','deadlift','Barbell, Rack & Bands','Free Weights'],
 ['Rack Pulls','Back','deadlift','Barbell & Power Rack','Free Weights'],
 ['Rear Delt Machine','Rear Deltoids','rear_delt_machine','Rear Delt Machine','Machines'],
 ['Recumbent Bike','Quads','recumbent_bike','Recumbent Bike','Cardio'],
 ['Renegade Row','Core, back','row','Dumbbells','Free Weights'],
 ['Rest','Recovery','stretch','Recovery','Mobility'],
 ['Reverse Band Bench Press','Triceps','bench','Barbell, Bench & Bands','Free Weights'],
 ['Reverse Band Box Squat','Quads','squat','Barbell, Box & Bands','Free Weights'],
 ['Reverse Band Deadlift','Back','deadlift','Barbell & Bands','Free Weights'],
 ['Reverse Band Power Squat','Quads','squat','Barbell & Bands','Free Weights'],
 ['Reverse Band Sumo Deadlift','Hamstrings','deadlift','Barbell & Bands','Free Weights'],
 ['Reverse Barbell Curl','Biceps','curl','Barbell','Free Weights'],
 ['Reverse Crunch','Abs Core','crunch','Bodyweight','Bodyweight'],
 ['Reverse EZ Bar Preacher Curl','Biceps','preacher_curl','EZ Bar & Preacher Bench','Free Weights'],
 ['Reverse Flyes','Back core','lateral_raise','Dumbbells','Free Weights'],
 ['Reverse Flyes With External Rotation','Shoulders','lateral_raise','Dumbbells','Free Weights'],
 ['Reverse Grip Tricep Pushdown','Tricep Arms','cable_pushdown','Cable Machine','Cables'],
 ['Reverse Pyramid Swiss Ball Stretch','Back','swiss_ball','Swiss Ball','Swiss Ball & TRX'],
 ['Reverse Triceps Bench Press','Triceps','bench','Barbell & Bench','Free Weights'],
 ['Rhomboids Foam Roller','Back','foam_roller','Foam Roller','Mobility'],
 ['Rocking Standing Calf Raise','Calves','calf_raise','Barbell / Bodyweight','Free Weights'],
 ['Romanian Deadlift','Hamstrings','deadlift','Barbell / Dumbbells','Free Weights'],
 ['Romanian Deadlift From Deficit','Hamstrings','deadlift','Barbell & Platform','Free Weights'],
 ['Rotate — Russian Twists x14 (7/side)','Core','wood_chop','Bodyweight / Weight','Bodyweight'],
 ['Rowing','Back Cardio','rowing_erg','Rowing Machine','Cardio'],
 ['Run','Run Cardio','cardio','Bodyweight','Cardio'],
 ['Russian Twist','Abs Core Stomach','wood_chop','Bodyweight / Medicine Ball','Bodyweight'],
 // S
 ['S DRIVE','Full Body','sled_push','S-Drive Performance Trainer','Cardio'],
 ['Scissor Kick','Core Abs','crunch','Bodyweight','Bodyweight'],
 ['Seated Barbell Military Press','Shoulders','press','Barbell & Bench','Free Weights'],
 ['Seated Barbell Twist','Abs','wood_chop','Barbell','Free Weights'],
 ['Seated Bent Over Dumbbell Triceps Extension','Triceps','tricep_kickback','Dumbbells & Bench','Free Weights'],
 ['Seated Bent Over One Arm Dumbbell Triceps Extension','Triceps','tricep_kickback','Dumbbell & Bench','Free Weights'],
 ['Seated Bent Over One Arm Dumbbell Triceps Extension Palms In','Triceps','tricep_kickback','Dumbbell & Bench','Free Weights'],
 ['Seated Bent Over Rear Delt Raise','Shoulders','lateral_raise','Dumbbells & Bench','Free Weights'],
 ['Seated Biceps Curl Machine','Biceps','preacher_curl','Bicep Curl Machine','Machines'],
 ['Seated Biceps Stretch With Partner','Biceps','stretch','Partner','Mobility'],
 ['Seated Box Squat','Quads','squat','Barbell & Box','Free Weights'],
 ['Seated Cable Bicep Curl Machine Supinated','Biceps','cable_curl','Cable Machine','Cables'],
 ['Seated Cable Crunch','Abs','cable_crunch','Cable Machine','Cables'],
 ['Seated Cable Internal Rotation','Shoulders','cable_fly','Cable Machine','Cables'],
 ['Seated Cable Lateral Raise','Shoulders','lateral_raise','Cable Machine','Cables'],
 ['Seated Cable Row','Back Lats','seated_cable_row','Cable Row Machine','Cables'],
 ['Seated Cable Row One Arm','Back','seated_cable_row','Cable Row Machine','Cables'],
 ['Seated Cable Row To Neck','Shoulders','seated_cable_row','Cable Row Machine','Cables'],
 ['Seated Cable Row Wide Grip','Back','seated_cable_row','Cable Row Machine','Cables'],
 ['Seated Cable Row Wide Hammer Grip','Back','seated_cable_row','Cable Row Machine','Cables'],
 ['Seated Cable Wrist Curl Palms Down','Forearms','wrist_curl','Cable Machine','Cables'],
 ['Seated Cable Wrist Curl Palms Up','Forearms','wrist_curl','Cable Machine','Cables'],
 ['Seated Calf Raise','Calf legs','calf_raise','Seated Calf Raise Machine','Machines'],
 ['Seated Chest Press Machine','Chest arms','chest_press_machine','Chest Press Machine','Machines'],
 ['Seated Close Grip Concentration Barbell Curl','Biceps','curl','Barbell & Bench','Free Weights'],
 ['Seated Dip Machine','Triceps','tricep_ext_machine','Seated Dip Machine','Machines'],
 ['Seated Dumbbell Palms Down Wrist Curl','Forearms','wrist_curl','Dumbbells & Bench','Free Weights'],
 ['Seated Dumbbell Palms Up Wrist Curl','Forearms','wrist_curl','Dumbbells & Bench','Free Weights'],
 ['Seated Dumbbell Shoulder Press','Shoulders','press','Dumbbells & Bench','Free Weights'],
 ['Seated Flat Bench Leg Pull In','Abs','crunch','Flat Bench','Bodyweight'],
 ['Seated Front Deltoid Stretch With Partner','Shoulders','stretch','Partner','Mobility'],
 ['Seated Glute Stretch With Partner','Glutes','stretch','Partner','Mobility'],
 ['Seated Good Mornings','Back','deadlift','Barbell & Bench','Free Weights'],
 ['Seated Hamstring And Calf Stretch With Band','Hamstrings','stretch','Resistance Band','Mobility'],
 ['Seated Hamstring Leg Hug Stretch','Hamstrings','stretch','Bodyweight','Mobility'],
 ['Seated Hamstring Stretch','Hamstrings','stretch','Bodyweight','Mobility'],
 ['Seated Leg Curl','Hamstrings Legs','leg_curl_seated','Seated Leg Curl Machine','Machines'],
 ['Seated Leg Press Machine','Quads','leg_press','Leg Press Machine','Machines'],
 ['Seated Lower Back Stretch','Back','stretch','Bodyweight','Mobility'],
 ['Seated Lower Back Stretch With Twist','Back','stretch','Bodyweight','Mobility'],
 ['Seated Overhead Ab Stretch','Abs','stretch','Bodyweight','Mobility'],
 ['Seated Plate Twist','Abs Core','wood_chop','Weight Plate','Free Weights'],
 ['Seated Row','Back lats biceps arms','seated_cable_row','Seated Row Machine','Machines'],
 ['Seated Triceps Press Machine','Triceps','tricep_ext_machine','Triceps Press Machine','Machines'],
 ['Seated Upper Body Stretch','Shoulders','stretch','Bodyweight','Mobility'],
 ['Seesaw Press (Alternating Side Press)','Shoulders','press','Dumbbells / Kettlebells','Free Weights'],
 ['Short Leg Calf Stretch','Calves','stretch','Bodyweight','Mobility'],
 ['Shoulder Circles','Shoulders','stretch','Bodyweight','Mobility'],
 ['Shoulder Dislocations','Shoulders','stretch','Band / Dowel','Mobility'],
 ['Shoulder Press With Bands','Shoulders','press','Resistance Band','Bodyweight'],
 ['Shoulder Raise','Shoulders','lateral_raise','Dumbbells','Free Weights'],
 ['Shoulder Stretch','Shoulders','stretch','Bodyweight','Mobility'],
 ['Side Bridge','Abs','side_plank','Bodyweight','Bodyweight'],
 ['Side Bridge Knees Bent','Abs','side_plank','Bodyweight','Bodyweight'],
 ['Side Jackknife','Abs','side_plank','Bodyweight','Bodyweight'],
 ['Side Lateral Raise','Shoulders','lateral_raise','Dumbbells','Free Weights'],
 ['Side Lying Lat Stretch','Lats','stretch','Bodyweight','Mobility'],
 ['Side Neck Stretch','Neck','stretch','Bodyweight','Mobility'],
 ['Side Plank','Abs Core Oblique','side_plank','Bodyweight','Bodyweight'],
 ['Side to Side Jumps','Jumps','jump','Bodyweight','Cardio'],
 ['Side To Side Pull Ups','Lats','pullup','Pull-Up Bar','Bodyweight'],
 ['Single Arm Kettlebell Squat','Lower body, Core, Upper body','squat','Kettlebell','Free Weights'],
 ['Single Arm Kettlebell Swing','Core, hips, glutes, upper back','kb_swing','Kettlebell','Free Weights'],
 ['Single Foot Balance','Glutes','stretch','Bodyweight','Mobility'],
 ['Single Leg Bridge Calf Stretch','Calves','bridge','Bodyweight','Mobility'],
 ['Single Leg Deadlift','Hamstrings, glutes, lower back','deadlift','Dumbbells / Kettlebell','Free Weights'],
 ['Single Leg Hip Raises','Glutes Hips Core','bridge','Bodyweight','Bodyweight'],
 ['Single Leg Press','Legs Quads','leg_press','Leg Press Machine','Machines'],
 ['Sit Squats','Quads','squat','Bodyweight / Box','Bodyweight'],
 ['Sit Ups','Abs','crunch','Bodyweight','Bodyweight'],
 ['Skater Hops','Glutes, thighs','jump','Bodyweight','Cardio'],
 ['Ski Erg','Shoulders Cardio','ski_erg','Ski Erg Machine','Cardio'],
 ['Skipping','Skipping rope','jump','Jump Rope','Cardio'],
 ['Skull Crushers','Triceps Arms','skull_crusher','EZ Bar / Dumbbells & Bench','Free Weights'],
 ['Sled Push','Full Body','sled_push','Weighted Sled','Cardio'],
 ['Smith Machine Bench Press','Chest','smith_bench','Smith Machine & Bench','Machines'],
 ['Smith Machine Bench Press Close Grip','Triceps','smith_bench','Smith Machine & Bench','Machines'],
 ['Squat — Goblet Squats x7 Reps','Quads, Glutes, Core, Shoulders','squat','Dumbbell / Kettlebell','Free Weights'],
 ['Squat Jerk','Quads','olympic_lift','Barbell','Free Weights'],
 ['Squat With Bands','Quads','squat','Resistance Band','Bodyweight'],
 ['Stairs (Home or Machine)','Cardio Legs','stair_climber','Stairs / Stair Machine','Cardio'],
 ['Standard Belt Squat Machine','Glutes, hamstrings, lower back, quads','belt_squat','Belt Squat Machine','Machines'],
 ['Standing Barbell Calf Raise','Calves','calf_raise','Barbell','Free Weights'],
 ['Standing Biceps Stretch','Biceps','stretch','Bodyweight','Mobility'],
 ['Standing Cable Flys','Chest','cable_fly','Cable Machine','Cables'],
 ['Standing Dumbbell Calf Raises','Calf Legs','calf_raise','Dumbbells','Free Weights'],
 ['Standing Dumbbell Reverse Curl','Biceps','curl','Dumbbells','Free Weights'],
 ['Standing Dumbbell Upright Row','Shoulders','row','Dumbbells','Free Weights'],
 ['Standing Elevated Quad Stretch','Quads','stretch','Bench / Wall','Mobility'],
 ['Standing Gastrocnemius Calf Stretch Foot On Bench','Calves','stretch','Bench','Mobility'],
 ['Standing Hamstring And Calf Stretch','Hamstrings','stretch','Bodyweight','Mobility'],
 ['Standing Hamstring And Calf Stretch With Band','Hamstrings','stretch','Resistance Band','Mobility'],
 ['Standing Inner Bicep Curl','Biceps','curl','Dumbbells','Free Weights'],
 ['Standing Lateral Stretch','Abs','stretch','Bodyweight','Mobility'],
 ['Standing Low Pulley Deltoid Raise','Shoulders','lateral_raise','Cable Machine','Cables'],
 ['Standing Low Pulley One Arm Triceps Extension','Triceps','cable_pushdown','Cable Machine','Cables'],
 ['Standing March','Core, Hips','cardio','Bodyweight','Cardio'],
 ['Standing Military Press','Shoulders core deltoids','press','Barbell','Free Weights'],
 ['Standing Palms Up Barbell Behind The Back Wrist Curl','Forearms','wrist_curl','Barbell','Free Weights'],
 ['Standing Pelvic Tilt','Back','stretch','Bodyweight','Mobility'],
 ['Standing Soleus And Achilles Stretch','Calves','stretch','Bodyweight','Mobility'],
 ['Swiss Ball Pull In','Abs Core','swiss_ball_pullin','Swiss Ball','Swiss Ball & TRX'],
 ['Swiss Ball Shoulder Press','Core shoulders arms','swiss_ball','Dumbbells & Swiss Ball','Swiss Ball & TRX'],
 ['Swiss Ball Squats','Quads','swiss_ball','Swiss Ball','Swiss Ball & TRX'],
 ['Swiss Ball Torso Rotation','Abs','swiss_ball','Swiss Ball','Swiss Ball & TRX'],
 // T
 ['T Bar Row','Back','row','T-Bar Row Machine / Landmine','Machines'],
 ['The Full Body Strength Pyramid Workout','HIIT Legs Quads','jump','Full Body HIIT','Cardio'],
 ['Toe Taps On Bench','Quads','cardio','Bench','Cardio'],
 ['Toe Touches','Abs Core','crunch','Bodyweight','Bodyweight'],
 ['Top Plank','Abdominals, Core, Obliques, Shoulders','plank','Bodyweight','Bodyweight'],
 ['Torso Rotation','Obliques, Core','wood_chop','Torso Rotation Machine','Machines'],
 ['Traveling Dumbbell Lunge Without Pause','Quads','lunge','Dumbbells','Free Weights'],
 ['Treadmill','Treadmill Walk Run Cardio','treadmill','Treadmill','Cardio'],
 ['Treadmill Walk (5% incline)','Cardio Legs','treadmill','Treadmill (5% Incline)','Cardio'],
 ['Tricep Dumbbell Kickback','Tricep Arms','tricep_kickback','Dumbbells','Free Weights'],
 ['Tricep Pushdown Rope Attachment','Tricep Arms','cable_pushdown','Cable Machine (Rope)','Cables'],
 ['Triceps Extension Machine','Triceps','tricep_ext_machine','Triceps Extension Machine','Machines'],
 ['Triceps Pushdown','Triceps','cable_pushdown','Cable Machine','Cables'],
 ['Triceps Pushdown V-Bar Attachment','Triceps','cable_pushdown','Cable Machine (V-Bar)','Cables'],
 ['Triceps Stretch','Triceps','stretch','Bodyweight','Mobility'],
 ['TRX Biceps Curl','Biceps, core','trx','TRX Straps','Swiss Ball & TRX'],
 ['TRX Row','Back','trx','TRX Straps','Swiss Ball & TRX'],
 ['TRX Single Arm Row','Back, shoulders, arms, core','trx','TRX Straps','Swiss Ball & TRX'],
 ['TRX Squat','Quads, hamstrings, and glutes, core','trx','TRX Straps','Swiss Ball & TRX'],
 ['TRX Standing Rollout','Upper body, core','trx','TRX Straps','Swiss Ball & TRX'],
 ['Tuck Crunch','Abs core stomach','crunch','Bodyweight','Bodyweight'],
 ['Two Arm Kettlebell Row','Back','row','Kettlebells','Free Weights'],
 ['Two Swiss Ball Push Up','Chest','swiss_ball_pullin','Swiss Balls','Swiss Ball & TRX'],
 ['Two-Arm Kettlebell Military Press','Kettlebell Shoulders','press','Kettlebells','Free Weights'],
 // U
 ['Upper Back Foam Roller','Back','foam_roller','Foam Roller','Mobility'],
 ['Upper Back Stretch','Back','stretch','Bodyweight','Mobility'],
 ['Upright Barbell Row','Shoulders arms delts','row','Barbell','Free Weights'],
 ['Upright Cable Row','Shoulders Delts','seated_cable_row','Cable Machine','Cables'],
 ['Upright Row With Bands','Traps','row','Resistance Band','Bodyweight'],
 // W
 ['Wall Ball','Legs, Core, Chest, Shoulders, Back Stabilizers','wall_ball','Medicine Ball & Wall','Free Weights'],
 ['Wall Chest Stretch 90 Degrees','Chest','stretch','Wall','Mobility'],
 ['Wall Chest Stretch Straight Arm','Chest','stretch','Wall','Mobility'],
 ['Weighted Ball Hyperextension','Back','swiss_ball','Swiss Ball & Weight','Swiss Ball & TRX'],
 ['Weighted Bench Dip','Triceps','dip','Bench & Weight Plate','Free Weights'],
 ['Weighted Chin Up','Biceps, back, lats, core','pullup','Pull-Up Bar & Weight Belt','Free Weights'],
 ['Weighted Pull Up','Back Lats Arms','pullup','Pull-Up Bar & Weight Belt','Free Weights'],
 ['Weighted Punches','Arms Core Cardio','heavy_bag','Light Dumbbells','Cardio'],
 ['Weighted Sissy Squat','Legs Quads Glutes','squat','Weight Plate / Sissy Bench','Free Weights'],
 ['Wide Grip Assisted Pull Up','Back lats arms','pullup','Assisted Pull-Up Machine','Machines'],
 ['Wide Grip Barbell Bench Press','Chest','bench','Barbell & Bench','Free Weights'],
 ['Wide Grip Decline Barbell Bench Press','Chest','bench','Barbell & Decline Bench','Free Weights'],
 ['Wide Grip Decline Barbell Pullover','Chest','bench','Barbell & Decline Bench','Free Weights'],
 ['Wide Stance Barbell Squat','Legs Quads Glutes','squat','Barbell','Free Weights'],
 ['Wide Stance Stiff Legs Deadlift','Hamstrings','deadlift','Barbell','Free Weights'],
 ['Windmill Toe Touches','Hamstrings','stretch','Bodyweight','Mobility'],
 ['Wood Chop','Core, Hips','wood_chop','Cable / Dumbbell','Cables'],
 ['World\'s Greatest Stretch','Full body','stretch','Bodyweight','Mobility'],
 ['Wrist Roller','Forearms','wrist_curl','Wrist Roller','Free Weights'],
 // Y
 ['YBell Crawl out to Mountain Climb','Full Body','mountain_climber','YBell','Free Weights'],
 ['YBell Low Squat','Legs Quads Glutes','squat','YBell','Free Weights'],
 ['YBell Low Swing','Full Body','kb_swing','YBell','Free Weights'],
 // Z
 ['Zercher Squats','Quads','squat','Barbell','Free Weights'],
 ['Zottman Curl','Biceps Arms','curl','Dumbbells','Free Weights']
]

function classifyMuscleGroup(name,muscle,cat){
 const n=(name||'').toLowerCase(),m=(muscle||'').toLowerCase()
 if(cat==='Mobility'||/stretch|foam\s*roller|child's\s*pose|happy\s*cat|hug\s*knees|hug\s*a\s*ball|circle|disloc|crossover|balance|\brest\b|pelvic\s*tilt/.test(n))return 'Stretches'
 if(/chest|pec/.test(m))return 'Chest'
 if(/tricep/.test(m))return 'Triceps'
 if(/bicep|forearm/.test(m))return 'Biceps & Forearms'
 if(/shoulder|delt|rotator|neck/.test(m))return 'Shoulders'
 if(/lat|back|trap|rhomboid/.test(m))return 'Back'
 if(/quad|hamstring|glute|calf|calves|leg|adductor|abductor|hip|thigh|lower\s*body|feet|ankle/.test(m))return 'Legs & Glutes'
 if(/abs|abdomin|oblique|core|stomach|torso/.test(m))return 'Abs & Core'
 if(/cardio|hiit|full\s*body|run|cycle|skip|jump|speed/.test(m)||cat==='Cardio')return 'Cardio & Full Body'
 return 'Cardio & Full Body'
}

const _mergedRaw=(typeof RAW_CATALOG_PART2!=='undefined'?RAW_CATALOG_PART2.concat(RAW_CATALOG_PART1):RAW_CATALOG_PART1)
const _seenNames=new Set()
const LEGACY_CATALOG=_mergedRaw
 .filter(r=>{const k=r[0].toLowerCase();if(_seenNames.has(k))return false;_seenNames.add(k);return true})
 .map((r,idx)=>{
  const muscleGroup=classifyMuscleGroup(r[0],r[1],r[4])
  const isStretch=muscleGroup==='Stretches'||r[4]==='Mobility'||/stretch|foam\s*roller/.test(r[0].toLowerCase())
  return {
   id:'ex-'+idx,
   name:r[0],
   muscle:r[1],
   rig:r[2],
   equipment:r[3],
   cat:r[4],
   muscleGroup,
   isStretch,
   isLegacy:true,
   letter:(r[0].match(/[A-Za-z]/)||['#'])[0].toUpperCase()
  }
 })
 .sort((a,b)=>a.name.localeCompare(b.name))

const LEGACY_CATALOG_MAP={}
LEGACY_CATALOG.forEach(item=>{LEGACY_CATALOG_MAP[item.name.toLowerCase()]=item})

const _tabCap = t => {
 const s = String(t || 'strength').toLowerCase()
 if (s === 'stretches') return 'Stretches'
 if (s === 'cardio') return 'Cardio'
 return 'Strength'
}

const CATALOG=(typeof CORE30_LIST!=='undefined'&&Array.isArray(CORE30_LIST)&&CORE30_LIST.length)
 ?CORE30_LIST.map(c=>{
  const tabName=_tabCap(c.tab)
  const primaryText=(c.primaryMuscles||[]).map(m=>m.replace(/_/g,' ').replace(/\b\w/g,s=>s.toUpperCase())).join(', ')
  const leg=LEGACY_CATALOG_MAP[(c.legacyName||c.originalName||'').toLowerCase()]||LEGACY_CATALOG_MAP[(c.displayName||'').toLowerCase()]||null
  const rig=(leg&&leg.rig)||c.rigPreset||'squat'
  const muscleGroup=c.muscleGroup||(tabName==='Stretches'?'Stretches':(tabName==='Cardio'?'Cardio & Full Body':'Strength'))
  return {
   id:c.exerciseId||c.id,
   exerciseId:c.exerciseId||c.id,
   order:c.order,
   name:c.displayName,
   legacyName:c.legacyName||c.originalName||c.displayName,
   aliases:Array.isArray(c.aliases)?c.aliases:[],
   tab:tabName,
   muscle:c.muscleLabel||primaryText||'Full Body',
   primaryMuscles:c.primaryMuscles||[],
   secondaryMuscles:c.secondaryMuscles||[],
   rig,
   equipment:c.equipmentLabel||'Bodyweight',
   cat:c.category||tabName,
   muscleGroup,
   isStretch:tabName==='Stretches',
   isCore30:true,
   isLegacy:false,
   core30:c,
   letter:(c.displayName.match(/[A-Za-z]/)||['#'])[0].toUpperCase()
  }
 })
 :LEGACY_CATALOG.slice()

const MUSCLE_GROUPS=['Chest','Back','Shoulders','Biceps & Forearms','Triceps','Legs & Glutes','Abs & Core','Cardio & Full Body','Stretches']
const CATALOG_LETTERS=[...new Set(CATALOG.map(c=>c.letter))].sort()

const CATALOG_MAP={}
const CATALOG_ID_MAP={}
CATALOG.forEach(item=>{
 CATALOG_MAP[item.name.toLowerCase()]=item
 if(item.exerciseId)CATALOG_ID_MAP[item.exerciseId]=item
 if(item.legacyName)CATALOG_MAP[item.legacyName.toLowerCase()]=item
 ;(item.aliases||[]).forEach(a=>{
  const k=String(a||'').trim().toLowerCase()
  if(k&&!CATALOG_MAP[k])CATALOG_MAP[k]=item
 })
})

function resolveCatalogEntry(nameOrId){
 if(!nameOrId)return null
 const raw=String(nameOrId).trim()
 const low=raw.toLowerCase()
 if(CATALOG_ID_MAP[raw])return CATALOG_ID_MAP[raw]
 if(CATALOG_MAP[low])return CATALOG_MAP[low]
 if(typeof lookupCore30==='function'){
  const c=lookupCore30(raw)
  if(c&&CATALOG_ID_MAP[c.id])return CATALOG_ID_MAP[c.id]
 }
 if(LEGACY_CATALOG_MAP[low])return LEGACY_CATALOG_MAP[low]
 return null
}

const REGISTRY_HEALTH=typeof indexEquipmentRegistry==='function'?indexEquipmentRegistry(CATALOG):{totalEquip:0,missing:[]}

/* Generate exercise-specific tailored step-by-step instructions */
function getExerciseGuide(name,rigOverride){
 const entry=resolveCatalogEntry(name)
 if(entry&&entry.isCore30&&entry.core30){
  const c=entry.core30
  const cues=c.cues||{}
  const steps=[]
  if(cues.setup)steps.push('Setup: '+cues.setup)
  if(cues.execution)steps.push('Execution: '+cues.execution)
  if(cues.breathing)steps.push('Breathing: '+cues.breathing)
  if(cues.avoid)steps.push('Avoid: '+cues.avoid)
  const equipmentIds=typeof resolveExerciseEquipment==='function'?resolveExerciseEquipment(entry.name,entry.equipment,entry.rig):[]
  return {
   exerciseId:c.id,
   title:entry.name,
   muscle:entry.muscle,
   primaryMuscles:c.primaryMuscles||[],
   secondaryMuscles:c.secondaryMuscles||[],
   equipment:entry.equipment,
   equipmentIds,
   cat:entry.cat,
   tab:entry.tab,
   rig:entry.rig,
   isCore30:true,
   isLegacy:false,
   core30:c,
   cue:cues.execution||cues.setup||'Move with smooth control through full range of motion.',
   steps:steps.length?steps:['Set up cleanly, move with smooth control, and breathe steadily.']
  }
 }
 const rig=matchExerciseType(name,rigOverride||(entry&&entry.rig))
 const base=EXERCISES[rig]||EXERCISES.generic
 const title=entry?entry.name:(name||base.label)
 const muscle=entry?entry.muscle:base.muscle
 const equipment=entry?entry.equipment:base.equipment
 const equipmentIds=entry&&Array.isArray(entry.equipmentIds)?entry.equipmentIds:(typeof resolveExerciseEquipment==='function'?resolveExerciseEquipment(title,equipment,rig):[])
 const cat=entry?entry.cat:(base.cat||'General')
 const lower=title.toLowerCase()
 const isLegacy=!!(entry&&entry.isLegacy)

 const steps=base.steps.slice()
 const tips=[]
 if(/wide\s*grip|wide\s*stance/.test(lower))tips.push('Use a wider-than-shoulder grip/stance to emphasize outer leverage and stretch.')
 if(/close\s*grip|narrow\s*stance/.test(lower))tips.push('Keep grip or stance narrower than shoulder-width and track elbows/knees cleanly.')
 if(/one\s*arm|single\s*arm/.test(lower))tips.push('Brace your core firmly to prevent torso twisting; complete equal reps on both arms.')
 if(/single\s*leg|one\s*leg|pistol|bulgarian/.test(lower))tips.push('Keep hips square and balanced over your working foot; repeat evenly on both sides.')
 if(/rest/.test(lower))return {title,muscle,equipment,equipmentIds:[],cat,rig,isLegacy,cue:'Active recovery interval—catch your breath, hydrate, and prepare mentally for the next set.',steps:['Walk slowly or sit upright with relaxed shoulders to bring your heart rate down.','Take slow nasal inhales and long exhales for the full rest period.','Sip water and check your form setup before beginning the next exercise.']}

 if(tips.length)steps.push(tips[0])
 return {title,muscle,equipment,equipmentIds,cat,rig,isLegacy,cue:base.cue,steps}
}
