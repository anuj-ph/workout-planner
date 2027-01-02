/* Made by tools/exercises/build_list.py. Each line: name|group|equipment|unit|other names... */
const LIST_GROUPS=["Abs & Core", "Back", "Biceps", "Calves & Shins", "Cardio", "Chest", "Forearms", "Full Body", "Legs & Glutes", "Neck", "Other", "Shoulders", "Stretches", "Triceps"]
const LIST_EQUIPMENT=["", "Ab wheel", "BOSU", "Band", "Barbell", "Battle ropes", "Box or bench", "Cable", "Dip bars", "Dumbbell", "EZ bar", "Foam roller", "Jump rope", "Kettlebell", "Landmine", "Machine", "Medicine ball", "Plate", "Pull-up bar", "Sandbag", "Sled", "Sliders", "Smith machine", "Stability ball", "Strongman", "Suspension & rings", "Trap bar", "Tyre"]
const LIST_UNITS=["reps", "sec", "min"]
const LIST_RAW=`180° Turn|4|0|0
2-to-1 Landing|8|0|0
3-Cone L-Drill|4|0|0|L-Drill (3 Cone Drill)
3-Part Linear Start Drill|4|0|0|Linear 3-Part Start Technique
3-Point Stance Chest Push|5|16|0|Chest Push from 3 point stance
3/4 Sit-Up|0|0|0
4-Corner Drill|4|0|0
45° Bicycle Twist|0|0|0|45 Degree Bicycle Twisting
45° Knee-to-Elbow Bicycle Twist|0|0|0|45 Degree Bicycle Twist Knee To Elbow
45° Machine Back Extension|1|15|0|Machine 45 Degree Back Extension
45° Roman Chair Side Bend|0|15|0|45° Roman Chair Side Bend (oblique hyperextension)
45° Side Bend|0|0|0|45 Degree Side Bend
5-10-5 Agility Shuttle|4|0|2|Pro Agility Shuttle (5-10-5)
90/90 Hamstring Stretch|12|0|1|90/90 Hamstring
90/90 Hip Stretch|12|0|1
90/90 Hip Switches|12|0|1
90° Heel Touch|0|0|0|90 Degree Heel Touch
A-Skips|4|0|1
Ab Roller|0|1|0
Ab Stretch (Variation 1)|12|0|1|Abdominals Stretch Variation One
Ab Stretch (Variation 2)|12|0|1|Abdominals Stretch Variation Two
Ab Stretch (Variation 3)|12|0|1|Abdominals Stretch Variation Three
Ab Stretch (Variation 4)|12|23|1|Abdominals Stretch Variation Four
Ab Wheel Crawls|0|1|1
Ab Wheel Inchworm|7|1|0
Ab Wheel Isometric Hold|0|1|1
Ab Wheel Knee Tuck|0|1|0|Ab Wheel Knee Tucks
Ab Wheel Mountain Climbers|0|1|0
Ab Wheel Pikes|0|1|0
Ab Wheel Plank|0|1|1
Ab Wheel Rollout|0|1|0
Adductor|12|0|1
Adductor Foam Roll|12|11|1
Adductor Rock-Backs|12|0|1
Adductor Stretch|12|0|1|Adductor / Groin Stretch
Adductor/Groin|12|0|1
Advanced Kettlebell Windmill|7|13|0
Agility Ladder Icky Shuffle|4|0|1
Agility Ladder Straddle Hop|4|0|0|Agility Ladder In Out (Straddle Hops)
Air Bike|4|15|2
Air Bike (Arms Only)|4|15|2|Airbike Upper Body Only
Air Bike (Legs Only)|4|15|2
Air Bike Sprint|4|15|1
Ali Shuffle|4|0|1
Alternating Arm-and-Leg Plank|0|0|1|Alternate Arm Leg Plank
Alternating Arm-and-Leg Plank Hold|0|0|1|Alternate Arm Leg Plank Hold
Alternating Band Biceps Curl|2|3|0|Alternate Biceps Curl Resistance Band
Alternating Band Biceps Hammer Curls|2|3|0|Alternating Biceps Hammer Curls Resistance Band
Alternating Cable Shoulder Press|11|7|0
Alternating Deltoid Raise|11|9|0
Alternating Dumbbell Clean|7|9|0
Alternating Dumbbell Curl|2|9|0
Alternating Floor Press|5|13|0
Alternating Foot Step|10|0|0|Alternate Foot Step
Alternating Front Kick in Place|4|0|1|Alternate Front Kick In Place
Alternating Hammer Curl|2|9|0|Alternate Hammer Curl
Alternating Hamstring Curl|8|0|0
Alternating Hamstring Curl with Punch|8|0|0
Alternating Hang Clean|7|13|0
Alternating Hanging Knee Raise|0|18|0|Alternating Hanging Knee Raises
Alternating Heel Touch|0|0|0
Alternating Incline Dumbbell Curl|2|9|0|Alternate Incline Dumbbell Curl
Alternating Kettlebell Press|11|13|0
Alternating Kettlebell Row|1|13|0
Alternating Leg Diagonal Bound|8|0|0|Alternate Leg Diagonal Bound
Alternating Leg Lift|0|0|0|Alternating Leg Lifts
Alternating Lunge with Rotation|8|0|0
Alternating Lying Floor Leg Raise|0|0|0|Alternate Lying Floor Leg Raise
Alternating Oblique Crunch|0|0|0|Alternate Oblique Crunch
Alternating Oblique Sit-Up|0|0|0|Alternating Oblique Sit Ups
Alternating Plank Lunge|0|0|0
Alternating Renegade Row|1|9|0
Alternating Rope Wave|4|5|1
Alternating Split Squat Jump|8|0|0|Alternating Split Squat Jumps
Alternating Step Out|4|0|1
Alternating Superman|0|0|0|Alternate Superman
Alternating Wave|4|5|1|Alternating Waves
Alternating Waves + Squat|8|5|1
Ankle Circles|12|0|1
Ankle Eversion|3|3|0
Ankle on the Knee|12|0|1
Ankle Rocks|12|0|1
Anterior Tibialis Foam Roll|12|11|1|Anterior Tibialis-SMR
Anti-Gravity Press|11|0|0
Aqua Jogging|4|0|2
Arc Trainer|4|15|2
Archer Pull-Up|1|18|0
Archer Push-Up|5|0|0
Arm Circles|12|0|1
Arm Circles (Front and Back)|12|0|1|Arm Circles (Front & Back)
Arm Crossovers|5|0|0
Arnold Dumbbell Press|11|9|0
Around the World (Abs)|7|0|0
Around the World Superman Hold|7|0|1
Around the Worlds|7|9|0
Around-the-Body Slingshot|7|0|0|Slingshot (Around the Body)
Arrow Drill|4|0|0
Assault Bike|4|15|2
Assault Runner|4|15|2
Assisted Dip|13|8|0
Assisted Dip Machine|13|15|0
Assisted Partner Pistol Squat|8|0|0
Assisted Pistol Squat|8|0|0|Pistol Squat (Assisted)
Assisted Pull-Up|1|18|0
Atlas Stone Trainer|7|24|0
Atlas Stones|7|24|0
Axle Deadlift|8|4|0
B-Skips|4|0|1
B-Stance Hip Thrust|8|6|0
B-Stance Romanian Deadlift|8|0|0|B-Stance RDL
Back Extension|1|15|0|Hyperextensions (Back Extensions)
Back Extension (No Bench)|1|6|0|Hyperextensions With No Hyperextension Bench
Back Lever|1|18|0
Back Squat|8|4|0
Back Squeeze|1|0|1
Backpack Biceps Curl|2|0|0
Backpack Row|1|0|0
Backpedal|4|0|2|Backpedal (Achteruit Rennen)
Backstroke Swim|4|0|2
Backward Drag|7|0|1
Backward Jumping|8|0|0
Backward Medicine Ball Throw|7|16|0
Backward Run (2-ins)|4|0|0
Backward Sled Drag|7|20|1
Backward Traverse|4|0|2
Backward Walk|4|0|2|Backward Walk (Achteruit Lopen)
Bag Tackle and Reset|10|0|0|Bag Tackle & Reset (Omgooien & Rechtzetten)
Balance Board|8|0|1
Ball Back Extension|1|23|0
Ball Chest Pass|5|16|0
Ball Leg Curl|8|23|0
Ball Lunge|8|23|0|Ball Lunges
Ball Push-Up|5|23|0|Ball Push Ups
Ball Russian Twist|0|16|0
Ball Sit-Up|0|23|0|Ball Sit Ups
Ball Slam|7|16|0|Ball Slams
Ball Squat Press|7|23|0
Band Ankle Dorsiflexion|3|3|0
Band Ankle Dorsiflexion Mobilization|12|3|1|Banded Ankle Dorsiflexion Mobilization
Band Ankle Inversion / Posterior Tibialis Pull|3|3|0|Banded Ankle Inversion / Posterior Tibialis Pull
Band Assisted Pull-Up|1|3|0
Band Biceps Curl|2|3|0|Band Bicep Curl
Band Calf Raise|3|3|0|Calf Raises - With Bands
Band Chest Fly|5|3|0
Band Chest Press|5|3|0
Band Clamshell|8|3|0|Banded Clamshell
Band Crossover|5|3|0|Cross Over - With Bands
Band D2 Flexion|11|3|0
Band Deadlift|8|3|0
Band Drinking Bird Row|1|3|0|Drinking Bird Row – Band
Band Eccentric Tibialis Raise|3|3|0|Banded Eccentric Tibialis Raise
Band External Rotation|11|3|0
Band External Shoulder Rotation|11|3|0|External Shoulder Rotation – Band
Band Glute Bridge|8|3|0
Band Glute Kickback|8|3|0
Band Good Morning|1|3|0
Band Good Morning (Pull Through)|1|3|0
Band High Face Pull|11|3|0
Band Hip Abduction|8|3|0
Band Hip Adductions|8|3|0
Band Hip Extension|8|3|0|Hip Extension with Bands
Band Hip Flexion|8|3|0|Hip Flexion with Band
Band Hip Hinge|8|3|0|Hip Hinge – Band
Band Hip Lift|8|3|0|Hip Lift with Band
Band Hip Thrust|8|3|0|Hip Thrust – Band
Band Horizontal Wood Chop|0|3|0|Horizontal Wood Chop – Band
Band Internal Rotation|11|3|0
Band Internal Shoulder Rotation|11|3|0|Internal Shoulder Rotation – Band
Band Kneeling Pulldown|1|3|0
Band Lat Pulldown|1|3|0
Band Lateral Raise|11|3|0
Band Lateral Walk|8|3|1
Band Leg Curl|8|3|0
Band Leg Extension|8|3|0
Band Lying Leg Curl|8|3|0
Band Monster Walk|8|3|1|Banded Monster Walk
Band Overhead Press|11|3|0
Band Pallof Press|0|3|0
Band Pull Apart|11|3|0
Band Pull-Through|8|3|0
Band Pullover|1|3|0
Band Push Press|11|3|0
Band Rebound External Rotation|11|3|0|Rebound External Rotation – Band
Band Reverse Fly|11|3|0|Back Flyes - With Bands
Band Romanian Deadlift|8|3|0
Band Row|1|3|0
Band Seated Half Good Morning|1|3|0|Seated Half Good Morning – Band
Band Seated Pulldown|1|3|0
Band Shoulder Dislocates|12|3|1
Band Shrug|1|3|0
Band Side Kicks|8|3|0|Side Kicks – Band
Band Single-Arm Lateral Raise|11|3|0
Band Single-Arm Row Lunge|8|3|0|One-Arm Row Lunge – Band
Band Skull Crusher|13|3|0
Band Squat|8|3|0
Band Straight-Arm Pulldown|1|3|0
Band Triceps Kickback|13|3|0|Band Tricep Kickbacks
Band Triceps Pushdown|13|3|0|Band Tricep Pushdown
Band Upright Row|11|3|0|Upright Row - With Bands
Band Wood Chop|0|3|0|Band Wood Chopper
Bar Hang|6|18|1
Barbell Ab Rollout|0|4|0
Barbell Alternating Biceps Curl|2|4|0|Barbell Alternate Biceps Curl
Barbell Back Squat|8|4|0
Barbell Band Back Squat|8|3|0|Barbell Banded Back Squat
Barbell Behind Neck Push Press|11|4|0
Barbell Behind the Back 30° Shrug|1|4|0|Barbell Behind The Back 30 Degree Shrug
Barbell Behind-the-Neck Press|11|4|0|Behind the Neck Press – Barbell
Barbell Bench Lateral Step-Up|8|4|0
Barbell Bench Press|5|4|0
Barbell Bench Press - Medium Grip|5|4|0
Barbell Bench Squat|8|4|0|Barbell Squat To A Bench
Barbell Bent-Over Row - Overhand|1|4|0
Barbell Biceps Curl|2|4|0
Barbell Bulgarian Split Squat|8|4|0
Barbell Calf Jump|3|4|0
Barbell Calf Raise|3|4|0|Calf Raise – Barbell
Barbell Clean and Jerk|7|4|0
Barbell Clean and Press|7|4|0
Barbell Clean Deadlift|8|4|0
Barbell Clean Pull|7|4|0
Barbell Close-Grip Feet-Up Bench Press|5|4|0|Close-Grip Feet-Up Bench Press – Barbell
Barbell Curls Lying Against An Incline|2|4|0
Barbell Deadlift|8|4|0
Barbell Decline Shrug|1|4|0
Barbell Drag Biceps Curl|2|4|0
Barbell Feet-Up Bench Press|5|4|0|Feet-Up Bench Press – Barbell
Barbell Floor Press|5|4|0
Barbell Forearm Roll-Up|6|4|0|Forearm Roll-Up – Barbell
Barbell Front Rack Curtsy Lunge|8|4|0|Front Rack Curtsy Lunge – Barbell
Barbell Front Rack Step-Up Knee Drive|8|4|0
Barbell Front Raise|11|4|0
Barbell Front Squat|8|4|0|Barbell Front Chest Squat|Front Barbell Squat
Barbell Front Squat to Bench|8|4|0|Front Barbell Squat To A Bench
Barbell Full Clean|7|4|0
Barbell Full Squat|8|4|0
Barbell Glute Bridge|8|4|0
Barbell Good Morning|1|4|0|Barbell Good Morning, bar on the upper back
Barbell Guillotine Bench Press|5|4|0
Barbell Hack Squat|8|4|0
Barbell High Incline Bench Press|5|4|0
Barbell Hip Thrust|8|4|0
Barbell Incline Bench Press|5|4|0
Barbell Incline Bench Press - Medium Grip|5|4|0
Barbell Incline Shoulder Raise|11|4|0
Barbell Jefferson Curl|1|4|0|Barbell Spinal Jefferson Curl
Barbell Kneeling Cuban Rotation|11|4|0|Kneeling Cuban Rotation – Barbell
Barbell Landmine Row|1|14|0
Barbell Lap Curl|2|4|0
Barbell Lunge|8|4|0
Barbell Muscle Snatch|7|4|0
Barbell Overhead Press|11|4|0
Barbell Overhead Triceps Extension|13|4|0|Overhead Tricep Extension – Barbell
Barbell Pause Deadlift|8|4|0|Pause Deadlift – Barbell
Barbell Pause Squat|8|4|0|Pause Squat – Barbell
Barbell Power Snatch|7|4|0
Barbell Preacher Curl|2|4|0|Preacher Curl – Barbell
Barbell Pullover|1|4|0
Barbell Push Press|11|4|0|Push Press – Barbell
Barbell Rack Pull|1|4|0
Barbell Rear Delt Row|11|4|0
Barbell Reverse Biceps Curl|2|4|0
Barbell Reverse Deadlift|8|4|0
Barbell Reverse Lunge|8|4|0
Barbell Rollout from Bench|0|4|0
Barbell Romanian Deadlift|8|4|0
Barbell Row|1|4|0|Row – Barbell
Barbell Seated Calf Raise|3|4|0
Barbell Seated Shoulder Press|11|4|0|Seated Shoulder Press – Barbell
Barbell Shrug|1|4|0
Barbell Shrug Behind the Back|1|4|0
Barbell Side Bend|0|4|0
Barbell Side Split Squat|8|4|0
Barbell Single-Arm Biceps Curl|2|4|0
Barbell Sit-Up|0|4|0
Barbell Skull Crusher|13|4|0
Barbell Snatch|7|4|0
Barbell Split Squat|8|4|0
Barbell Squat|8|4|0
Barbell Step-Up|8|4|0
Barbell Step-Up Knee Drive|8|4|0
Barbell Stiff-Leg Deadlift|8|4|0|Barbell Stiff Leg Deadlifts
Barbell Sumo Deadlift|8|4|0|Sumo Deadlift – Barbell
Barbell Sumo Squat|8|4|0|Sumo Squat – Barbell
Barbell Thruster|7|4|0
Barbell Upright Row|11|4|0|Upright Barbell Row
Barbell Walking Lunge|8|4|0
Barbell Wrist Curl|6|4|0
Barbell Wrist Curl Behind the Back|6|4|0|Wrist Curl Behind the Back – Barbell
Barbell Wrist Extension|6|4|0|Wrist Extension – Barbell
Barbell Z Press|11|4|0|Z Press – Barbell
Battle Rope Double Wave|4|5|1|Battle Rope Double Waves
Battle Rope Jumping Jacks|4|5|1
Battle Rope Russian Twist|0|5|1
Battle Ropes|4|5|1
Bayesian Curl|2|7|0
Bear Crawl|7|0|1
Bear Crawl Drag|7|0|1
Bear Crawl Sled Drags|7|20|1
Bear Hug Carry|7|0|1
Bear Plank|0|0|1
Beginner Wall Rollout|0|0|0|Wall Rollout (Beginner)
Behind Head Chest Stretch|12|0|1
Behind-the-Neck Press|11|0|0
Behind-the-Neck Press (Band/Cable)|11|3|0|Behind Neck Press Resistance Band Cable
Bell Jump|8|0|0|Bell Jumps
Belt Squat|8|15|0
Bench Alternating Step-Up|8|6|0|Bench Alternating Step Ups
Bench Bulgarian Split Squats Left|8|6|0
Bench Bulgarian Split Squats Right|8|6|0
Bench Dip|13|6|0
Bench Dip (Knees Bent)|13|6|0
Bench Dip on Floor|13|6|0
Bench Jump|8|6|0
Bench Press|5|4|0
Bench Press with Bands|5|4|0
Bench Press with Chains|5|4|0
Bench Pull-Up|1|6|0|Bench Pull-Ups
Bench Reverse Hyperextension|1|15|0|Reverse Hyperextension (Bench)
Bench Reverse Plank Hold|0|6|1
Bench Single-Arm Dumbbell Triceps Extension|13|9|0|Dumbbell One Arm Triceps Extension (On Bench)
Bench Sprint|4|6|1
Bench Triceps Dip Leg Curl|8|15|0|Bench Triceps Dip Leg Curls
Bench Triceps Dip Straight Legs|13|6|0
Bent Press|11|13|0
Bent-Arm Barbell Pullover|1|4|0
Bent-Arm Dumbbell Pullover|1|9|0
Bent-Knee Hip Raise|0|0|0
Bent-Knee Soleus Raise|3|0|0
Bent-Over Barbell Row|1|4|0
Bent-Over Broomstick Twist|0|0|0
Bent-Over Low Cable Lateral Raise|11|7|0|Bent Over Low-Pulley Side Lateral
Bent-Over Row|1|4|0
Bent-Over Single-Arm Long Bar Row|1|14|0|Bent Over One-Arm Long Bar Row
Bent-Over Two-Arm Long Bar Row|1|14|0
Bent-Over Two-Dumbbell Row|1|9|0
Bent-Over Two-Dumbbell Row with Palms in|1|9|0
Biceps Curl|2|0|0|Bicep Curls
Bicycle Crunch|0|0|0
Bird Dog|0|0|0
Block Snatch|7|4|0
Board Press|5|4|0
Body Roundhouse Kick|4|0|1|Roundhouse Kicks (Lichaam)
Body Saw|0|0|0
Body Saw Plank|0|0|1
Body Shots (Hooks)|4|0|0
Body Triceps Press|13|0|0|Body Tricep Press
Body-Up|13|0|0
Bodyweight Alternating Curtsy Lunge|8|0|0
Bodyweight Alternating Lateral Lunge|8|0|0
Bodyweight Alternating Reverse Lunge|8|0|0|Bodyweight Alternating Reverse Lunges
Bodyweight Box Squat|8|6|0
Bodyweight Box Step-Up|8|6|0|Bodyweight Step-Up On Step Box
Bodyweight Calf Raise|3|0|0|Bodyweight Calf Raises
Bodyweight Curl|2|0|0
Bodyweight Deadlift|8|0|0
Bodyweight Deficit Reverse Lunge|8|0|0
Bodyweight Donkey Calf Raise|3|6|0
Bodyweight Elevated Push-Up|5|0|0
Bodyweight Fire Hydrant|8|0|0|Fire Hydrant Bodyweight
Bodyweight Fly|5|0|0|Bodyweight Flyes
Bodyweight Forward Lunge|8|0|0
Bodyweight Good Mornings|1|0|0
Bodyweight Hip Abduction|8|0|0
Bodyweight Hip Thrust|8|0|0
Bodyweight Jefferson Curl|1|0|0|Bodyweight Spinal Jefferson Curl
Bodyweight Jump Squat|8|0|0|Jump Squat – Bodyweight
Bodyweight Knee Thrust|8|0|0
Bodyweight Kneeling Push-Up Row|1|0|0
Bodyweight Kneeling Sissy Squat|8|0|0
Bodyweight Lunge|8|0|0|Lunge – Bodyweight
Bodyweight Mid Row|1|0|0
Bodyweight Military Press|11|4|0|Military Press Bodyweight
Bodyweight Muscle-Up|1|18|0
Bodyweight Overhead Triceps Extension|13|0|0|Overhead Tricep Extension – Bodyweight
Bodyweight Reverse Lunge|8|0|0
Bodyweight Russian Twist|0|0|0
Bodyweight Shallow Lunge|8|0|0|Shallow Lunge – Bodyweight
Bodyweight Skull Crusher|13|4|0
Bodyweight Squat|8|0|0
Bodyweight Squat Hold|8|0|1|Bodyweight Squats Hold
Bodyweight Squat to Stand|8|0|0
Bodyweight Squat with Overhead Raise|8|0|0|Bodyweight Full Squat With Overhead Front Raise
Bodyweight Standing Military Press|11|4|0
Bodyweight Step-Up|8|6|0
Bodyweight Triceps Extension|13|0|0|Bodyweight Tricep Extension
Bodyweight Walking Lunge|8|0|0
BOSU Bird Dog|0|2|0
BOSU Burpee|4|2|0|Burpee – BOSU
BOSU Burpee and Press|4|2|0|Bosu Burpee & Press
BOSU Cable Crunch with Side Bend|0|7|0|Bosu Ball Cable Crunch With Side Bends
BOSU Glute Bridge|8|2|0
BOSU Lateral Hop-over|8|2|0|Lateral Hops (Over the Bosu)
BOSU Mountain Climbers|0|2|0|Mountain Climbers – BOSU
BOSU Plank|0|2|1|Plank - BOSU
BOSU Russian Twist|0|2|0
BOSU Side Lunge|8|2|0
BOSU Side Plank|0|2|1
BOSU Squat|8|2|0|Squat – BOSU
BOSU Squat Jump|8|2|0
BOSU Superman|0|2|0
BOSU Tilt Plank|0|2|1|Bosu Plank (Tilt)
BOSU Toe Tap|8|2|0|Bosu Toe Taps
BOSU Triceps Dip|13|2|0|Bosu Tricep Dips
BOSU V-Sit / V-Up|0|2|0|Bosu V-Sit / V-Ups
Bottom-Up Kettlebell Squat|8|13|0
Bottom-Up Press|11|0|0
Bottoms Up|0|0|0
Bottoms-Up Hang Clean|7|13|0|Bottoms-Up Clean From The Hang Position
Bottoms-Up Kettlebell Press|11|13|0
Bounds|8|0|0
Box Jump|8|6|0
Box Jump Squat|8|6|0|Box Jump Squats
Box Plank|0|6|1
Box Skip|4|6|1
Box Squat|8|4|0
Box Squat with Bands|8|4|0
Box Squat with Chains|8|4|0
Box Step Overs|8|6|0
Box Step-Up|8|6|0
Boxer Shuffle|4|0|1
Boxer Step|4|0|2
Brachialis Foam Roll|12|11|1|Brachialis-SMR
Bradford/Rocky Press|11|4|0|Bradford/Rocky Presses
Brazilian Crunch|0|0|0|Brazillian Crunches
Breaststroke Swim|4|0|2
Bridge with Alternating Leg Raise|0|0|0
Bridge with Cross-Body Mountain Climber|0|0|0|Bridge - Mountain Climber (Cross Body)
Broad Jump|8|0|0
Broomstick Pass-Throughs|12|0|1
Bulgarian Split Squat|8|6|0
Bulgarian Split Squat Bodyweight Left|8|0|0
Bulgarian Split Squat Bodyweight Right|8|0|0
Burpee|4|0|0
Burpee Box Jump|4|6|0
Burpee Double Squat|8|0|0
Burpee over Bag|4|0|0
Burpee over Parallette|4|8|0
Burpee Slam|4|0|0
Butt Kick|4|0|1|Butt Kicks
Butt-Ups|0|0|0
Butterfly|5|15|0
Butterfly Pec Deck|5|15|0
Butterfly Stretch|12|0|1
Butterfly Swim|4|0|2
Cable 30° Shrug|1|7|0|Cable 30 Degree Shrug
Cable Bar Curl|2|7|0
Cable Bar Face Pull|11|7|0
Cable Bar Pushdown|13|7|0
Cable Bench Chest Fly|5|7|0
Cable Bench Press|5|7|0
Cable Bench Straight-Leg Kickback|8|7|0
Cable Chest Press|5|7|0
Cable Chop|0|7|0
Cable Crossover|5|7|0
Cable Crunch|0|7|0
Cable Curl|2|7|0
Cable Deadlift|8|7|0|Cable Deadlifts
Cable External Rotation|11|7|0
Cable External Shoulder Rotation|11|7|0|External Shoulder Rotation – Cable
Cable Front Raise|11|7|0
Cable Glute Kickback|8|7|0
Cable Hip Adduction|8|7|0
Cable Horizontal Wood Chop|0|7|0|Horizontal Wood Chop – Cable
Cable Incline Bench Press|5|7|0
Cable Incline Pushdown|13|7|0
Cable Incline Triceps Extension|13|7|0
Cable Internal Rotation|11|7|0
Cable Internal Shoulder Rotation|11|7|0|Internal Shoulder Rotation – Cable
Cable Iron Cross|0|7|0
Cable Judo Flip|0|7|0
Cable Kickback|8|7|0
Cable Lat Pulldown to Reverse-Grip|1|7|0|Cable Lat Pulldown with Twist to Reverse Grip
Cable Lateral Raise|11|7|0
Cable Low Chest Fly|5|7|0|Low Chest Fly – Cable
Cable Lying Triceps Extension|13|7|0
Cable Overhead Press|11|7|0
Cable Overhead Triceps Extension|13|7|0
Cable Overhead Triceps Press|13|7|0|Cable Overhead Tricep Press
Cable Pallof Press|0|7|0
Cable Pec Fly|5|7|0
Cable Preacher Curl|2|7|0
Cable Rear Delt Fly|11|7|0
Cable Rear Delt Row|11|7|0|Rear Delt Row – Cable
Cable Reverse Crunch|0|7|0
Cable Rope Curl|2|7|0|Cable Curl – Rope
Cable Rope Hammer Curl|2|7|0|Cable Hammer Curls - Rope Attachment
Cable Rope Kneeling Face Pull|11|7|0
Cable Rope Overhead Triceps Extension|13|7|0|Cable Rope Overhead Tricep Extension
Cable Rope Pullover|1|7|0
Cable Rope Rear Delt Row|11|7|0|Cable Rope Rear-Delt Rows
Cable Rope Triceps Extension|13|7|0|Tricep Rope Extension On Crossover Machine
Cable Rope Upright Row|11|7|0
Cable Russian Twist|0|7|0|Cable Russian Twists
Cable Shrug|1|7|0
Cable Side Bend|0|7|0
Cable Single-Arm Neutral-Grip Row|1|7|0
Cable Single-Arm Rear Delt Row|11|7|0
Cable Single-Arm Triceps Extension|13|7|0|Cable One Arm Tricep Extension
Cable Single-Arm Underhand-Grip Row|1|7|0
Cable Stiff-Leg Deadlift|8|7|0
Cable Straight-Bar Overhead Triceps Extension|13|14|0|Cable Overhead Straight Bar Extensions
Cable Supinating Row|1|7|0
Cable Triceps Kickback|13|7|0|Cable Tricep Kickback
Cable Twist|0|7|0|Twist – Cable
Cable Upright Downward Internal Rotation|11|7|0|Upright Downward Internal Rotation – Cable
Cable Upright Row|11|7|0
Cable Upright Upward External Rotation|11|7|0|Upright Upward External Rotation – Cable
Cable V-Bar Pushdown|13|7|0|Machine Cable V Bar Push Downs
Cable Wood Chop|0|7|0|Cable Woodchopper
Cable Wrist Curl|6|7|0
Cable Y-Raise|11|7|0
Calf Foam Roll|12|11|1|Calves Foam Roll|Calves-SMR
Calf Jump|3|0|0|Calf Jumps
Calf Machine Shrug|3|15|0|Calf-Machine Shoulder Shrug
Calf Press|3|15|0
Calf Press Machine|3|15|0
Calf Pumps|3|0|0
Calf Raise|3|0|0|Calf Raises
Calf Raise Clap|3|0|0
Calf Raise on a Dumbbell|3|9|0
Calf Stretch Elbows Against Wall|12|0|1
Captain's Chair Knee Raise|0|15|0
Car Deadlift|8|4|0
Car Drivers|7|0|0
Cardio Step Out Jacks|4|0|0
Carioca|4|0|2|Carioca (Kruispas)|Carioca / Crossover
Carioca Quick Step|4|0|2
Cat Stretch|12|0|1
Cat-Camel|12|0|1
Catch and Overhead Throw|7|16|0
Centipede|0|0|0
Chain Handle Extension|13|0|0
Chain Press|5|0|0
Chain Press (Dumbbell Style)|5|9|0
Chair Leg Extended Stretch|12|6|1
Chair Lower Back Stretch|12|6|1
Chair Squat|8|6|0
Chair Step-Up|8|6|0|Chair Step Ups
Chair Triceps Dip|13|6|0|Chair Triceps Dips
Chair Upper Body Stretch|12|6|1
Chest and Front Shoulder Stretch|12|0|1|Chest And Front Of Shoulder Stretch
Chest Dip|13|8|0
Chest Lift with Rotation|0|0|0
Chest Pull Back|5|0|0
Chest Push with Run Release|4|16|2
Chest Stretch on Post|12|0|1
Chest Stretch on Stability Ball|12|23|1
Chest Supported Cable Rear Delt Fly|11|7|0
Chest Tap Push-Up|5|0|0
Chest to Deck Push-Up|5|0|0|Chest To Deck Push Ups
Chest-Focused Dip|13|8|0|Dips - Chest Version
Chest-Supported Dumbbell Rear Delt Row|1|9|0
Chest-Supported Dumbbell Row|1|9|0
Chest-Supported Seated Single-Arm High Cable Row|1|7|0|Single-Arm High Cable Row, Seated on a Bench (chest-supported)
Chest-Supported T-Bar Row|1|14|0
Chin to Chest Stretch|12|0|1
Chin-Up|1|18|0
Circle Drill|4|0|0
Circus Bell|10|9|0
Circus Dumbbell Clean and Press|7|9|0|Circus Bell (Circus Dumbbell Clean & Press)
Clamshells|8|0|0
Clap Push-Up|5|0|0
Claps|5|0|0
Clean|7|4|0
Clean and Jerk|7|4|0
Clean and Press|7|4|0
Clean Deadlift|8|4|0
Clean from Blocks|7|4|0
Clean Pull|7|4|0
Clean Shrug|7|4|0
Climb Hand Switch|10|0|0
Clinch Knees|4|0|1
Clock Push-Up|5|0|0
Close- and Wide-Grip Push-Up|5|0|0|Pushups (Close and Wide Hand Positions)
Close-Grip Barbell Bench Press|13|4|0
Close-Grip Barbell Curl|2|4|0
Close-Grip Bench Press|13|4|0
Close-Grip Dumbbell Press|13|9|0
Close-Grip EZ-Bar Curl|2|10|0
Close-Grip EZ-Bar Curl with Band|2|10|0
Close-Grip EZ-Bar Press|13|10|0
Close-Grip Front Lat Pulldown|1|15|0
Close-Grip Incline Push-Up|5|6|0|Incline Push-Up Close-Grip
Close-Grip Lat Pulldown|1|15|0
Close-Grip Push-Up|13|0|0
Close-Grip Seated Row|1|15|0
Close-Grip Triceps Push-Up|13|0|0|Push-Ups - Close Triceps Position
Cluster|10|0|0
Cobra Stretch|12|0|1
Cocoons|0|0|0
Combo: Jab-Cross-Low Kick|4|0|1
Commando Pull-Up|1|18|0
Commando Push-Up|5|0|0|Commando Push Ups
Conan's Wheel|7|24|0
Concentration Curl|2|9|0
Controlled Forearm Pronation and Supination|6|9|0
Conventional Deadlift|8|4|0|Deadlift (Conventional)
Copenhagen Plank|0|6|1
Copenhagen Plank with Leg Lift|0|6|0
Core Figure 8|4|0|2|Figure Eights (Core)
Cossack Squat|8|0|0
Crab Walk|7|0|1
Crisp Low-Impact A-Skips|4|0|1
Criss Cross / Crossover|4|0|2
Cross-Body Cable Triceps Extension|13|7|0|Cross-Body Cable Tricep Extension
Cross-Body Crunch|0|0|0
Cross-Body Hammer Curl|2|9|0
Cross-Body Shoulder Stretch|12|0|1
Cross-Country Ski Double Poling|4|0|2
Crossover Reverse Lunge|8|0|0
Crucifix|11|9|0
Crucifix (Isometric Lateral Hold)|11|0|1
Crunch|0|0|0
Crunch (Arms Straight)|0|0|0
Crunch (Legs on Stability Ball)|0|23|0|Crunch - Legs On Exercise Ball
Cuban Press|11|0|0
Curtsy Lunge|8|0|0
Curtsy Squat|8|0|0
Curved Treadmill Sprint|4|15|1
Cycling|4|0|2|Bicycling
Cycling Cooldown|4|0|2
Cycling Heavy Grind (60 RPM)|4|0|2|Heavy Grind (60 RPM)
Cycling High Cadence (100–110 RPM)|4|0|2|High Cadence Spin (100-110 RPM)
Cycling Intervals|4|0|2
Cycling Sprint|4|0|1
Cycling Warmup|4|0|2
De Hover|10|0|0
Dead Ball Chest Pass (Wall/Floor)|5|16|0
Dead Ball Clean|7|16|0
Dead Ball Floor Press|5|16|0
Dead Ball Glute Bridge|8|16|0
Dead Ball Good Morning|1|16|0
Dead Ball Jump Slam|7|16|0|Dead Ball Jump Slams
Dead Ball Pick-Up and Throwdown|7|16|0|Dead Ball Pick Up Throw Downs
Dead Ball Push Press|11|16|0
Dead Ball Russian Twist|0|16|0
Dead Ball Shoulder Throw|7|16|0|Dead Ball Shoulder Throws
Dead Ball Sit-Up|0|16|0|Dead Ball Sit Ups
Dead Ball Slam|7|16|0|Dead Ball Slams
Dead Ball Squat|8|16|0|Dead Ball Squats
Dead Ball Step-Up|8|16|0
Dead Ball Thruster|7|16|0
Dead Ball Walking Lunge|8|16|0|Dead Ball Walking Lunges
Dead Bug|0|0|0
Dead Bug (Weighted)|0|9|0
Dead Hang|6|18|1
Dead Hang Stretch|12|0|1
Deadlift|8|4|0
Deadlift with Bands|8|4|0
Deadlift with Chains|8|4|0
Deadlift – Trap Bar High Handles|8|26|0
Deadlift – Trap Bar Low Handles|8|26|0
Deck Squat|8|0|0
Decline Barbell Bench Press|5|4|0
Decline Bench Press|5|4|0
Decline Close-Grip Press to Skull Crusher|13|4|0|Decline Close-Grip Bench To Skull Crusher
Decline Crunch|0|6|0
Decline Dumbbell Bench Press|5|9|0
Decline Dumbbell Fly|5|9|0|Decline Dumbbell Flyes
Decline Dumbbell Triceps Extension|13|9|0
Decline EZ-Bar Triceps Extension|13|10|0
Decline Machine Chest Press|5|15|0
Decline Mountain Climbers|0|0|0
Decline Oblique Crunch|0|0|0
Decline Push-Up|5|6|0
Decline Push-Up Depth Jump|5|0|0
Decline Reverse Crunch|0|0|0
Decline Sit-Up|0|6|0
Deep Push-Up|5|0|0
Deficit Deadlift|8|4|0
Deficit Dumbbell Romanian Deadlift|8|9|0
Deficit Push-Up|5|0|0
Deficit Single-Leg Kettlebell Romanian Deadlift|8|13|0|Single-Leg Kettlebell Romanian Deadlift (Deficit)
Depth Jump Leap|8|0|0
Devil Press|7|9|0
Diamond Push-Up|13|0|0
Diamond Sit-Up|0|0|0|Diamond Sit Ups
Dip|13|8|0|Dips
Dip Machine|13|15|0
Dip – Bar|13|8|0
Dip-Bar Knee Raise|0|8|0
Dips Between Chairs|13|6|0
Donkey Calf Raise|3|6|0|Donkey Calf Raises
Donkey Kick|8|0|0|Donkey Kicks
Doorway Row|1|0|0
Doorway Stretch|12|0|1
Double Jump Squat|8|0|0
Double Kettlebell Alternating Hang Clean|7|13|0
Double Kettlebell Alternating Z Press|11|13|0|Alternating Z Press – Double Kettlebell
Double Kettlebell Clean and Press|7|13|0|Kettlebell Clean & Press (Double)
Double Kettlebell Floor Press|5|13|0
Double Kettlebell Front Squat|8|13|0|Front Squats With Two Kettlebells
Double Kettlebell Jerk|7|13|0
Double Kettlebell Push Press|11|13|0
Double Kettlebell Snatch|7|13|0
Double Kettlebell Swing and High Pull|7|13|0|Swing and High Pull – Double Kettlebell
Double Kettlebell Windmill|7|13|0
Double Leg Butt Kick|4|0|1
Double Side Swing|7|0|0
Double Time|4|0|2
Double Unders|4|12|1
Downward Dog|12|0|1
Downward Facing Balance|8|23|1
Drag Curl|2|4|0
Dragon Flag|0|6|0
Dragon Flag (bench-anchored)|0|6|0
Dragonfly|0|0|0
Drop Push (Plyo Push-Up Drop)|5|0|0
Duck Walk|8|0|1
Dumbbell Ab Crunch|0|9|0
Dumbbell Alternating Arnold Press|11|9|0|Alternating Arnold Press – Dumbbell
Dumbbell Alternating Forward Lunge|8|9|0
Dumbbell Alternating Tall Kneeling Arnold Press|11|9|0|Alternating Tall Kneeling Arnold Press – Hand Weights
Dumbbell Back Extension|1|9|0
Dumbbell Bench Press|5|9|0
Dumbbell Bench Squat|8|9|0|Dumbbell Squat To A Bench
Dumbbell Bent-Over Row|1|9|0
Dumbbell Biceps Curl|2|9|0|Dumbbell Bicep Curl
Dumbbell Biceps Curl (21s)|2|9|0|Dumbbell Half Biceps Curl For 21S
Dumbbell Bulgarian Box Split Squat|8|9|0
Dumbbell Bulgarian Split Squat|8|9|0
Dumbbell Calf Raise|3|9|0
Dumbbell Chest Fly|5|9|0
Dumbbell Chest Press|5|9|0
Dumbbell Clean|7|9|0
Dumbbell Clean-Grip Kneel-to-Stand|7|9|0|Dumbbell Kneeling Hold To Stand Clean Grip
Dumbbell Close-Grip Incline Bench Press|5|9|0|Close-Grip Incline Bench Press – Dumbbell
Dumbbell Close-Grip Push-Up|13|9|0|Close-Grip Push-Up off a Dumbbell
Dumbbell Concentration Curl|2|9|0
Dumbbell Cossack Squat|8|9|0
Dumbbell Cross-Body Hammer Curl|2|9|0
Dumbbell Cross-Body Romanian Deadlift|8|9|0
Dumbbell Crush Grip Curl|2|9|0|Crush Grip Curl – Dumbbell
Dumbbell Cuban Press|11|9|0
Dumbbell Curl Press Extend|7|9|0
Dumbbell Curl to Shoulder Press|7|9|0|Dumbbell Bicep Curl To Shoulder Press
Dumbbell Deadlift|8|9|0|DB Deadlift
Dumbbell Decline Crunch (Behind Head)|0|9|0
Dumbbell Decline Skull Crusher|13|9|0
Dumbbell Decline Triceps Pull-over Extension|13|9|0
Dumbbell Elbow Side Plank|0|9|1
Dumbbell Farmer Carry|6|9|1
Dumbbell Feet Elevated Glute Bridge|8|9|0
Dumbbell Feet-Elevated Hip Thrust|8|9|0
Dumbbell Figure Four Heels Elevated Hip Thrust|8|9|0
Dumbbell Floor Press|5|9|0
Dumbbell Forearm Twist|6|9|0|Forearm Twist – Dumbbell
Dumbbell Front Rack Carry|7|9|1
Dumbbell Front Rack Knee over Toe Split Squat|8|9|0|Front Rack Knee Over Toe Split Squat – Dumbbell
Dumbbell Front Raise|11|9|0|Front Dumbbell Raise
Dumbbell Front Squat|8|9|0
Dumbbell Front-Foot-Elevated Split Squat|8|9|0|One-Leg Front Foot Elevated Split Squat – Dumbbell
Dumbbell Goblet Alternating Curtsy Lunge|8|9|0
Dumbbell Goblet Bulgarian Split Squat|8|9|0
Dumbbell Goblet Forward Lunge|8|9|0
Dumbbell Goblet Reverse Lunge|8|9|0
Dumbbell Goblet Split Squat|8|9|0
Dumbbell Goblet Squat|8|9|0
Dumbbell Goblet Squat (2s Hold)|8|9|1|Dumbbell Goblet 2 Sec Hold Squat
Dumbbell Good Morning|1|9|0
Dumbbell Half-Kneeling Military Press|11|9|0
Dumbbell Halo|7|9|0
Dumbbell Hammer Curl|2|9|0
Dumbbell Hand Side Plank|0|9|1
Dumbbell Hang Power Clean|7|9|0
Dumbbell High Curl|2|9|0
Dumbbell High Pull|1|9|0
Dumbbell Hip Thrust|8|9|0
Dumbbell Horizontal External Shoulder Rotation|11|9|0|Horizontal External Shoulder Rotation – Dumbbell
Dumbbell Horizontal Internal Shoulder Rotation|11|9|0|Horizontal Internal Shoulder Rotation – Dumbbell
Dumbbell Incline Bench Press|5|9|0
Dumbbell Incline Breeding|5|9|0
Dumbbell Incline Hammer Curl|2|9|0
Dumbbell Incline Hex Press|5|9|0|Incline Hex Press – Dumbbell
Dumbbell Incline Row|1|9|0
Dumbbell Incline Shoulder Raise|11|9|0
Dumbbell Incline Triceps Extension|13|9|0
Dumbbell Incline Twisted Fly|0|9|0
Dumbbell Jefferson Curl|1|9|0|Dumbbell Spinal Jefferson Curl
Dumbbell Kickback|13|9|0
Dumbbell Kneeling Arnold Press|11|9|0
Dumbbell Lateral Lunge|8|9|0
Dumbbell Lateral Raise|11|9|0
Dumbbell Leg Curl|8|9|0
Dumbbell Leg Extension|8|9|0
Dumbbell Lu Raise|11|9|0|Lu Raise – Dumbbell
Dumbbell Lunge|8|9|0
Dumbbell Lunge Pulse|8|9|0
Dumbbell Lying External Shoulder Rotation|11|9|0|Lying External Shoulder Rotation – Dumbbell
Dumbbell Lying Internal Shoulder Rotation|11|9|0|Lying Internal Shoulder Rotation – Dumbbell
Dumbbell Lying Pronation|6|9|0
Dumbbell Lying Rear Lateral Raise|11|9|0
Dumbbell Lying Single-Arm Rear Lateral Raise|11|9|0|Dumbbell Lying One-Arm Rear Lateral Raise
Dumbbell Lying Supination|6|9|0
Dumbbell Offset Squat|8|9|0
Dumbbell Overhead Sit-Up|0|9|0
Dumbbell Overhead Squat|8|9|0
Dumbbell Plank Pull-Through|0|9|0
Dumbbell Preacher Curl|2|9|0
Dumbbell Press Squat|7|9|0
Dumbbell Prone Incline Curl|2|9|0
Dumbbell Prone Incline Front Raise|11|9|0|Prone Incline Front Raise – Dumbbell
Dumbbell Pullover|1|9|0
Dumbbell Push Press|11|9|0
Dumbbell Raise|11|9|0
Dumbbell Rear Delt Fly|11|9|0
Dumbbell Rear Delt Row|11|9|0|Rear Delt Row – Dumbbell
Dumbbell Renegade Row|1|9|0
Dumbbell Reverse Lunge|8|9|0
Dumbbell Reverse Wrist Curl|6|9|0
Dumbbell Romanian Deadlift|8|9|0
Dumbbell Row|1|9|0
Dumbbell Russian Twist|0|9|0
Dumbbell Scaption|11|9|0
Dumbbell Seated Box Jump|8|9|0
Dumbbell Seated Incline Front Raise|11|9|0|Seated Incline Front Raise – Dumbbell
Dumbbell Shoulder Press|11|9|0
Dumbbell Shrug|1|9|0
Dumbbell Side Bend|0|9|0
Dumbbell Side Plank|0|9|1
Dumbbell Simultaneous Biceps Curl|2|9|0
Dumbbell Single-Arm Bulgarian Split Squat|8|9|0|Single-Arm Bulgarian Split Squat – Dumbbell
Dumbbell Single-Arm Front Rack Walking Lunge|8|9|0|Single-Arm Front Rack Walking Lunge – Dumbbell
Dumbbell Single-Leg Calf Raise|3|9|0
Dumbbell Single-Leg Hip Thrust|8|9|0
Dumbbell Sit-Up|0|9|0
Dumbbell Skull Crusher|13|9|0
Dumbbell Split Squat|8|9|0
Dumbbell Squat|8|9|0|DB Squats
Dumbbell Squeeze Press|5|9|0
Dumbbell Stability Ball Pullover|1|9|0|Stability Ball Pullover – Dumbbell
Dumbbell Standing External Shoulder Rotation|11|9|0|Standing External Shoulder Rotation – Dumbbell
Dumbbell Step-Up|8|9|0
Dumbbell Step-Up (High)|8|9|0
Dumbbell Step-Up (Low)|8|9|0
Dumbbell Straight-Leg Russian Twist|0|9|0
Dumbbell Suitcase Carry|6|9|1
Dumbbell Sumo Squat|8|9|0
Dumbbell Superman|0|9|0
Dumbbell Swing|7|9|0
Dumbbell Tate Press|13|9|0
Dumbbell Thruster|7|9|0
Dumbbell Thumbs-Up Lateral Raise|11|9|0|Thumbs-Up Lateral Raise – Dumbbell
Dumbbell Tibialis Raise|3|9|0
Dumbbell Triceps Kickback|13|9|0|Tricep Dumbbell Kickback
Dumbbell Turkish Get-Up|7|9|0|Turkish Get-Up (Dumbbell)
Dumbbell Upright Row|11|9|0
Dumbbell W Press|11|9|0
Dumbbell Walking Lunge|8|9|0|Dumbbell Walking Lunges
Dumbbell Windmill|7|9|0
Dumbbell Wrist Curl|6|9|0
Dumbbell Z Press|11|9|0|Z Press – Dumbbell
Dynamic Back Stretch|12|0|1
Dynamic Chest Stretch|12|0|1
Eccentric Calf Lowers|3|0|0
Eccentric Chest Press|5|0|0
Eccentric Heel Drop|3|0|0
Eccentric Leg Extension|8|15|0
Eccentric Nordic (Assisted)|8|0|0
Eccentric Squat|8|0|0
Elbow Circles|12|0|1
Elbow Flexion and Extension ROM|12|0|1|Elbow Flexion / Extension Range of Motion
Elbow Plank|0|0|1|Front Plank on Elbows|Plank On Elbows
Elbow Side Plank|0|0|1
Elbow Strikes|4|0|1
Elbow to Knee|0|0|0
Elbow to Knee Crunch|0|0|0
Elbows Back|12|0|1
Elevated Back Lunge|8|4|0
Elevated Cable Row|1|7|0|Elevated Cable Rows
Elevated Glute Bridge|8|6|0
Elevated Pike Push-Up|11|0|0
Elevated Pistol Squat|8|0|0
Elliptical (Normal Speed)|4|15|2|Gym Elliptical Machine Normal Speed
Endurance Steady State|4|0|2
Explosive Push-Up|5|0|0|Explosive Push Ups
Extended Range Single-Arm Kettlebell Floor Press|5|13|0|Extended Range One-Arm Kettlebell Floor Press
External Rotation|11|0|0
EZ-Bar Curl|2|10|0
EZ-Bar Preacher Curl|2|10|0
EZ-Bar Reverse Preacher Curl|2|10|0
EZ-Bar Skull Crusher|13|10|0
EZ-Bar Upright Row|11|10|0
Face Pull|11|7|0
Fan Bike|4|15|2
Farmer Carry|6|9|1|Farmer's Walk
Fast Skipping|4|0|1
Fast Walking|4|0|2|Walking Fast
Fat Bar Deadlift|8|4|0|Deadlift – Fat Bar
Feet Elevated Inverted Row|1|18|0
Feet-Elevated Ring Bulgarian Row|1|25|0|Feet-Elevated Bulgarian Row – Ring
Figure 8|4|0|2
Figure 8 Squat|8|0|0|Figure 8 Squats
Figure-Four Stretch|12|0|1
Finger Curl|6|4|0|Finger Curls
Fireman's Carry|7|24|1
Flat Bench Cable Fly|5|7|0|Flat Bench Cable Flyes
Flat Bench Leg Pull-in|0|6|0
Flat Bench Lying Leg Raise|0|6|0
Flat Dumbbell Chest Press|5|9|0|Dumbbell Chest Press Flat
Flexed-Arm Hang|6|18|1|Flexed-Arm Hang (chin above the bar)
Flexor Incline Dumbbell Curl|2|9|0|Flexor Incline Dumbbell Curls
Floor Back Extension|1|0|0
Floor Crunch|0|0|0|Crunch Floor
Floor Glute-Ham Raise|8|0|0
Floor L-Sit|0|0|1
Floor Press|5|4|0
Floor Press with Chains|5|4|0
Floor Push-Up Plus|5|0|0|Push-Up Plus on the Floor: Repetitions
Flutter Kick|0|0|0
Foot Foam Roll|12|11|1|Foot Foam Roll / SMR|Foot-SMR
Foot-Assisted Pull-Up|1|18|0
Forearm Plank Knee to Elbow|0|0|0
Forward Cone Hop|4|0|0|Front Cone Hops (Hurdle Hops)
Forward Drag with Press|7|0|1
Forward Lunge|8|0|0
Frankenstein Squat|8|4|0
Freehand Jump Squat|8|0|0
Freestyle Blitz (All-Out)|4|0|0
Freestyle Swim|4|0|2|Swimming, Freestyle
Frog Hop|8|0|0|Frog Hops
Frog Jump|8|0|0|Frog Jumps
Frog Pump|8|0|0
Frog Rock-Backs|12|0|1
Frog Sit-Up|0|0|0|Frog Sit-Ups
Front Box Jump|8|6|0
Front Leg Raise|0|0|0|Front Leg Raises
Front Lever Raise|1|18|0
Front Plate Raise|11|17|0
Front Rack Carry|7|0|1
Front Rack Position|12|4|1|Front Rack Position (bar in front of the shoulders)
Front Raise|11|4|0
Front Raise and Pullover|11|9|0
Front Squat|8|4|0
Front Squat (Clean Grip)|7|4|0
Front-Foot-Elevated Split Squat|8|9|0
Front-to-Back Leg Swing|8|0|0|Leg Swings (Front-to-Back)
Front/Back Isometric Neck Hold|9|0|1|Isometric Neck Exercise - Front And Back
Full Planche Push-Up|5|0|0
Full-ROM Lat Pulldown|1|15|0|Full Range-Of-Motion Lat Pulldown
GHD Glute-Ham Raise|8|15|0|Glute Ham Raise (GHD)
Gironda Sternum Chins|1|0|0
Glute Bridge|8|0|0|Butt Lift (Bridge)
Glute Bridge March|8|0|0
Glute Kickback|8|0|0
Glute-Ham Raise|8|15|0
Goblet Squat|8|9|0
Goblet Squat Prying Hold|8|9|1
Good Morning|1|4|0
Good Morning off Pins|1|4|0
Gorilla Chin/Crunch|0|0|0
Gorilla Row|1|9|0
Grappling Hip Toss|8|0|0|Hip Toss (Grappler Throw)
Gripper|6|0|0
Groin and Back Stretch|12|0|1
Groiners|12|0|1
Ground and Pound (Mount)|4|0|0|Ground & Pound (Mount)
Hack Squat|8|15|0
Hack Squat Machine Good Morning|1|15|0
Half Air Squat|8|0|0
Half Burpees|4|0|0
Half Lotus|12|0|1
Half-Kneeling High Chop|0|0|0
Half-Kneeling Hip Flexor Rock|12|0|1
Half-Kneeling Lift|7|0|0
Half-Kneeling Single-Arm High Cable Row|1|7|0|Single Arm Half Kneeling High Row – Cable
Half-Kneeling Single-Arm Press|11|0|0|Half Kneeling 1 Arm Press
Half-Kneeling Single-Arm Row|1|0|0|Half Kneeling 1 Arm Row
Hammer Curl|2|9|0
Hammer Strength High Row|1|15|0
Hammer Strength Iso-Lateral Bench Press|5|15|0|Iso-Lateral Bench Press (Hammer Strength)
Hammer Strength Iso-Lateral Row|1|15|0
Hamstring Curl|8|0|0
Hamstring Foam Roll|12|11|1|Hamstring-SMR
Hamstring Stretch|12|0|1
Hamstring Stretch with Band|12|3|1
Hamstring Walkout|7|0|0
Hand Plank|0|0|1
Hand-Release Push-Up|5|0|0
Hand-to-Hand Kettlebell Swing|7|13|0
Hand-to-Hand Swing|7|13|0
Handlebar Push-Up|5|0|0|Handlebar Push-ups
Hands-Clasped Shoulder Extension|11|0|0|Shoulder Extension, Hands Clasped Behind the Back
Handstand Hold|11|0|1
Handstand Push-Up|11|0|0
Hang Clean|7|4|0
Hang Clean - Below the Knees|7|4|0
Hang Power Clean|7|4|0
Hang Power Clean and Jerk|7|4|0
Hang Power Snatch|7|4|0
Hang Snatch|7|4|0
Hang Snatch - Below Knees|7|4|0
Hanging Bar Good Morning|1|4|0
Hanging Bicycle Crunch|0|18|0|Hanging Bicycle Crunches
Hanging Knee Raise|0|18|0
Hanging Leg Raise|0|18|0
Hanging Oblique Crunch|0|18|0|Hanging Oblique Crunches
Hanging Oblique Side Crunch|0|18|0
Hanging Pike|0|18|0
Hanging Side-to-Side Knee Drive|0|18|0
Hanging Straight-Leg Raise|0|18|0
Hanging Windshield Wipers|0|18|0
Head-Supported Dumbbell Rear Delt Raise|11|9|0|Bent Over Dumbbell Rear Delt Raise With Head On Bench
Headstand|11|0|1
Heaving Snatch Balance|7|4|0
Heavy Bag Thrust|8|0|0
Heel and Toe Walk|3|0|1|Heel and Toe Walks
Heel Digs|3|0|0
Heel Taps|0|0|0
Heel Touches|0|0|0
Heel-Elevated Dumbbell Front Squat|8|9|0
High Cable Curl|2|7|0|High Cable Curls
High Knees|4|0|1
High Knees (1-in)|4|0|0
High-Knees Running|4|0|1
High-to-Low Band Chest Fly|5|3|0|Chest Fly High To Low Resistance Band
High-to-Low Cable Fly|5|7|0|Cable Fly High To Low
High-to-Low Cable Wood Chop|0|7|0|High to Low Wood Chop – Cable
Hiking|4|0|2
Hill Climb Repeats|4|0|2
Hill Sprints|4|0|1
Hindu Push-Up|5|0|0
Hindu Squat|8|0|0
Hip Abduction|8|15|0
Hip Adduction|8|15|0
Hip Circles|12|0|1
Hip Circles (prone)|12|0|1
Hip Hinge Drill|8|0|0
Hip Hinge Speed Romanian Deadlift|8|9|0
Hip Thrust|8|6|0
Hip Thrust Machine|8|15|0
Hip Twist|0|0|0
Hollow Body Hold|0|0|1
Hollow Body Rock|0|0|0
Hop Scotch|4|0|0
Horizontal Cable Twist|0|7|0
Horizontal Calf Extension Machine|3|15|0
Hourglass Drill|4|0|0
Hug a Ball|5|23|0
Hug Knees to Chest|12|0|1
Hurdle Hop|8|0|0|Hurdle Hops
Hyperextension Bench Sit-Up|0|6|0
Icky Shuffle Backward|4|0|1
In and Out Wave|4|5|1|In & Out Waves
In and Outs|0|0|0
In-Out Rope Wave|4|5|1
Inchworm|7|0|0
Incline Alternating Dumbbell Hammer Curl|2|9|0|Dumbbell Incline Alternate Hammer Curl
Incline Barbell Triceps Extension|13|4|0
Incline Bench Press|5|4|0
Incline Bench Pull|1|9|0
Incline Bench Pull (Seal Row Variation)|1|4|0
Incline Bench Single-Arm Dumbbell Preacher Curl|2|9|0|Single-Arm Dumbbell Preacher Curl on an Incline Bench Backrest
Incline Cable Chest Press|5|7|0
Incline Cable Fly|5|7|0|Incline Cable Flye
Incline Dumbbell Chest Press|5|9|0|Dumbbell Chest Press Incline Bench
Incline Dumbbell Curl|2|9|0
Incline Dumbbell Fly|5|9|0
Incline Dumbbell Front Raise|11|9|0|Front Incline Dumbbell Raise
Incline Hammer Curl|2|9|0|Incline Hammer Curls
Incline Inner Biceps Curl|2|9|0
Incline Mountain Climbers|0|0|0
Incline Push-Up|5|6|0
Incline Push-Up Depth Jump|5|0|0
Incline Straight-Arm Cable Pushdown|13|7|0|Cable Incline Pushdown (Straight-Arm)
Inside Circles|12|0|1
Intermediate Groin Stretch|12|0|1
Intermediate Hip Flexor and Quad Stretch|12|0|1
Inverted Row|1|18|0
Inverted Row with Straps|1|0|0
Inverted Rows on Smith Machine|1|22|0
Iron Cross|0|9|0
Iron Crosses (stretch)|12|0|1
Isometric Chest Squeezes|5|0|1
Isometric Pull-Up Hold|1|18|1
Isometric Wipers|5|0|0
IT Band and Glute Stretch|12|0|1
IT Band Foam Roll|12|11|1|Iliotibial Tract-SMR
Jab - Cross - Hook|4|0|1
Jab-Cross (1–2)|4|0|0|Jab - Cross (1-2 Combo)
Jackknife Sit-Up|0|0|0
Janda Sit-Up|0|0|0
Jefferson Squat|8|4|0|Jefferson Squats
Jerk Balance|7|4|0
Jerk Dip Squat|7|4|0
JM Press|13|4|0
Jogging|4|0|2
Jump Lunge|8|0|0
Jump Rope|4|12|1
Jump Rope Alternating Foot|4|12|1
Jump Rope Basic Jump|4|12|1
Jump Rope Double Bounce|4|12|1
Jump Rope Face Pull|4|7|1
Jump Rope Row|1|12|0
Jump Squat|8|0|0
Jumping Jack|4|0|0
Jumping Pistol Squat|8|0|0
Jumps (4 Counts)|4|0|0|Jumps (4 Tellen)
Jumps (8 Counts)|4|0|0|Jumps (8 Tellen)
Keg Load|7|24|0
Kettlebell Alternating Curtsy Lunge|8|13|0
Kettlebell Alternating Renegade Row|1|13|0
Kettlebell Alternating Single-Arm Dead Clean to Push Press|7|13|0|Alternating Single-Arm Dead Clean to Push Press – Kettlebell
Kettlebell Arnold Press|11|13|0
Kettlebell Around the World|7|13|0|Around the World – Kettlebell
Kettlebell Assisted Bulgarian Split Squat|8|13|0
Kettlebell Bench Press|5|13|0
Kettlebell Bent Press|11|13|0
Kettlebell Biceps Curl|2|13|0|Kettlebell Bicep Curl
Kettlebell Bottoms Up Seesaw Overhead Press|11|13|0|Bottoms Up Seesaw Overhead Press – Kettlebell
Kettlebell Bulgarian Split Squat Right|8|13|0
Kettlebell Calf Raise|3|13|0
Kettlebell Clean|7|13|0
Kettlebell Concentration Curl|2|13|0
Kettlebell Cossack Squat|8|13|0
Kettlebell Dead Clean|7|13|0
Kettlebell Deadlift|8|13|0
Kettlebell Farmer Carry|6|13|1|Kettlebell Farmers Carry
Kettlebell Figure 8|7|13|0
Kettlebell Floor Press|5|13|0
Kettlebell Front Rack Low Switch Cossack Squat|8|13|0|Front Rack Low Switch Cossack Squat – Kettlebell
Kettlebell Front Rack March|10|13|0|Front Rack March – Kettlebell
Kettlebell Front Raise|11|13|0
Kettlebell Front-Rack Squat|8|13|0|Kettlebell Front (Racked) Squat
Kettlebell Glute Bridge|8|13|0
Kettlebell Goblet Curl|2|13|0
Kettlebell Goblet Lunge|8|13|0
Kettlebell Goblet Squat|8|13|0
Kettlebell Gorilla Row|1|13|0
Kettlebell Half-Kneeling Bottoms-Up Hold|11|13|1|One-Leg Kneeling Bottoms-Up Hold – Kettlebell
Kettlebell Halo|7|13|0
Kettlebell Halo with Overhead Extension|7|13|0
Kettlebell Handle Plank|0|13|1|Kettlebell Plank (on handles)
Kettlebell Hang Clean|7|13|0
Kettlebell High Pull|1|13|0
Kettlebell Hip Thrust|8|13|0
Kettlebell Horn Grip Biceps Curl|2|13|0|Horn Grip Bicep Curl – Kettlebell
Kettlebell Incline Bench Press|5|13|0
Kettlebell Jefferson Curl|1|13|0|Kettlebell Spinal Jefferson Curl
Kettlebell Kickstand Squat|8|13|0|Kickstand Squat – Kettlebell
Kettlebell Lunge Pass Through|8|13|0
Kettlebell Overhead Triceps Extension|13|13|0
Kettlebell Pass Between the Legs|8|13|0
Kettlebell Pirate Ships|8|13|0
Kettlebell Pistol Squat|8|13|0
Kettlebell Press|11|13|0
Kettlebell Pullover|1|13|0
Kettlebell Push Press|11|13|0
Kettlebell Racked Carry|7|13|1
Kettlebell Racked Reverse Lunge|8|13|0
Kettlebell Renegade Row|1|13|0|Kettlebell Renegade Rows
Kettlebell Romanian Deadlift|8|13|0
Kettlebell Row|1|13|0
Kettlebell Seated Overhead Press|11|13|0
Kettlebell Seated Press|11|13|0
Kettlebell Seesaw Press|11|13|0
Kettlebell Shrug|1|13|0
Kettlebell Single-Arm Bottoms-Up Overhead Press|11|13|0|Single-Arm Bottoms-Up Overhead Press – Kettlebell
Kettlebell Single-Arm Front Rack Contralateral Walking Lunge|8|13|0|Single-Arm Front Rack Contralateral Walking Lunge – Kettlebell
Kettlebell Single-Leg Deadlift|8|13|0|Kettlebell One-Legged Deadlift
Kettlebell Snatch|7|13|0
Kettlebell Split Squat|8|13|0
Kettlebell Squat|8|13|0|Kettlebell Squats
Kettlebell Suitcase Carry|6|13|1
Kettlebell Sumo Deadlift|8|13|0
Kettlebell Sumo High Pull|1|13|0
Kettlebell Sumo Squat|8|13|0
Kettlebell Swing|7|13|0
Kettlebell Thruster|7|13|0
Kettlebell Turkish Get-Up|7|13|0
Kettlebell Turkish Get-Up (Lunge)|8|13|0|Kettlebell Turkish Get-Up (Lunge style)
Kettlebell Turkish Get-Up (Squat)|7|13|0|Kettlebell Turkish Get-Up (Squat style)
Kettlebell Waiter Carry|7|13|1|Kettlebell Waiter Walk
Kettlebell Walking Lunge|8|13|0|Kettlebell Walking Lunges
Kettlebell Windmill|7|13|0
Kettlebell Z-Press|11|13|0
Kickboard Swimming|4|0|1
Kickstand Dumbbell Romanian Deadlift|8|9|0
Kipping Handstand Push-Up|11|0|0
Kipping Muscle Up|1|18|0
Kipping Pull-Up|1|18|0
Knee Across the Body|12|0|1
Knee Circles|12|0|1
Knee Flexion and Extension ROM|12|0|1|Knee Flexion / Extension Range of Motion
Knee Plank|0|0|1
Knee Push-Up|5|0|0
Knee Side Plank|0|0|1
Knee Tuck|0|6|0|Knee Tucks
Knee Tuck Jump|0|0|0
Kneeling Ab Rollout|0|1|0
Kneeling Ab Wheel Rollout|0|1|0
Kneeling Arm Drill|4|0|0
Kneeling Barbell Rollout|0|4|0|Barbell Ab Rollout - On Knees
Kneeling Cable Crunch|0|7|0
Kneeling Cable Crunch with Alternating Oblique Twist|0|7|0|Kneeling Cable Crunch With Alternating Oblique Twists
Kneeling Cable Triceps Extension|13|7|0
Kneeling Forearm Stretch|12|0|1
Kneeling High Pulley Row|1|7|0
Kneeling Hip Flexor|12|0|1
Kneeling Hip Flexor Stretch|12|0|1
Kneeling Incline Push-Up|5|0|0
Kneeling Jump Squat|8|0|0
Kneeling Pallof Press|0|7|0
Kneeling Side Plank|0|0|1
Kneeling Single-Arm High Pulley Row|1|7|0
Kneeling Squat|8|4|0
Knees-to-Chest Stretch|12|0|1
L Sit Hold|0|0|1
L-Sit|0|8|1
L-Sit Hang|0|18|1
L-Sit Pull-Up|0|18|0
Landmine 180°|0|14|0|Landmine 180's|Landmine 180s (Rainbows)
Landmine Clean and Press|7|14|0|Landmine Clean & Press
Landmine Floor Press|5|14|0
Landmine Goblet Squat|8|14|0|Landmine Squat (Goblet)
Landmine Hack Squat|8|14|0|Hack Squat – Landmine
Landmine Lateral Lunge|8|14|0
Landmine Linear Jammer|11|14|0
Landmine Meadows Row|1|14|0
Landmine Press|11|14|0
Landmine Reverse Lunge|8|14|0
Landmine Romanian Deadlift|8|14|0
Landmine Rotation|0|14|0|Landmine Twist (Rotations)
Landmine Shoulder-to-Shoulder Press|11|14|0
Landmine Single-Arm Row|1|14|0
Landmine Single-Arm Thruster|7|14|0|Single-Arm Thruster – Landmine
Landmine Single-Leg Romanian Deadlift|8|14|0|Landmine Single Leg RDL
Landmine Squat|8|14|0
Landmine Thruster|7|14|0
Lat Foam Roll|12|11|1|Latissimus Dorsi-SMR
Lat Pulldown|1|15|0
Lateral Bound|8|0|0
Lateral Box Jump|8|6|0
Lateral Cone Hop|4|0|0|Lateral Cone Hops
Lateral Cossack Lunge|8|0|0|Lateral Lunge (Cossack)
Lateral High Knees|4|0|1
Lateral in-in-Out-Out|10|0|0
Lateral Jump into Tyre|8|27|0|Tyre Lateral Jumps (Into Tyre)
Lateral Jumps over Bag|8|0|0
Lateral Lunge|8|0|0
Lateral Neck Raise|9|0|0
Lateral Plank Walk|0|0|1
Lateral Raise|11|0|0
Lateral Shuffle|4|0|1
Lateral Slam|7|0|0
Lateral Step-Up|8|6|0
Leaning Cable Lateral Raise|11|7|0
Leaning Single-Arm Dumbbell Lateral Raise|11|9|0|One-Handed Leaning Lateral Raise – Dumbbell
Leaning Single-Arm Lateral Raise|11|9|0
Leap Frog|8|0|0
Leg Curl Machine Hip Thrust|8|15|0
Leg Lift|0|0|0
Leg Press Calf Raise|3|15|0|Calf Press On Leg Press Machine
Leg Pull-in|0|0|0
Leg Raise|0|0|0
Leg Swing|8|0|0|Leg Swings
Leg Throw|7|0|0|Leg Throws
Leg-over Floor Press|5|13|0
Leg-Up Hamstring Stretch|12|0|1
Lever Incline Single-Arm Chest Press|5|15|0
Lever Lateral Wide Pulldown|1|15|0
Leverage Deadlift|8|15|0
Leverage Decline Chest Press|5|15|0
Leverage High Row|1|15|0
Leverage Shoulder Press|11|15|0
Leverage Shrug|1|15|0
Light Straight-Arm Rope Pulldown|1|7|0|Straight Arm Rope Pulldown (Light)
Light-Load Horizontal Arm Hold|10|9|1
Linear Acceleration Wall Drill|4|0|0
Linear Depth Jump|8|0|0
Loaded Wrist-Extensor Eccentric|6|9|0
Loaded Wrist-Flexor Eccentric|6|9|0
Log Lift|7|24|0
London Bridges|0|0|0
Long Run|4|0|2
Long-Lever Bridge with Alternating Heel March|8|0|0
Looking at Ceiling|12|0|1
Low Cable Biceps Curl|2|7|0|Bicep Curl Low Cable Machine Normal Grip
Low Cable Crossover|5|7|0
Low Cable Triceps Extension|13|7|0
Low Dumbbell Front Squat|8|9|0|Front Squats Dumbbell Low
Low Kick|4|0|1|Low Kicks
Low Pulley Row to Neck|1|7|0
Low-Step Drop to Single-Leg Landing|8|0|0|Low Step Drop-Landing to Single-Leg Stick
Low-to-High Cable Fly|5|7|0|Cable Fly Low To High
Lower Back Curl|1|0|0
Lower Back Foam Roll|12|11|1|Lower Back-SMR
Lunge|8|0|0|Lunges
Lunge Pass Through|8|13|0
Lunge Pulses|8|0|0
Lunge Sprint|8|0|0
Lying Bent Leg Groin|12|0|1
Lying Cable Curl|2|7|0
Lying Cambered Barbell Row|1|4|0
Lying Close-Grip Barbell Triceps Extension (Behind Head)|13|4|0|Lying Close-Grip Barbell Triceps Extension Behind The Head
Lying Close-Grip Barbell Triceps Press to Chin|13|4|0
Lying Close-Grip High Cable Curl|2|7|0|Lying Close-Grip Bar Curl On High Pulley
Lying Crossover|5|0|0
Lying Dumbbell Triceps Extension|13|9|0|Lying Dumbbell Tricep Extension
Lying Glute|12|0|1
Lying Hamstring|12|0|1
Lying Hamstring Bridge|8|0|0
Lying High Bench Barbell Curl|2|4|0
Lying Leg Raise|0|0|0
Lying Machine Squat|8|15|0
Lying Rear Delt Raise|11|9|0
Lying Single-Arm Lateral Raise|11|9|0|Lying One-Arm Lateral Raise
Lying Single-Leg Machine Leg Curl|8|15|0|Machine Single Leg Lying Leg Curl
Lying Spinal Twist|12|0|1
Lying Straight-Leg Raise|0|0|0|Lying Leg Raise, straight legs
Lying T-Bar Row|1|14|0
Lying Triceps Press|13|10|0
Lying Windshield Wiper|0|0|0
Lying Windshield Wiper with Bent Knees|0|0|0
M-Drill|4|0|0
Machine Assisted Pull-Up|1|15|0
Machine Back Extension|1|15|0
Machine Behind-the-Neck Lat Pulldown|1|15|0|Behind Neck Lat Pull Down Machine
Machine Bench Press|5|15|0
Machine Calf Raise|3|15|0|Calf Raise – Machine
Machine Chest Fly|5|15|0|Chest Fly – Machine
Machine Decline Bench Press|5|15|0|Decline Bench Press – Machine
Machine Eccentric Biceps Curl|2|15|0|Eccentric Bicep Curl – Machine
Machine Glute Kickback|8|15|0
Machine Goblet Sissy Squat|8|9|0
Machine Hack Squat|8|15|0
Machine High Row|1|15|0
Machine Hip Abduction|8|15|0
Machine Hip Adduction|8|15|0
Machine Horizontal Leg Press|8|15|0
Machine Incline Bench Press|5|15|0|Incline Bench Press – Machine
Machine Lat Pullover|1|15|0
Machine Lateral Raise|11|15|0
Machine Leg Press|8|15|0
Machine Neutral Row|1|15|0
Machine Overhead Triceps Extension|13|15|0|Overhead Tricep Extension – Machine
Machine Preacher Curl|2|15|0
Machine Pulldown|1|15|0
Machine Pullover|1|15|0
Machine Standing Glute Kickback|8|15|0|Standing Glute Kickback – Machine
Machine Underhand Row|1|15|0
Man Maker|7|9|0
Manual Shoulder Press|11|0|0
March in Place|4|0|2
Medicine Ball Chest Pass|5|16|0
Medicine Ball Floor Press|5|16|0
Medicine Ball Full Twist|0|16|0
Medicine Ball Mountain Climbers|0|16|0
Medicine Ball Plank|0|16|1
Medicine Ball Push-Up|5|16|0|Push-Up – Medicine Ball
Medicine Ball Rolling Push-Up|5|16|0|Rolling Push-Up – Medicine Ball
Medicine Ball Rotational Slam|7|16|0|Rotational Slam – Medicine Ball
Medicine Ball Scoop Throw|7|16|0
Medicine Ball Seated Rotational Slam|7|16|0|Seated Rotational Slam – Medicine Ball
Medicine Ball Slam|7|16|0
Medicine Ball Throw|7|16|0|MB Throw
Medicine Ball Toe Taps|4|16|2
Medicine Ball V-Up|0|16|0
Medium-Grip Incline Push-Up|5|0|0|Incline Push-Up Medium
Mermaid|12|0|1
Middle Back Shrug|1|9|0
Middle Back Stretch|12|0|1
Middle Crunch|0|0|0|Middle Crunches
Military Press|11|4|0|Overhead Press (Military Press)
Mini-Band Standing Hip Flexor March|8|3|0
Mirror Drill|4|0|0
Mixed Grip Chin|1|0|0
Modified Hindu Push-Up|5|0|0
Modified Side Plank with Top-Leg Lift|0|0|0
Monkey Bar Traverse|4|0|2
Monkey Row|1|0|0
Monster Walk|8|0|1
Mountain Climber|0|0|0
Mountain Climber Twist|0|0|0
Moving Claw Series|10|0|0
Multi Hip Abduction|8|15|0
Multi Hip Adduction|8|15|0
Mummy Kick|4|0|1|Mummy Kicks
Muscle Snatch|7|4|0
Narrow Pulldown|1|15|0
Narrow Push-Up|5|0|0|Narrow Push Ups
Narrow Stance Hack Squat|8|15|0|Narrow Stance Hack Squats
Narrow Stance Leg Press|8|15|0
Narrow Stance Squat|8|0|0|Narrow Stance Squats
Narrow to Wide Rollout|0|0|0
Natural Glute-Ham Raise|8|0|0
Nebraska Agility Drill|4|0|0
Neck Curl|9|17|0
Neck Extension|9|6|0
Neck Flexion|9|6|0
Neck Foam Roll|12|11|1|Neck-SMR
Neck Head Turns|9|6|0
Neck Press|9|4|0
Negative Dip|13|8|0
Negative Pull-Up|1|18|0
Negative Push-Up|5|0|0
Neutral-Grip Dumbbell Bench Press|5|9|0|Dumbbell Bench Press with Neutral Grip
Neutral-Grip High-Incline Dumbbell Bench Press|5|9|0|Dumbbell Neutral High Incline Bench Press
Neutral-Grip Incline Dumbbell Bench Press|5|9|0|Hammer Grip Incline DB Bench Press|Incline Dumbbell Bench With Palms Facing In
Neutral-Grip Lat Pulldown|1|15|0
Neutral-Grip Pull-Up|1|18|0
No Money|11|0|0
Nordic Hamstring Curl|8|0|0
Oblique Crunch|0|0|0
Oblique Crunches - on the Floor|0|0|0
Oblique Knee Raise|0|0|0|Oblique Knee Raises
Oblique Rollout|0|0|0
Oblique Sit-Up|0|0|0
Olympic Squat|8|4|0
On Your Side Quad Stretch|12|0|1
On-Bike Stretch|12|0|1
On-Your-Back Quad Stretch|12|0|1
One Half Locust|12|0|1
One Knee to Chest|12|0|1
One-Hand Plate Hold|6|17|1
Open Book Rotation|12|0|1
Open Palm Kettlebell Clean|7|13|0
Otis-Up|0|0|0
Outdoor Rowing|4|0|2|Rowing, On Water
Outdoor Running|4|0|2|Running, Outdoor
Outdoor Walking|4|0|2|Walking, Outdoor
Outside Circles|12|0|1
Overhead Cable Curl|2|7|0
Overhead Carry|7|9|1
Overhead Crunch|0|0|0|Crunch - Hands Overhead
Overhead Hold with Load|11|9|1
Overhead Lat|12|0|1
Overhead Lat Stretch|12|0|1
Overhead Lunge Throw|7|0|0|Overhead Lunge Throws
Overhead Medicine Ball Throw|7|16|0
Overhead Power Throw|7|0|0
Overhead Press|11|4|0
Overhead Slam|7|0|0
Overhead Squat|8|4|0
Overhead Straight-Arm Dumbbell Front Raise|11|9|0|Standing Dumbbell Straight-Arm Front Delt Raise Above Head
Overhead Stretch|12|0|1
Overhead Triceps|12|0|1
Overhead Triceps Extension|13|9|0|Overhead Tricep Extension
Pallof Press|0|7|0
Pallof Press with Rotation|0|7|0
Palms-Down Dumbbell Wrist Curl over a Bench|6|9|0
Palms-Down Wrist Curl over a Bench|6|6|0
Palms-Up Barbell Wrist Curl over a Bench|6|4|0
Palms-Up Dumbbell Wrist Curl over a Bench|6|9|0
Parachute Run|4|0|2
Parallel Bar Dip|13|8|0
Parallel Support Hold (Chairs/Bars)|13|8|1|Parallel Support Hold (chairs or parallel bars)
Parallel-Bar Knee/Hip Raise|0|8|0|Knee/Hip Raise On Parallel Bars
Parallel-Bar L-Sit Hold|0|8|1|L-Sit Hold (parallel bars)
Parallette Dip|13|8|0|Parallette Dips
Parallette Mountain Climbers|0|8|0
Parallette Push-Up|5|8|0
Partner Adductor/Groin Stretch|12|0|1
Partner Back-to-Back Squat|8|4|0
Partner Band Reverse Fly|11|3|0
Partner Burpee Broad Jump|4|0|0
Partner Decline Push-Up|5|0|0
Partner Dragon Flag|0|0|0
Partner Help Ups|10|0|0
Partner Leg Press|8|15|0
Partner Manual Hamstring Curl|8|0|0
Partner Medicine Ball Chest Pass|5|16|0|Partner Medball Chest Pass
Partner Overhead Throw|7|0|0
Partner Pallof Press|0|7|0
Partner Plank Claps|0|0|0
Partner Plank Jump Overs|0|0|1
Partner Resistance Sprint|4|0|1
Partner Rotational Throw|7|0|0
Partner Russian Twist|0|0|0
Partner Sit-Up Ball Pass|0|23|0
Partner Sit-Up High Five|0|0|0
Partner Squat Hold|8|0|1
Partner Standing Row|1|0|0
Partner Supported Single-Leg Romanian Deadlift|8|4|0|Partner Supported Single Leg RDL
Partner Towel Biceps Curl|2|0|0|Partner Towel Bicep Curl
Partner Towel Row|1|0|0
Partner Wall Sit Pass|8|0|0
Pass Through / Shoot Through|10|0|0
Pause Squat|8|0|0
Pec Deck|5|15|0
Pelvic Tilt into Bridge|8|0|0
Pendlay Row|1|4|0
Pendulum Squat|8|15|0
Perfect Hang|6|18|1
Peroneals Foam Roll|12|11|1|Peroneals-SMR
Peroneals Stretch|12|0|1
Pigeon Stretch|12|0|1
Piggyback Run|4|0|2
Piggyback Squat|8|4|0
Pike Push-Up|11|0|0
Pin Press|5|4|0|Pin Presses
Piriformis Foam Roll|12|11|1|Piriformis-SMR
Pistol Squat|8|0|0
Planche Lean|5|0|1
Plank|0|0|1
Plank Builders|0|0|0
Plank Clocks|0|0|0
Plank Cross Knee Drive|0|0|0
Plank Hip Dip|0|0|0|Plank Hip Dips
Plank Jack|0|0|0
Plank Knee Tuck|0|0|0|Plank Knee Tucks
Plank Leg Lift|0|0|0|Plank Leg Lifts
Plank Lunge|0|0|0|Plank Lunges
Plank Pull-Through|0|0|0
Plank Reach Through|0|0|0
Plank Reach-Out|0|0|0
Plank Shoulder Tap|0|0|0
Plank Up Downs|0|0|0
Plank Up-Down|0|0|0|Elbow Push Plank Up
Plank with Lateral Hand Tap|0|0|0
Plate Alternating Side Lunge Pull|8|17|0|Alternating Side Lunge Pull – Plate
Plate Forward Lunge|8|17|0
Plate Front Hold|11|17|1|Front Hold – Plate
Plate Pinch|6|17|1
Plate Pinch Hold|6|17|1
Plate Push|10|17|0
Plate Twist|0|17|0
Plate-Loaded Lever Romanian Deadlift|8|15|0|Machine Romanian Deadlift (plate-loaded lever)
Plate-Loaded Lying Chest Press|5|15|0|Lever Lying Chest Press (plate loaded)
Plate-Loaded Machine Front Military Press|11|15|0|Machine Plate Loaded Front Military Press
Plate-Loaded Machine Leg Extension|8|15|0|Machine Plate Loaded Leg Extension
Plate-Loaded Machine T-Bar Row|1|14|0|Machine Plate Loaded T Bar Row
Platform Hamstring Slides|8|0|0
Platform Tilt Push-Up|5|0|0
Plie Dumbbell Squat|8|9|0
Plyo Kettlebell Push-Up|5|13|0|Plyo Kettlebell Pushups
Plyo Lunge|8|0|0|Plyo Lunges
Plyo Push-Up|5|0|0
Pogo Hop|3|0|0|Pogo Hops
Pogo Hops (Double/Single-Leg)|3|0|0|Pogo Hops (vertical ankle hops), double-leg / single-leg
Posterior Tibialis Stretch|12|0|1
Power Bursts (10s)|4|0|0|Power Bursts (10 sec)
Power Clean|7|4|0
Power Clean and Press|7|4|0
Power Clean from Blocks|7|4|0
Power Jerk|7|4|0
Power Partials|11|9|0
Power Skip|4|0|1
Power Snatch|7|4|0
Power Snatch from Blocks|7|4|0
Power Sprints (100 m)|4|0|0
Power Stairs|4|0|2
Powerlifting Bench Press|5|4|0|Bench Press - Powerlifting
Prayer Wrist Flexion/Extension Mobility|12|0|1|Wrist Flexion / Extension Mobility (prayer position)
Preacher Curl|2|10|0
Preacher Hammer Dumbbell Curl|2|9|0
Press Sit-Up|0|4|0
Prisoner Squat|8|0|0
Pronated Grip Lat Pulldown|1|15|0
Pronated-Grip Dumbbell Triceps Extension|13|9|0|Dumbbell Tricep Extension -Pronated Grip
Prone I Raise|11|0|0|Prone I Raises
Prone Lateral Raise|11|9|0|Prone Lateral Raises
Prone Manual Hamstring|12|0|1
Prone Plate Neck Resistance|9|17|0|Lying Face Down Plate Neck Resistance
Prone Press-Up Mobility|12|0|1|Spinal Extension Mobility (prone press-up)
Prone Quad Stretch|12|0|1|Lying Prone Quadriceps
Prone Swimmers|0|0|1
Prone T-Raise|11|0|0
Prone W Hold|11|0|1|Prone W Hold (retraction + external rotation)
Prone W-Raise|11|0|0
Prone Y-Raise|11|0|0
Prone Y-T Raise|11|0|0|Prone Y-T Raises
Prowler Sprint|4|20|1
Prying Goblet Squat|8|9|0
Pseudo Planche Push-Up|5|0|0
Pull Through|8|0|0
Pull-Up|1|18|0
Pulse Squat|8|0|0|Pulse Squats
Push Jerk|7|4|0
Push Press|11|4|0
Push Press - Behind-the-Neck|11|4|0
Push-Up|5|0|0|Normal Push-Up
Push-Up and Rotation|0|0|0
Push-Up Plus|5|0|0
Push-Up Position Hand Tap Test|0|0|0|Hand Taps in Push-Up Position (adapted CKCUEST)
Push-Up to Side Plank|0|0|1
Push-Up Tunnel|5|0|0
Push-Up – Feet in Rings|5|25|0
Push-Up – Hands in Rings|5|25|0
Pyramid|10|0|0
Pyramid Climb|10|0|0
Quad Foam Roll|12|11|1|Foam Rolling — Quads|Quadriceps-SMR
Quad Stretch|12|0|1
Quadruped Bent-Knee Hip Extension|8|0|0
Quadruped Hip Extension|8|0|0
Quadruped Quad Stretch|12|0|1|All Fours Quad Stretch
Quadruped Thoracic Rotation|12|0|1
Quadruped Weight-Bearing Wrist Extension|6|0|0|Weight-Bearing Wrist Extension Mobility (all fours)
Quick Leap|8|0|0
Rack Delivery|10|0|0
Rack Pull|1|4|0
Rack Pull with Bands|1|4|0
Rainbow Slam|7|0|0|Rainbow Slams
Raised Leg Crunch|0|0|0
Ramp Rollout|0|0|0
Rapid-Fire Jumps (2 Counts)|4|0|0|Rapid Fire Jumps (2 Tellen)
Reactive 4 Cone Drill|4|0|0
Rear Delt Fly|11|0|0
Rear Leg Raise|0|0|0|Rear Leg Raises
Recumbent Bike|4|15|2
Renegade Row|1|9|0
Repeated Box Jump|8|6|0|Box Jump (Multiple Response)
Repeated Chest Push|5|16|0|Chest Push (multiple response)
Resisted Bear Crawl|7|0|1
Resisted Push-Up|5|0|0|Resisted Push Ups
Return Push from Stance|8|16|0
Reverse Band Bench Press|5|4|0
Reverse Band Box Squat|8|4|0
Reverse Band Deadlift|8|4|0
Reverse Band Power Squat|8|4|0
Reverse Band Sumo Deadlift|8|4|0
Reverse Barbell Preacher Curl|2|4|0|Reverse Barbell Preacher Curls
Reverse Bear Crawl|7|0|1
Reverse Cable Curl|2|7|0
Reverse Crunch|0|0|0
Reverse Curl|2|4|0
Reverse Fly with External Rotation|11|9|0|Reverse Flyes With External Rotation
Reverse Hack Squat|8|15|0
Reverse Hyperextension|1|15|0
Reverse Lunge|8|0|0
Reverse Lunge with Torso Rotation|8|0|0
Reverse Lunge with Wave|8|5|1|Reverse Lunge with Waves
Reverse Machine Fly|11|15|0|Reverse Machine Flyes
Reverse Nordic|8|0|0
Reverse Pec Deck|11|15|0
Reverse Pedal|4|15|2|Reverse Pedal (Achteruit)
Reverse Plank|0|0|1
Reverse Plate Curl|2|17|0|Reverse Plate Curls
Reverse Snow Angel|1|0|0
Reverse Triceps Bench Press|13|4|0
Reverse Wrist Curl|6|4|0
Reverse-Grip Barbell Bench Press|5|4|0
Reverse-Grip Barbell Curl|2|4|0
Reverse-Grip Barbell Row|1|4|0
Reverse-Grip Bent-Over Row|1|4|0|Reverse Grip Bent-Over Rows
Reverse-Grip Cable Bar Curl|2|7|0|Cable Bar Reverse Grip Curl
Reverse-Grip Incline Push-Up|5|6|0|Incline Push-Up Reverse Grip
Reverse-Grip Lat Pulldown|1|15|0
Reverse-Grip Straight-Bar Cable Curl|2|14|0|Cable Straight-Bar Reverse Curl
Reverse-Grip Triceps Pushdown|13|7|0
Rhomboids Foam Roll|12|11|1|Rhomboids-SMR
Rickshaw Carry|7|24|1
Rickshaw Deadlift|8|4|0
Ring Dip|13|25|0|Ring Dips
Rings Archer Push-Up|5|25|0|Archer Push Up – Rings
Rings Single-Arm Hang|6|25|1|Single-Arm Hang – Rings
River Dance|4|0|2
RKC Plank|0|0|1
Rocket Jump|8|0|0
Rocking Standing Calf Raise|3|4|0
Rocky Pull-Up/Pulldown|1|15|0|Rocky Pull-Ups/Pulldowns
Roll-Up|0|0|0
Rolling Hills|10|0|0
Romanian Deadlift|8|4|0
Romanian Deadlift from Deficit|8|4|0
Romanian Deadlift Hamstring Sweeps|8|0|0
Rope Climb|7|0|0
Rope Crunch|0|7|0
Rope Slam|4|5|1|Rope Slams
Rope Straight-Arm Pulldown|1|7|0
Rope Wave|4|5|1
Rotational Lunge|8|0|0
Rotational Medicine Ball Throw|7|16|0
Round the World Shoulder Stretch|12|0|1
Rowing Intervals|4|15|2
Rowing Machine (Normal Speed)|4|15|2|Gym Rowing Machine Normal Speed
Rowing Sprint|4|15|1
Rowing Technique|4|0|2|Rowing (Basis Techniek)
Rucking|4|0|2
Runner's 5|10|0|0
Runner's Stretch|12|0|1
Running|4|0|2
Running Cooldown|4|0|2
Running in Place|4|0|2
Running Intervals|4|0|2
Russian Twist|0|0|0
Russian Twist Weighted Ball|0|16|0
Sandbag Bent-Over Row|1|19|0
Sandbag Burpee|4|19|0
Sandbag Clean|7|19|0
Sandbag Clean and Press|7|19|0|Sandbag Clean & Press
Sandbag Deadlift|8|19|0
Sandbag Floor Press|5|19|0
Sandbag Get-Up|7|19|0
Sandbag Glute Bridge|8|19|0
Sandbag Good Morning|1|19|0
Sandbag High Pull|1|19|0
Sandbag Load|7|19|0
Sandbag Lunge|8|19|0
Sandbag Overhead Press|11|19|0
Sandbag Plank Drag|7|19|1
Sandbag Run|4|19|2
Sandbag Russian Twist|0|19|0
Sandbag Shouldering|7|19|0
Sandbag Squat|8|19|0
Sandbag Step-Up|8|19|0
Scap Pulls|1|0|0
Scap Push-Up|5|0|0|Scap Push-Ups
Scapula Push-Up|5|0|0
Scapular Pull-Up|1|18|0
Scissor Kick|0|0|0
Scissors|0|0|0
Scissors Jump|0|0|0
Seal Row|1|4|0
Seated Alternating Dumbbell Biceps Curl|2|9|0|Alternating Biceps Curl Seated Dumbbells
Seated Alternating Dumbbell Hammer Curl|2|9|0|Alternate Hammer Curl Seated Dumbbells
Seated Ankle Circles|12|0|1
Seated Anterior/Posterior Pelvic Tilt|12|0|1|Seated Pelvic Tilt (Anterior / Posterior)
Seated Band Hamstring Curl|8|3|0
Seated Barbell Good Morning|1|4|0
Seated Barbell Military Press|11|4|0
Seated Barbell Twist|0|4|0
Seated Bent-Over Rear Delt Raise|11|9|0
Seated Bent-Over Single-Arm Dumbbell Triceps Extension|13|9|0|Seated Bent-Over One-Arm Dumbbell Triceps Extension
Seated Bent-Over Two-Arm Dumbbell Triceps Extension|13|9|0
Seated Biceps|12|0|1
Seated Box Jump|8|6|0
Seated Cable Crunch|0|7|0|Cable Seated Crunch
Seated Cable Decline Press|5|7|0
Seated Cable Lateral Raise|11|7|0|Cable Seated Lateral Raise
Seated Cable Rope Face Pull|11|7|0|Cable Seated Rope Face Pull
Seated Cable Row|1|7|0
Seated Cable Row Machine|1|7|0|Machine Seated Cable Row
Seated Cable Shoulder Press|11|7|0
Seated Calf Raise|3|15|0
Seated Calf Raise Machine|3|15|0
Seated Calf Stretch|12|0|1
Seated Chin Tuck / Neck Retraction|12|0|1
Seated Close-Grip Concentration Barbell Curl|2|4|0
Seated Dip Machine|13|15|0
Seated Dumbbell Curl|2|9|0
Seated Dumbbell Inner Biceps Curl|2|9|0
Seated Dumbbell Lateral Raise|11|9|0|Dumbbell Seated Lateral Raises
Seated Dumbbell Overhead Press|11|9|0|Dumbbell Seated Overhead Press
Seated Dumbbell Overhead Triceps Extension|13|9|0|Dumbbell Seated Overhead Tricep Extension
Seated Dumbbell Palms-Down Wrist Curl|6|9|0
Seated Dumbbell Palms-Up Wrist Curl|6|9|0
Seated Dumbbell Press|11|9|0
Seated Dumbbell Rear Delt Fly|11|9|0|Dumbbell Seated Rear Delt Fly
Seated Dumbbell Shrug|1|9|0|Dumbbell Seated Shrug
Seated Dumbbell Upright Row into Press|7|9|0
Seated Flat Bench Leg Pull-in|0|6|0
Seated Front Deltoid|12|0|1
Seated Full-Range Dumbbell Lateral Raise|11|9|0|Dumbbell Seated Full Lateral Raise
Seated Glute|12|0|1
Seated Good Mornings|1|4|0
Seated Hamstring|12|0|1
Seated Hamstring and Calf Stretch|12|0|1
Seated Hamstring Stretch|12|0|1
Seated Head Harness Neck Resistance|9|0|0
Seated Hip Internal/External Rotation ROM|12|0|1|Seated Hip Rotation (internal/external rotation range)
Seated Knee Extension|8|0|0
Seated Knee Tuck|0|0|0
Seated Lateral Neck Hold|9|0|1|Seated Lateral Neck Flexion (Hold)
Seated Leg Press (Moving Plate)|8|15|0
Seated Leg Press (Sliding Seat)|8|15|0
Seated Leg Tuck|0|0|0|Seated Leg Tucks
Seated Loop-Band Hip Abduction|8|3|0|Seated Band Hip Abduction, on a bench, loop band just above the knees
Seated Machine Lateral Raise (Upper-Arm Pads)|11|15|0|Seated Lateral Raise Machine, pads on the outside of the upper arms
Seated Machine Lateral Raise with Elbow Pads|11|15|0
Seated Medicine Ball Throw|7|16|0
Seated Oblique Twist|0|0|0
Seated Overhead Stretch|12|0|1
Seated Palm-Up Barbell Wrist Curl|6|4|0
Seated Palms-Down Barbell Wrist Curl|6|4|0
Seated Rainbows|10|0|0
Seated Scapular Retraction|1|0|0
Seated Side Lateral Raise|11|9|0
Seated Side-On Single-Arm Smith Machine Shoulder Press|11|22|0|Single-Arm Smith Machine Shoulder Press (seated, side-on)
Seated Single-Arm Cable Row|1|7|0|Seated One-arm Cable Pulley Rows|Seated One-Handed Row – Cable
Seated Single-Arm Dumbbell Palms-Down Wrist Curl|6|9|0|Seated One-Arm Dumbbell Palms-Down Wrist Curl
Seated Single-Arm Dumbbell Palms-Up Wrist Curl|6|9|0|Seated One-Arm Dumbbell Palms-Up Wrist Curl
Seated Single-Leg Dumbbell Calf Raise|3|9|0|Dumbbell Seated One-Leg Calf Raise
Seated Slam|7|0|0|Seated Slams
Seated Snatch Grip Behind-the-Neck Press|11|4|0
Seated Spinal Twist|0|0|0
Seated Thoracic Extension|12|0|1|Seated Thoracic Extension (Chest Opener)
Seated Thoracic Rotation ROM|12|0|1|Seated Trunk Rotation (thoracic rotation range)
Seated Triceps Press|13|9|0
Seated Two-Arm Low Cable Palms-Up Wrist Curl|6|7|0|Seated Two-Arm Palms-Up Low-Pulley Wrist Curl
Seated Wrist Extensor Stretch|12|0|1
Seated Wrist Flexor Stretch|12|0|1
Seesaw Press|11|9|0|See-Saw Press (Alternating Side Press)
Selectorized Overhead Press Machine|11|15|0
Selectorized Torso Rotation Machine|0|15|0
Shadow Boxing|4|0|2
Shotgun Row|1|7|0
Shoulder Abduction|11|0|0
Shoulder Blade Squeezes|11|0|1
Shoulder Circles|12|0|1
Shoulder Extension|11|0|0
Shoulder Raise|11|0|0
Shoulder Stretch|12|0|1
Shoulder Taps|11|0|0
Shoulder-Height Cable Rear Delt Crossover|11|7|0|Cable Rear Delt Fly (crossover, shoulder height)
Shoulder-Width Neutral-Grip Bar Lat Pulldown|1|15|0
Shrimp Squat|8|0|0
Shrug|1|0|0
Shuttle Runs|4|0|2
Side Bridge|0|0|0
Side Hop-Sprint|4|0|0
Side Isometric Neck Hold|9|0|1|Isometric Neck Exercise - Sides
Side Jackknife|0|0|0
Side Laterals to Front Raise|11|9|0
Side Leg Raise|0|0|0|Side Leg Raises
Side Lunge Adductor Stretch|12|0|1
Side Plank|0|0|1
Side Plank Hip Dip|0|0|0
Side Plank Lateral Raise|0|0|0
Side Plank Leg Raise|0|0|0
Side Plank Oblique Crunch|0|0|0
Side Plank with Hip Lift|0|0|0
Side Push-Up|5|0|0
Side Standing Long Jump|8|0|0
Side Swing|7|0|0|Side Swings
Side to Side|10|0|0
Side to Side Box Shuffle|4|6|1
Side to Side Chins|1|0|0
Side to Side Punch|4|0|1
Side to Side Push-Up|5|0|0
Side to Side Wave|4|5|1|Side to Side Waves
Side Traverse|4|0|2
Side Wrist Pull|6|0|0
Side-Lying Clamshell|8|0|0
Side-Lying Dumbbell External Rotation|11|9|0|External Rotation (Side-Lying Dumbbell)
Side-Lying External Rotation Endurance Test|12|9|1|Side-Lying External Rotation Endurance (bottle or light dumbbell)
Side-Lying Floor Stretch|12|0|1
Side-Lying Groin Stretch|12|0|1
Side-Lying Leg Raise|0|0|0
Side-Lying Neck Endurance Test|12|6|1|Side-Lying Neck Endurance (lateral head lift)
Side-to-Side Dynamic Leg Swing|8|0|0|Side-to-Side Dynamic Leg Swings
Single Chest Push|5|16|0|Chest Push (single response)
Single Dumbbell Raise|11|9|0
Single Unders|4|12|1
Single-Arm Against Wall|10|0|0|One Arm Against Wall
Single-Arm Band Row|1|3|0
Single-Arm Cable Bayesian Curl|2|7|0|One-Handed Bayesian Curl – Cable
Single-Arm Cable Crossover|5|7|0
Single-Arm Cable Curl|2|7|0
Single-Arm Cable Fly|5|7|0
Single-Arm Cable Rope Pushdown|13|7|0|Cable Single Arm Rope Pushdown
Single-Arm Cable Row|1|7|0
Single-Arm Cable Triceps Pushdown|13|7|0|One-Handed Tricep Pushdown – Cable
Single-Arm Chin-Up|1|18|0|One Arm Chin-Up
Single-Arm Cross-Body Curl|2|0|0|One-Handed Cross-Body Curl
Single-Arm Dead Ball Slam|7|16|0|One-Arm Deadball Slam
Single-Arm Dumbbell Bench Press|5|9|0|One Arm Dumbbell Bench Press
Single-Arm Dumbbell Chest Press|5|9|0|Dumbbell Single Arm Chest Press|One-Handed Chest Press – Dumbbell
Single-Arm Dumbbell Clean and Press|7|9|0|Dumbbell Single Arm Clean And Press
Single-Arm Dumbbell Floor Fly|5|9|0|Dumbbell One Arm Floor Fly
Single-Arm Dumbbell Floor Press|5|9|0|Dumbbell One Arm Floor Press
Single-Arm Dumbbell Front Raise|11|9|0|Dumbbell One Arm Front Raise
Single-Arm Dumbbell Hammer Curl|2|9|0|One-Handed Hammer Curl – Dumbbell
Single-Arm Dumbbell Hammer Hold|2|9|1|One-Handed Hammer Isometric Hold – Dumbbell
Single-Arm Dumbbell Hammer Preacher Curl|2|9|0|Dumbbell One Arm Hammer Preacher Curl
Single-Arm Dumbbell Overhead Press|11|9|0
Single-Arm Dumbbell Overhead Triceps Extension|13|9|0|One-Handed Overhead Tricep Extension – Dumbbell
Single-Arm Dumbbell Preacher Curl|2|9|0|One Arm Dumbbell Preacher Curl
Single-Arm Dumbbell Row|1|9|0|One-Arm Dumbbell Row|One-Handed Row – Dumbbell
Single-Arm Dumbbell Snatch|7|9|0
Single-Arm Dumbbell Suitcase Walking Lunge|8|9|0|One-Handed Suitcase Walking Lunge – Dumbbell
Single-Arm Dumbbell Triceps Extension|13|9|0|Dumbbell One-Arm Triceps Extension
Single-Arm Dumbbell Upright Row|11|9|0|Dumbbell One-Arm Upright Row
Single-Arm Dumbbell Wrist Curl|6|9|0|Dumbbell One Arm Wrist Curl|One-Handed Wrist Curl – Dumbbell
Single-Arm Dumbbell Wrist Extension|6|9|0|One-Handed Wrist Extension – Dumbbell
Single-Arm Flat Bench Dumbbell Fly|5|9|0|One-Arm Flat Bench Dumbbell Flye
Single-Arm Floor Press|5|4|0|One Arm Floor Press
Single-Arm Hammer Strength High Row|1|15|0
Single-Arm Hammer Strength Iso-Lateral Row|1|15|0
Single-Arm Hang|6|18|1|One Handed Hang
Single-Arm Hang – Bar|6|18|1
Single-Arm High Cable Row|1|7|0|One-Handed High-Cable Row
Single-Arm High-Pulley Cable Side Bends|0|7|0|One-Arm High-Pulley Cable Side Bends
Single-Arm Incline Lateral Raise|11|9|0|One-Arm Incline Lateral Raise
Single-Arm Kettlebell Clean|7|13|0|One-Arm Kettlebell Clean
Single-Arm Kettlebell Clean and Jerk|7|13|0|One-Arm Kettlebell Clean and Jerk
Single-Arm Kettlebell Floor Press|5|13|0|One-Arm Kettlebell Floor Press
Single-Arm Kettlebell Jerk|7|13|0|One-Arm Kettlebell Jerk
Single-Arm Kettlebell Military Press to Side|11|13|0|One-Arm Kettlebell Military Press To Side
Single-Arm Kettlebell Para Press|11|13|0|One-Arm Kettlebell Para Press
Single-Arm Kettlebell Push Press|11|13|0|One-Arm Kettlebell Push Press
Single-Arm Kettlebell Row|1|13|0|One-Arm Kettlebell Row
Single-Arm Kettlebell Snatch|7|13|0|One-Arm Kettlebell Snatch
Single-Arm Kettlebell Split Jerk|7|13|0|One-Arm Kettlebell Split Jerk
Single-Arm Kettlebell Split Snatch|7|13|0|One-Arm Kettlebell Split Snatch
Single-Arm Kettlebell Swing|7|13|0|One-Arm Kettlebell Swings
Single-Arm Landmine Press|11|14|0
Single-Arm Landmine Shoulder Press|11|14|0|One-Handed Shoulder Press – Landmine
Single-Arm Lat Pulldown|1|7|0|One Arm Lat Pulldown
Single-Arm Linear Jammer|11|14|0
Single-Arm Long Bar Row|1|14|0|One-Arm Long Bar Row
Single-Arm Medicine Ball Slam|7|16|0|One-Arm Medicine Ball Slam
Single-Arm Neutral-Grip Dumbbell Overhead Press|11|9|0|Dumbbell Single Arm Neutral Overhead Press
Single-Arm Open Palm Kettlebell Clean|7|13|0|One-Arm Open Palm Kettlebell Clean
Single-Arm Overhead Cable Extension|13|7|0
Single-Arm Overhead Dumbbell Contralateral Step-Up|8|9|0|One-Handed Overhead Contralateral Step-Up – Dumbbell
Single-Arm Overhead Kettlebell Squat|8|13|0|One-Arm Overhead Kettlebell Squats
Single-Arm Overhead Press|11|4|0
Single-Arm Plank Wave|0|5|1|Plank Waves (Single Arm)
Single-Arm Pronated Dumbbell Triceps Extension|13|9|0|One Arm Pronated Dumbbell Triceps Extension
Single-Arm Push-Up|5|0|0
Single-Arm Rear Delt Stretch|12|0|1
Single-Arm Reverse Dumbbell Fly|11|9|0|One Arm Reverse Dumbbell Fly
Single-Arm Reverse Pec Deck|11|15|0
Single-Arm Rollout|0|0|0
Single-Arm Side Deadlift|8|4|0|One-Arm Side Deadlift
Single-Arm Side Laterals|11|9|0|One-Arm Side Laterals
Single-Arm Supinated Dumbbell Triceps Extension|13|9|0|One Arm Supinated Dumbbell Triceps Extension
Single-Arm Swing|7|0|0
Single-Arm Triceps Extension|13|9|0|Single-Arm Tricep Extension
Single-Cone Sprint Drill|4|0|0
Single-Hand Plank|0|0|1|One-Handed Plank
Single-Hand Plate Pinch|6|17|1|One-Handed Plate Pinch
Single-Hand Plate Wrist Curl|6|17|0|One-Handed Plate Wrist Curl
Single-Leg 45° Leg Press|8|15|0
Single-Leg Ankle Balance|3|0|1|Single-Leg Balance (Ankle Proprioception)
Single-Leg Back Extension|1|6|0
Single-Leg Balance|8|0|1|One-Legged Balance
Single-Leg Balance Hold|8|0|1
Single-Leg Balance Reach|8|0|1
Single-Leg Barbell Squat|8|4|0|One Leg Barbell Squat
Single-Leg Bound|8|0|0
Single-Leg Box Jump|8|6|0
Single-Leg Butt Kick|4|0|1
Single-Leg Cable Kickback|8|7|0|One-Legged Cable Kickback
Single-Leg Calf Raise|3|0|0
Single-Leg Calf Raise Leg Press Machine|3|15|0
Single-Leg Deadlift|8|0|0
Single-Leg Deadlift (Romanian Deadlift)|8|4|0|Single Leg Deadlift (RDL)
Single-Leg Drill (Left)|4|0|0|Single Leg Drill (Links)
Single-Leg Drill (Right)|4|0|0|Single Leg Drill (Rechts)
Single-Leg Dumbbell Romanian Deadlift|8|9|0
Single-Leg Glute Bridge|8|0|0|One-Legged Glute Bridge
Single-Leg High Box Squat|8|4|0
Single-Leg Hip Thrust|8|6|0|One-Legged Hip Thrust
Single-Leg Hop|8|0|0
Single-Leg Hop for Distance|8|0|0
Single-Leg Hop Progression|8|0|0
Single-Leg Jump|8|0|0|Single Leg Jumps
Single-Leg L-Sit|0|0|1
Single-Leg Lateral Hop|8|0|0
Single-Leg Leg Extension|8|15|0
Single-Leg Leg Press|8|15|0
Single-Leg Long-Lever Hamstring Bridge|8|0|0
Single-Leg Lying Heel Slide|8|0|0|One-Leg Lying Heel Slide
Single-Leg Partner Push-Overs|8|0|0|1 Leg Partner Push Overs
Single-Leg Prone Hip Extension|8|0|0|One-Leg Prone Hip Extension
Single-Leg Push-off|8|0|0
Single-Leg Romanian Deadlift|8|0|0
Single-Leg Romanian Deadlift Jump|8|4|0
Single-Leg Standing Calf Raise|3|0|0
Single-Leg Step-Down|8|6|0
Single-Leg Step-Up|8|6|0
Single-Leg Stride Jump|4|0|0
Single-Leg Tuck-Up|0|0|0
Single-Leg V-Up|0|0|0
Sissy Squat|8|0|0
Sit Squat|8|0|0|Sit Squats
Sit-Up|0|0|0
Sit-Up and Press|0|4|0
Sit-Up Hold|0|0|1|Sit-Up Hold (abdominal endurance)
Sit-Up Punch|0|0|0|Sit-up Punches
Skater Bound|8|0|0
Skater Jump|8|0|0
Skaters|8|0|0
Skating|4|0|2
Ski Erg|4|15|2
Ski Machine|4|15|2
Skier Jump|4|0|0|Skier Jumps
SkiErg Alternating Arms|4|15|2
SkiErg Double Pole|4|15|2
Skin the Cat|1|18|0
Skipping|4|0|1
Skull Crusher|13|4|0|Skull Crushers (Triceps Extension)
Skull Crusher – Cable with Rope|13|7|0
Slalom Run|4|0|2
Slalom Skiers|4|0|2|Skiers (Slalom)
Sled Drag - Harness|7|20|1
Sled Forward Drag with Press|7|20|1
Sled Overhead Backward Walk|7|20|1
Sled Overhead Triceps Extension|7|20|1
Sled Pull|7|20|1
Sled Push|7|20|1
Sled Reverse Fly|11|20|1|Sled Reverse Flye
Sled Row|7|20|1
Sledgehammer Swing|7|27|1|Sledgehammer Swings
Slider Alligator Walk|8|21|1
Slider Archer Push-Up|5|21|0|Slider Archer Push Ups
Slider Arm Circles|12|0|1
Slider Arm Fly|5|21|0|Slider Arm Flys
Slider Body Saw|0|21|0
Slider Burpees|4|21|0
Slider Corkscrew|0|21|0
Slider Curtsy Lunge|8|21|0
Slider Hamstring Curl|8|21|0|Slider Hamstring Curls
Slider Knee Tuck|0|21|0|Slider Knee Tucks
Slider Lateral Lunge|8|21|0
Slider Mountain Climber|0|21|0
Slider Pike|0|21|0
Slider Plank Jacks|0|21|0
Slider Push-Up Reach|5|21|0
Slider Reverse Lunge|8|21|0
Slider Side Plank Tuck|0|21|1
Slider Single-Leg Hamstring Curl|8|21|0
Slider Spider Crawls|8|21|1
Slider V-Sit Tuck|0|21|0
Smith Machine Behind-the-Back Shrug|1|22|0
Smith Machine Bent-Over Row|1|22|0
Smith Machine Bulgarian Split Squat|8|22|0
Smith Machine Calf Raise|3|22|0
Smith Machine Chair Squat|8|22|0|Chair Squat (Smith Machine)
Smith Machine Close-Grip Bench Press|13|22|0
Smith Machine Decline Bench Press|5|22|0
Smith Machine Front Squat|8|22|0
Smith Machine Good Morning|1|22|0
Smith Machine Haney Row|1|22|0
Smith Machine Hang Power Clean|7|22|0
Smith Machine Hip Raise|8|22|0
Smith Machine Hip Thrust|8|22|0
Smith Machine Incline Bench Press|5|22|0
Smith Machine Incline Shoulder Raise|11|22|0|Smith Incline Shoulder Raise
Smith Machine Leg Press|8|22|0
Smith Machine Lunge|8|22|0
Smith Machine Overhead Press|11|22|0|Smith Machine Overhead Shoulder Press
Smith Machine Pistol Squat|8|22|0
Smith Machine Reverse Calf Raise|3|22|0|Smith Machine Reverse Calf Raises
Smith Machine Romanian Deadlift|8|22|0
Smith Machine Seated Shoulder Press|11|22|0|Seated Shoulder Press – Smith Machine
Smith Machine Shrug|1|22|0
Smith Machine Single-Arm Upright Row|11|22|0|Smith Machine One-Arm Upright Row
Smith Machine Single-Leg Split Squat|8|22|0|Smith Single-Leg Split Squat
Smith Machine Squat|8|22|0
Smith Machine Stiff-Leg Deadlift|8|22|0|Smith Machine Stiff-Legged Deadlift
Smith Machine Sumo Romanian Deadlift|8|22|0
Smith Machine Upright Row|11|22|0
Snake Drill|4|0|0
Snake Move|4|0|2
Snakes|4|0|2
Snap-Down Landing|8|0|0
Snatch|7|4|0
Snatch Balance|7|4|0
Snatch Deadlift|8|4|0
Snatch Pull|7|4|0
Snatch Shrug|7|4|0
Snatch-Grip Deadlift|8|4|0
Snatch-Grip High Pull|7|4|0
Speed Band Overhead Triceps|13|3|0
Speed Box Squat|8|4|0
Speed Squat|8|4|0|Speed Squats
Spell Caster|10|0|0
Sphinx Push-Up|5|0|0
Spider Crawl|7|0|1
Spider Curl|2|9|0
Spider Curl Barbell|2|4|0
Spider Curl EZ-Bar|2|10|0
Spider Plank|0|0|1
Spiderman Push-Up|5|0|0|Spiderman Push Ups
Spiderman Stretch|12|0|1
Spin Bike|4|15|2|Indoor Cycling (Spin Bike)
Spinal Stretch|12|0|1
Spinning Back Kick|4|0|1
Spiral Whips|8|5|0
Split Clean|7|4|0
Split Jerk|7|4|0
Split Jump|8|0|0
Split Snatch|7|4|0
Split Squat|8|0|0|Split Squats
Split Squat Isometric Hold|8|0|1
Sprawl and Brawl|4|0|2|Sprawl & Brawl
Sprint on Command|4|0|1|Sprint op Commando
Sprinting|4|0|1
Sprints|4|0|1
Square Box Drill|4|6|0|Box Drill (Square)
Squat Hold|8|0|1
Squat Jerk|7|4|0
Squat Kick|8|0|0|Squat Kicks
Squat Machine Good Morning|1|15|0
Squat Thrusts|8|0|0
Squat to Calf Raise|3|0|0
Squat with Bands|8|4|0
Squat with Chains|8|4|0
Squat with Plate Movers|8|17|0
Squatted Calf Raise|3|0|0
Stability Ball Crunch|0|23|0
Stability Ball Feet-Elevated Oblique Crunch|0|23|0|Feet-Elevated Oblique Crunch – Stability Ball
Stability Ball Feet-Elevated Push-Up|5|23|0|Push-Ups Feet On Exercise Ball
Stability Ball Hamstring Curl|8|23|0
Stability Ball Hip Bridge|8|23|0|Physioball Hip Bridge
Stability Ball Knee Tuck|0|23|0
Stability Ball Pike|0|23|0
Stability Ball Pull-in|0|23|0|Exercise Ball Pull-In
Stability Ball Rollout|0|23|0
Stability Ball Wall Squat|8|23|0
Stair Climber|4|15|2
Stairmaster|4|15|2
Standard-Grip Barbell Biceps Curl|2|4|0|Barbell Bicep Curl Normal Grip
Standard-Grip Pull-Up|1|18|0|Pull Up Normal Grip
Standing Ab Rollout|0|1|0
Standing Alternating Dumbbell Biceps Curl|2|9|0|Alternate Biceps Curl Standing Dumbbells
Standing Alternating Dumbbell Hammer Curl|2|9|0|Alternate Hammer Curl Standing Dumbbells
Standing Alternating Dumbbell Press|11|9|0
Standing Anti-Rotation Hold|0|0|1
Standing Arnold Press (Cable/Band)|11|9|0|Arnold Press Cable Resistance Band Standing
Standing Barbell Behind-the-Neck Press|11|4|0|Standing Barbell Press Behind Neck
Standing Barbell Calf Raise|3|4|0
Standing Barbell Overhead Front Raise|11|4|0|Standing Front Barbell Raise Over Head
Standing Behind-the-Back Barbell Palms-Up Wrist Curl|6|4|0|Standing Palms-Up Barbell Behind The Back Wrist Curl
Standing Bent-Over Single-Arm Dumbbell Triceps Extension|13|9|0|Standing Bent-Over One-Arm Dumbbell Triceps Extension
Standing Bent-Over Two-Arm Dumbbell Triceps Extension|13|9|0
Standing Biceps Cable Curl|2|7|0
Standing Biceps Stretch|12|0|1
Standing Bicycle Crunch|0|0|0
Standing Bradford Press|11|4|0
Standing Broomstick Twist|0|0|0
Standing Cable Bar Row|1|7|0|Cable Row Bar Standing Row
Standing Cable Chest Press|5|7|0
Standing Cable Chop|0|7|0
Standing Cable Leg Curl|8|7|0
Standing Cable Lift|7|7|0
Standing Cable Rear Delt Fly|11|7|0
Standing Cable Wood Chop|0|7|0
Standing Calf Machine Shrug|3|15|0|Shrug on a standing calf raise machine
Standing Calf Raise|3|0|0|Standing Calf Raises
Standing Calf Raise Machine|3|15|0
Standing Clamshell|8|0|0
Standing Close-Grip Barbell Curl|2|4|0|Close-Grip Standing Barbell Curl
Standing Concentration Curl|2|9|0
Standing Dumbbell Calf Raise|3|9|0
Standing Dumbbell Press|11|9|0
Standing Dumbbell Reverse Curl|2|9|0
Standing Dumbbell Triceps Extension|13|9|0
Standing Dumbbell Upright Row|11|9|0
Standing Elevated Quad Stretch|12|0|1
Standing Gastrocnemius Calf Stretch|12|0|1
Standing Glute Squeezes|8|0|1
Standing Hamstring and Calf Stretch|12|0|1
Standing Hamstring Curl|8|0|0
Standing Hamstring Stretch|12|0|1
Standing Hip Abduction|8|0|0
Standing Hip Circles|12|0|1
Standing Hip Flexors|12|0|1
Standing Inner-Biceps Curl|2|9|0
Standing Knee Drive|0|0|0
Standing Knee Raise|0|0|0|Standing Knee Raises
Standing Landmine Press|11|14|0|Landmine Press (Standing)
Standing Lateral Stretch|12|0|1
Standing Leg Curl|8|15|0
Standing Leg Curl Machine|8|15|0
Standing Low Cable Deltoid Raise|11|7|0|Standing Low-Pulley Deltoid Raise
Standing Low-to-High Cable Wood Chop|0|7|0|Cable Standing Low To High Wood Chopper
Standing Military Press|11|4|0
Standing Neutral-Grip Dumbbell Press|11|9|0|Standing Palms-In Dumbbell Press
Standing Oblique Crunch|0|0|0
Standing Olympic Plate Hand Squeeze|6|4|1
Standing Overhead Barbell Triceps Extension|13|4|0
Standing Pelvic Tilt|12|0|1
Standing Quad Stretch|12|0|1
Standing Rope Crunch|0|7|0
Standing Single-Arm Band Chest Fly|5|3|0|One-Handed Standing Chest Fly – Band
Standing Single-Arm Cable Chest Fly|5|7|0|One-Handed Standing Chest Fly – Cable
Standing Single-Arm Cable Chest Press|5|7|0|Cable Standing Single Arm Chest Press
Standing Single-Arm Cable Curl|2|7|0|Standing One-Arm Cable Curl
Standing Single-Arm Dumbbell Curl|2|9|0|Dumbbell Standing Single Arm Curl
Standing Single-Arm Dumbbell Hammer Curl|2|9|0|Dumbbell Standing Single Arm Hammer Curl
Standing Single-Arm Dumbbell Incline Bench Curl|2|9|0|Standing One-Arm Dumbbell Curl Over Incline Bench
Standing Single-Arm Dumbbell Triceps Extension|13|9|0|Standing One-Arm Dumbbell Triceps Extension
Standing Single-Arm Low Cable Triceps Extension|13|7|0|Standing Low-Pulley One-Arm Triceps Extension
Standing Single-Arm Neutral-Grip Dumbbell Press|11|9|0|Standing Palm-In One-Arm Dumbbell Press
Standing Smith Machine Shrug|1|22|0|Smith Machine Standing Shrugs
Standing Snatch Grip Behind-the-Neck Press|11|4|0
Standing Soleus and Achilles Stretch|12|0|1
Standing Suspension Rollout|0|25|0|TRX Standing Roll Out
Standing Toe Touches|0|0|0
Standing Towel Triceps Extension|13|0|0
Standing Triceps Extension|13|0|0|Standing Tricep Extension
Standing Twister|0|0|0
Standing Two-Arm Overhead Throw|7|16|0
Standing Wall Shoulder Opening Stretch|12|0|1
Star Crunch|0|0|0|Star Crunches
Star Jump|4|0|0
Star Plank|0|0|1|Gluteus Medius Plank (Star Plank)
Static Lunge|8|0|0
Stationary Cycling|4|0|2|Bicycling, Stationary
Steady State Ride|4|0|2
Steady-State Rowing Machine|4|15|2
Step Jack|4|0|0
Step Mill|4|15|2
Step Touch|4|0|1
Step-Back Squat Thrust|8|4|0|Squat Thrust (Step-Back)
Step-Down|8|6|0
Step-Down to Balance|8|6|0
Step-Edge Pelvic Drop and Hip Hike|8|0|0|Step-Edge Pelvic Drop & Hip Hike
Step-Up|8|6|0
Step-Up with Knee Raise|8|6|0
Stepmill Machine Steps|4|15|2
Stick Shoulder Pass-Through|12|0|1|Chest And Front Of Shoulder Stretch (Stick Dislocate)
Stiff-Leg Barbell Good Morning|1|4|0
Stiff-Leg Dumbbell Deadlift|8|9|0|Stiff-Legged Dumbbell Deadlift
Stir the Pot|0|23|1
Stomach Vacuum|12|0|1
Stop-and-Go Drill|4|0|0|Stop & Go (Dead Stop)
Straddle L-Sit|0|0|1
Straight Bar Bench Mid Row|1|4|0|Straight Bar Bench Mid Rows
Straight Bar Cable Pulldown|1|7|0
Straight Raises on Incline Bench|11|6|0
Straight-Arm Dumbbell Pullover|1|9|0
Straight-Arm Lat Pulldown|1|7|0
Straight-Bar Dip|13|18|0
Straight-Leg Hip Thrust Hold|8|6|1
Straight-Leg Raise|0|0|0|Straight Leg Raise (SLR)
Straight-Leg Raises (Position Unspecified)|0|0|0|Leg Raises (Straight Legs)
Strict Dumbbell Hammer Curl|2|9|0|Dumbbell Hammer Strict Curl
Stride Jump Crossover|4|0|0
Suicide Runs|4|0|2
Suitcase Carry|6|9|1
Suitcase Deadlift|8|4|0
Sumo / Wide Squat|8|0|0
Sumo Deadlift|8|4|0
Sumo Deadlift High Pull|1|4|0
Sumo Deadlift with Bands|8|4|0
Sumo Deadlift with Chains|8|4|0
Sumo Squat|8|0|0
Superman|0|0|0
Superman Holds|0|0|1
Superman Plank|0|0|1
Superman Pulldown|1|15|0
Superman Pulls|0|0|0
Superman Punch|0|0|0
Supinated Grip Lat Pulldown|1|15|0
Supine Chest Throw|7|16|0
Supine Dumbbell Curl|2|9|0|Lying Supine Dumbbell Curl
Supine Hip Flexion Range of Motion|12|0|1
Supine Plate Neck Resistance|9|17|0|Lying Face Up Plate Neck Resistance
Supine Push-Up|5|0|0
Supine Shoulder Flexion (Overhead to Floor)|11|0|0|Supine Shoulder Flexion (arms overhead to the floor)
Supine Single-Arm Overhead Throw|7|16|0|Supine One-Arm Overhead Throw
Supine T Chest Opener|12|0|1|Supine Chest Opening in a "T" Position
Supine Two-Arm Overhead Throw|7|16|0
Supported Single-Leg Hip Airplane|8|0|0
Suspended Push-Up|5|25|0
Suspended Reverse Crunch|0|25|0
Suspended Split Squat|8|25|0
Suspension Ab Fallout|0|25|0|Suspension Trainer With Grips Abdominal Fallout
Suspension Assisted Hip Hinge|8|25|0
Suspension Assisted Jump Squat|8|25|0
Suspension Assisted Lateral Lunge|8|25|0
Suspension Assisted Reverse Lunge|8|25|0
Suspension Assisted Single-Leg Hinge|8|25|0
Suspension Assisted Single-Leg Squat|8|25|0
Suspension Assisted Squat|8|25|0
Suspension Atomic Push-Up|5|25|0
Suspension Biceps Curl|2|25|0
Suspension Body Saw|0|25|0
Suspension Burpee|4|25|0
Suspension Chest Fly|5|25|0
Suspension Chest Press|5|25|0
Suspension Chest Stretch|12|25|1
Suspension Clock Press|5|25|0
Suspension Crossing Balance Lunge|8|25|0
Suspension Face Pull|11|25|0
Suspension Fallout|0|25|0|Suspended Fallout
Suspension Feet-Elevated Push-Up|5|25|0
Suspension Half-Kneeling Hip Flexor Stretch|12|25|1
Suspension Hamstring Curl|8|25|0
Suspension Hamstring Stretch|12|25|1
Suspension High Plank|0|25|1
Suspension Hip Press|8|25|0
Suspension I Raise|11|25|0
Suspension Inverted Biceps Curl|2|25|0
Suspension Inverted Row|1|25|0
Suspension Inverted Shoulder Press|11|25|0
Suspension Knee Tuck|0|25|0
Suspension Kneeling Rollout|0|25|0
Suspension Kneeling Triceps Extension|13|25|0
Suspension Low Row|1|25|0|TRX Low Row
Suspension Lunge|8|25|0
Suspension Mountain Climber|0|25|0
Suspension Pike|0|25|0
Suspension Pistol Squat|8|25|0|TRX Pistol Squat
Suspension Power Pull|1|25|0
Suspension Resisted Rotation|0|25|0
Suspension Reverse Biceps Curl|2|25|0
Suspension Row|1|25|0
Suspension Shoulder Scarecrow|11|25|0
Suspension Side Plank|0|25|1
Suspension Single-Arm Biceps Curl|2|25|0
Suspension Single-Arm Chest Press|5|25|0
Suspension Single-Arm Row|1|25|0
Suspension Single-Leg Chest Press|5|25|0
Suspension Split Fly|5|25|0
Suspension Sprinter Start|4|25|1
Suspension Squat|8|25|0
Suspension Squat Row|1|25|0
Suspension Standing Triceps Extension|13|25|0
Suspension Suspended Lunge|8|25|0|TRX Suspended Lunge
Suspension T Fly|5|25|0
Suspension Triceps Extension|13|25|0
Suspension Triceps Press|13|25|0|TRX Tricep Press
Suspension W Fly|5|25|0
Suspension Y Fly|5|25|0|TRX Y-Fly
Suspension Y Raise|11|25|0
Svend Press|5|17|0
Swim Kick Drill|4|0|0
Swim Pull Drill|4|0|0
Swim Sprint Intervals|4|0|1
Swing Lunge|8|0|0|Swing Lunges
Switch Kick|4|0|1|Switch Kicks
T-Bar Row|1|14|0
T-Bar Row with Handle|1|14|0
T-Bar Stiff-Leg Deadlift|8|14|0
T-Drill|4|0|0
T-Push-Up|5|0|0|T-Push Ups
Tabata Protocol (20s/10s)|4|0|0|Tabata Protocol (20/10)
Table Inverted Row|1|0|0
Tactical Lunge|8|0|0
Tap Backs|10|0|0
Tate Press|13|9|0
Teaser|0|0|0
Teep Front Kick|4|0|1|Front Kicks (Teep)
Tempo Dumbbell Front Squat|8|9|0|Dumbbell Front Squat (Tempo)
Tempo Run|4|0|2
The Straddle|8|0|0
Thigh Abductor|8|15|0
Thigh Adductor|8|15|0
Thoracic Extension|12|0|1|Thoracic Extensions
Thoracic Extension over Foam Roller|12|11|1
Thoracic Rotations|12|0|1
Thread the needle|12|0|1
Thruster|7|4|0
Tibialis Raise|3|0|0
Tibialis Raise Machine|3|15|0
Tire Flip|7|27|0
Toe Touchers|0|0|0
Toe Touches|0|0|0
Toes-to-Bar|0|18|0|Hanging Pike (Toes to Bar)
Torso Rotation|0|23|0
Torso Rotation Machine|0|15|0
Total Shoulder Rotation ROM Test|12|0|1|Total Shoulder Rotation Arc (external + internal rotation, smartphone-measured)
Towel Doorframe Row|1|0|0
Towel Hang|6|18|1
Towel Isometric Curl|2|0|1|Towel Isometric Curls
Towel Pull-Up|1|18|0
Towel Row|1|0|0
Towel Slide Leg Curl|8|0|0
Towel Wring|6|0|0
Trail Running/Walking|4|0|2
Trap Bar Carry|7|26|1
Trap Bar Deadlift|8|26|0
Trap Bar Shrug|1|26|0
Treadmill Incline Walk|4|15|2
Treadmill Jogging|4|15|2|Jogging, Treadmill
Treadmill Run|4|15|2
Triathlon Aero Position|10|0|0|Aero Position (Triathlon)
Triceps Dip|13|8|0|Tricep Dips
Triceps Dip Machine|13|15|0
Triceps Kickback|13|0|0
Triceps Light Stretch|12|0|1
Triceps Pushdown|13|7|0|Tricep Pushdown
Triceps Side Stretch|12|0|1|Tricep Side Stretch
Triceps Stretch|12|0|1
Triceps-Focused Dip|13|8|0|Dips - Triceps Version
Triple Hop for Distance|8|0|0
Tuck Crunch|0|0|0
Tuck Front Lever|1|18|1
Tuck Planche|5|0|0
Turkish Get-Up|7|0|0
Two-Arm Band Overhead Extension|13|3|0|Overhead Extension Resistance Band Both Arms
Two-Arm Dumbbell Preacher Curl|2|9|0
Two-Arm Dumbbell Row|1|9|0|Dumbbell Row Bilateral
Two-Arm Kettlebell Clean|7|13|0
Two-Arm Kettlebell Jerk|7|13|0
Two-Arm Kettlebell Military Press|11|13|0
Two-Arm Kettlebell Row|1|13|0
Two-Dumbbell Front Raise|11|9|0|Front Two-Dumbbell Raise
Two-Foot Run (2-ins)|4|0|0
Two-Hand Band Hold (Rein Simulation)|6|3|1|Two-Handed Resistance Band Hold (rein simulation)
Typewriter Pull-Up|1|18|0
Tyre Bear Hug Squat|7|27|0|Tyre Bear Hug Squats
Tyre Box Jump|8|27|0|Tyre Jumps (Box Jump)
Tyre Box Squat|8|27|0
Tyre Bulgarian Split Squat|8|27|0
Tyre Burpee Jump|4|27|0
Tyre Decline Push-Up|5|27|0
Tyre Elevated Glute Bridge|8|27|0
Tyre Flips|7|27|0
Tyre Incline Push-Up|5|27|0
Tyre Lateral Shuffle|4|27|1
Tyre Military Press|11|27|0
Tyre Pop Squat|8|27|0|Tyre Pop Squats
Tyre Sledgehammer|7|27|1
Tyre Squat Press|7|27|0
Tyre Step-Up|8|27|0|Tyre Step Ups
Tyre Toe Taps|4|27|2
Tyre Triceps Dip|13|27|0|Tyre Tricep Dips
Underhand Cable Pulldown|1|7|0|Underhand Cable Pulldowns
Underhand-Grip Inverted Row|1|0|0
Upper Back Foam Roll|12|11|1|Foam Rolling — Upper Back
Upper Back Stretch|12|0|1
Upper Back-Leg Grab|12|0|1
Upper Body Freeze|10|0|0
Uppercuts|4|0|2
Upright Row|11|0|0
Upward Stretch|12|0|1
V Crunch|0|0|0|V Crunches
V-Bar Lat Pulldown|1|15|0
V-Bar Pull-Up|1|18|0
V-Bar Pulldown|1|7|0
V-Bar Triceps Pushdown|13|7|0|Triceps Pushdown - V-Bar Attachment
V-Rollout|0|0|0
V-Sit|0|0|0
V-Squat Machine|8|15|0
V-Up|0|0|0
VersaClimber|4|15|2
Vertical Jump|8|0|0
Vertical Swing|7|0|0
W-Drill|4|0|0
Walking|4|0|2
Walking Knee Hugs|8|0|0
Walking Lunge|8|0|0
Walking Lunge with Twist|8|0|0
Walkout|7|0|0
Walkout to Push-Up|5|0|0
Wall Ball|7|16|0
Wall Ball Relay|4|16|2
Wall Calf Stretch|12|0|1
Wall Handstand Hold|11|0|1
Wall Handstand Push-Up|11|0|0
Wall Posterior Shoulder Flexibility Test|12|0|1|Posterior Shoulder Flexibility (horizontal adduction against a wall)
Wall Push-Up|5|0|0|Push-Up Against Wall
Wall Push-Up Plus|5|0|0|Wall Push-Up Plus (scapular stability)
Wall Sit|8|0|1
Wall Slides|11|0|0
Wall Squat Bodyweight|8|0|0
Wall Squat with Ball|8|23|0
Wall Tibialis Raise|3|0|0
Wall Walk|11|0|0
Warrior Lunge|8|0|0|Warrior Lunges
Weighted Ball Back Extension|1|16|0|Weighted Ball Hyperextension
Weighted Ball Side Bend|0|16|0
Weighted Bench Dip|13|6|0
Weighted Crunch|0|16|0|Weighted Crunches
Weighted Crunch / Sit-Up|0|0|0
Weighted Dip|13|8|0
Weighted Glute Bridge|8|9|0|Glute Bridge (Weighted)
Weighted Jump Squat|8|4|0
Weighted Parallel-Bar Straight-Leg Raise|0|8|0
Weighted Pull-Up|1|18|0|Weighted Pull Ups
Weighted Sissy Squat|8|9|0
Weighted Sit-Up with Bands|0|3|0|Weighted Sit-Ups - With Bands
Weighted Squat|8|0|0
Weighted Step-Up|8|6|0|Weighted Step Ups
Wheelbarrow Push-Up|7|0|0
Wheelbarrow Walk|7|0|1
Wide Neutral-Grip Lat Pulldown|1|15|0
Wide Push-Up|5|0|0
Wide Stance Barbell Squat|8|4|0
Wide-Grip Barbell Bench Press|5|4|0
Wide-Grip Barbell Curl|2|4|0
Wide-Grip Bench Press|5|4|0
Wide-Grip Decline Barbell Bench Press|5|4|0
Wide-Grip Decline Barbell Pullover|1|4|0
Wide-Grip Incline Push-Up|5|6|0|Incline Push-Up Wide
Wide-Grip Pull-Up|1|18|0
Wide-Grip Pulldown Behind-the-Neck|1|15|0
Wide-Grip Rear Pull-Up|1|18|0
Wide-Grip Seated Cable Row|1|7|0
Wide-Grip Standing Barbell Curl|2|4|0
Wide-Stance Stiff Legs|8|4|0
Wind Wipers|0|0|0
Windmills|7|0|0
Windshield Wipers|0|0|0
Wood Chop|0|9|0|Woodchops
World's Greatest Stretch|12|0|1
Wrist Circles|12|0|1
Wrist Curl|6|0|0
Wrist Extensor Stretch|12|0|1
Wrist Flexor Stretch|12|0|1
Wrist Roller|6|17|0
Wrist Rotations with Straight Bar|6|4|0
X Band Walk|8|3|1|X Band Walks
X-Drill|4|0|0
Y-Drill|4|0|0
Yates Row|1|4|0
Yoke Walk|7|24|1
Z Press|11|4|0
Zercher Squat|8|4|0
Zig-Zag Sprint|4|0|1
Zottman Curl|2|9|0
Zottman Preacher Curl|2|9|0`
