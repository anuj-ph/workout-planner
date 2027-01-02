/* Written by tools/exercises/build_families.js. Edit families_data.js there instead.
   Repeated names, the everyday exercises, and the easier-to-harder ladders. */
const SAME_RAW=`Ab Wheel Rollout|Kneeling Ab Wheel Rollout|Ab Roller|Kneeling Ab Rollout
Alternating Dumbbell Curl|Standing Alternating Dumbbell Biceps Curl
Oblique Crunch|Alternating Oblique Crunch
Oblique Sit-Up|Alternating Oblique Sit-Up
Dumbbell Renegade Row|Alternating Renegade Row|Renegade Row
Rope Wave|Alternating Rope Wave|Alternating Wave
Ankle Circles|Seated Ankle Circles
Band Assisted Pull-Up|Assisted Pull-Up
Barbell Back Squat|Back Squat|Barbell Squat
Band External Rotation|Band External Shoulder Rotation
Band Internal Rotation|Band Internal Shoulder Rotation
Band Monster Walk|Monster Walk
Barbell Behind Neck Push Press|Push Press - Behind-the-Neck
Barbell Behind-the-Neck Press|Behind-the-Neck Press|Standing Barbell Behind-the-Neck Press
Barbell Bench Press|Barbell Bench Press - Medium Grip|Bench Press|Powerlifting Bench Press
Barbell Biceps Curl|Standard-Grip Barbell Biceps Curl
Barbell Calf Raise|Standing Barbell Calf Raise
Barbell Clean Deadlift|Clean Deadlift
Barbell Deadlift|Conventional Deadlift|Deadlift
Barbell Floor Press|Floor Press
Barbell Front Squat|Front Squat
Barbell Good Morning|Good Morning
Barbell Incline Bench Press|Barbell Incline Bench Press - Medium Grip|Incline Bench Press
Barbell Overhead Press|Military Press|Overhead Press|Standing Military Press
Barbell Overhead Triceps Extension|Standing Overhead Barbell Triceps Extension
Barbell Pause Squat|Pause Squat
Barbell Push Press|Push Press
Barbell Rack Pull|Rack Pull
Reverse-Grip Barbell Curl|Barbell Reverse Biceps Curl
Barbell Romanian Deadlift|Romanian Deadlift
Barbell Row|Bent-Over Barbell Row|Bent-Over Row
Barbell Seated Shoulder Press|Seated Barbell Military Press
Skull Crusher|Barbell Skull Crusher
Barbell Sumo Deadlift|Sumo Deadlift
Barbell Thruster|Thruster
Barbell Upright Row|Upright Row
Barbell Wrist Curl|Palms-Up Barbell Wrist Curl over a Bench|Seated Palm-Up Barbell Wrist Curl|Wrist Curl
Barbell Wrist Curl Behind the Back|Standing Behind-the-Back Barbell Palms-Up Wrist Curl
Bulgarian Split Squat|Bulgarian Split Squat Bodyweight Left|Bulgarian Split Squat Bodyweight Right|Bench Bulgarian Split Squats Left|Bench Bulgarian Split Squats Right
Reverse Hyperextension|Bench Reverse Hyperextension
Single-Arm Long Bar Row|Bent-Over Single-Arm Long Bar Row
Dumbbell Row|Bent-Over Two-Dumbbell Row|Dumbbell Bent-Over Row|Two-Arm Dumbbell Row
Box Step-Up|Bodyweight Box Step-Up
Calf Raise|Bodyweight Calf Raise|Standing Calf Raise
Lunge|Forward Lunge|Bodyweight Lunge
Standing Hip Abduction|Bodyweight Hip Abduction
Hip Thrust|Bodyweight Hip Thrust
Jump Squat|Bodyweight Jump Squat
Reverse Lunge|Bodyweight Reverse Lunge
Russian Twist|Bodyweight Russian Twist
Squat Hold|Bodyweight Squat Hold
Step-Up|Bodyweight Step-Up|Single-Leg Step-Up
Walking Lunge|Bodyweight Walking Lunge
Cable Curl|Cable Bar Curl|Standing Biceps Cable Curl
Cable Rope Face Pull|Face Pull
Triceps Pushdown|Cable Bar Pushdown
Flat Bench Cable Fly|Cable Bench Chest Fly
Cable Chest Press|Standing Cable Chest Press
Cable Wood Chop|Cable Chop|Standing Cable Wood Chop|High-to-Low Cable Wood Chop
Cable Crunch|Kneeling Cable Crunch|Rope Crunch
Cable External Rotation|Cable External Shoulder Rotation
Cable Incline Bench Press|Incline Cable Chest Press
Cable Internal Rotation|Cable Internal Shoulder Rotation
Cable Kickback|Single-Leg Cable Kickback
Low-to-High Cable Fly|Low Cable Crossover|Cable Low Chest Fly
Cable Overhead Triceps Extension|Cable Straight-Bar Overhead Triceps Extension
Pallof Press|Cable Pallof Press
Cable Rear Delt Fly|Standing Cable Rear Delt Fly
Cable Upright Row|Cable Rope Upright Row
Cable V-Bar Pushdown|V-Bar Triceps Pushdown
Calf Machine Shrug|Standing Calf Machine Shrug
Close-Grip Barbell Bench Press|Close-Grip Bench Press
Close-Grip Barbell Curl|Standing Close-Grip Barbell Curl
Close-Grip Push-Up|Close-Grip Triceps Push-Up
Concentration Curl|Dumbbell Concentration Curl
Crunch|Floor Crunch
Decline Barbell Bench Press|Decline Bench Press
Dip|Dip – Bar|Triceps Dip|Parallel Bar Dip
Triceps Dip Machine|Dip Machine
Double Kettlebell Jerk|Two-Arm Kettlebell Jerk
Dumbbell Bench Press|Dumbbell Chest Press|Flat Dumbbell Chest Press
Dumbbell Biceps Curl|Dumbbell Simultaneous Biceps Curl|Biceps Curl
Dumbbell Calf Raise|Standing Dumbbell Calf Raise
Farmer Carry|Dumbbell Farmer Carry
Dumbbell Front Raise|Two-Dumbbell Front Raise
Dumbbell Goblet Squat|Goblet Squat
Dumbbell Hammer Curl|Strict Dumbbell Hammer Curl|Hammer Curl
Dumbbell Incline Bench Press|Incline Dumbbell Chest Press
Dumbbell Kickback|Dumbbell Triceps Kickback|Triceps Kickback
Dumbbell Lateral Raise|Lateral Raise
Dumbbell Preacher Curl|Two-Arm Dumbbell Preacher Curl
Dumbbell Pullover|Straight-Arm Dumbbell Pullover
Dumbbell Rear Delt Fly|Rear Delt Fly
Dumbbell Shoulder Press|Standing Dumbbell Press
Dumbbell Shrug|Shrug
Suitcase Carry|Dumbbell Suitcase Carry
Dumbbell Upright Row|Standing Dumbbell Upright Row
Dumbbell Wrist Curl|Palms-Up Dumbbell Wrist Curl over a Bench|Seated Dumbbell Palms-Up Wrist Curl
Dumbbell Z Press|Z Press
Preacher Curl|EZ-Bar Preacher Curl
Push-Up Plus|Floor Push-Up Plus
Kettlebell Gorilla Row|Gorilla Row
Hamstring Curl|Standing Hamstring Curl
Hamstring Stretch|Standing Hamstring Stretch
Hanging Leg Raise|Hanging Straight-Leg Raise
Machine Hip Abduction|Hip Abduction|Thigh Abductor
Machine Hip Adduction|Hip Adduction|Thigh Adductor
Incline Push-Up|Medium-Grip Incline Push-Up
Kettlebell Renegade Row|Kettlebell Alternating Renegade Row
Kettlebell Clean|Single-Arm Kettlebell Clean
Kettlebell Row|Two-Arm Kettlebell Row
Kettlebell Seated Press|Kettlebell Seated Overhead Press
Kettlebell Snatch|Single-Arm Kettlebell Snatch
Kettlebell Turkish Get-Up|Turkish Get-Up
Landmine Press|Standing Landmine Press
Lying Leg Raise|Leg Raise|Lying Straight-Leg Raise
Straight-Leg Raise|Straight-Leg Raises (Position Unspecified)
Machine Calf Raise|Standing Calf Raise Machine
Machine Glute Kickback|Machine Standing Glute Kickback
Overhead Stretch|Seated Overhead Stretch
Seated Dumbbell Palms-Down Wrist Curl|Palms-Down Dumbbell Wrist Curl over a Bench
Seated Palms-Down Barbell Wrist Curl|Palms-Down Wrist Curl over a Bench
Plank Up-Down|Plank Up Downs
Pull-Up|Standard-Grip Pull-Up
Standing Quad Stretch|Quad Stretch
Reverse Cable Curl|Reverse-Grip Cable Bar Curl|Reverse-Grip Straight-Bar Cable Curl
Reverse-Grip Barbell Row|Reverse-Grip Bent-Over Row
Seated Barbell Good Morning|Seated Good Mornings
Seated Cable Row|Seated Cable Row Machine
Seated Dumbbell Press|Seated Dumbbell Overhead Press
Single-Arm Dumbbell Wrist Curl|Seated Single-Arm Dumbbell Palms-Up Wrist Curl
Thoracic Extension|Seated Thoracic Extension
Wrist Extensor Stretch|Seated Wrist Extensor Stretch
Wrist Flexor Stretch|Seated Wrist Flexor Stretch
Single-Arm Cable Curl|Standing Single-Arm Cable Curl
Single-Arm Dumbbell Bench Press|Single-Arm Dumbbell Chest Press
Single-Arm Dumbbell Floor Press|Single-Arm Floor Press
Single-Arm Dumbbell Hammer Curl|Standing Single-Arm Dumbbell Hammer Curl
Single-Arm Dumbbell Overhead Press|Single-Arm Overhead Press
Single-Arm Dumbbell Triceps Extension|Standing Single-Arm Dumbbell Triceps Extension
Single-Arm Kettlebell Swing|Single-Arm Swing
Single-Arm Landmine Press|Single-Arm Landmine Shoulder Press
Single-Arm Neutral-Grip Dumbbell Overhead Press|Standing Single-Arm Neutral-Grip Dumbbell Press
Single-Leg Calf Raise|Single-Leg Standing Calf Raise
Smith Machine Shrug|Standing Smith Machine Shrug
Snatch Deadlift|Snatch-Grip Deadlift
Standing Dumbbell Triceps Extension|Standing Triceps Extension
Suspension Triceps Extension|Suspension Standing Triceps Extension
Wide-Grip Barbell Bench Press|Wide-Grip Bench Press
Wide-Grip Barbell Curl|Wide-Grip Standing Barbell Curl
Elliptical Trainer|Elliptical (Normal Speed)
Rowing Machine|Rowing Machine (Normal Speed)|Steady-State Rowing Machine
Stationary Bike|Cycling|Stationary Cycling|Steady State Ride
Overhead Triceps Stretch|Triceps Stretch|Overhead Triceps
Seated Floor Hamstring Stretch|Seated Hamstring Stretch|Seated Hamstring
Calf Stretch Hands Against Wall|Wall Calf Stretch|Standing Gastrocnemius Calf Stretch
Cable Pull-Through|Pull Through
Landmine T-Bar Row|T-Bar Row|Barbell Landmine Row|Bent-Over Two-Arm Long Bar Row|T-Bar Row with Handle
Single-Arm Cable Lateral Raise|Cable Lateral Raise|Standing Low Cable Deltoid Raise
Tyre Flips|Tire Flip
Medicine Ball Slam|Ball Slam|Dead Ball Slam|Overhead Slam
Plank|Elbow Plank
Side Plank|Elbow Side Plank|Side Bridge
High Knees|High Knees (1-in)|High-Knees Running
Sprints|Sprinting
Stair Climber|Stairmaster|Step Mill|Stepmill Machine Steps
Ski Erg|Ski Machine|SkiErg Double Pole
Assault Bike|Air Bike|Fan Bike
Treadmill Run|Treadmill Jogging
Jump Rope|Skipping|Jump Rope Basic Jump|Single Unders
Windshield Wipers|Wind Wipers|Lying Windshield Wiper
Heel Taps|Heel Touches|Alternating Heel Touch|90° Heel Touch
Dead Hang|Bar Hang|Dead Hang Stretch
Pec Deck|Butterfly Pec Deck|Butterfly|Machine Chest Fly
Toe Touches|Toe Touchers
Scapula Push-Up|Scap Push-Up
Scapular Pull-Up|Scap Pulls
Donkey Kick|Glute Kickback|Quadruped Bent-Knee Hip Extension
Clamshells|Side-Lying Clamshell
Barbell Ab Rollout|Kneeling Barbell Rollout
Skater Jump|Skaters|Skater Bound
Lat Pulldown|Pronated Grip Lat Pulldown|Straight Bar Cable Pulldown
Reverse-Grip Lat Pulldown|Supinated Grip Lat Pulldown|Underhand Cable Pulldown
V-Bar Lat Pulldown|V-Bar Pulldown
Captain's Chair Knee Raise|Parallel-Bar Knee/Hip Raise
L-Sit|L Sit Hold
Chest-Supported Dumbbell Row|Dumbbell Incline Row
Dumbbell Skull Crusher|Lying Dumbbell Triceps Extension
Cat-Camel|Cat Stretch
Kneeling Hip Flexor Stretch|Kneeling Hip Flexor
Overhead Lat Stretch|Overhead Lat
Snatch|Barbell Snatch
Clean|Barbell Full Clean
Clean and Jerk|Barbell Clean and Jerk
Clean and Press|Barbell Clean and Press
Clean Pull|Barbell Clean Pull
Power Snatch|Barbell Power Snatch`
const COMMON_RAW=`Barbell Bench Press|Dumbbell Bench Press|Barbell Incline Bench Press|Dumbbell Incline Bench Press|Decline Barbell Bench Press|Machine Chest Press|Incline Machine Chest Press|Smith Machine Bench Press|Smith Machine Incline Bench Press|Cable Standing Chest Fly|Cable Crossover|Low-to-High Cable Fly|High-to-Low Cable Fly|Dumbbell Chest Fly|Incline Dumbbell Fly|Pec Deck|Cable Chest Press|Band Chest Press|Push-Up|Incline Push-Up|Knee Push-Up|Decline Push-Up|Wide Push-Up|Wall Push-Up|Archer Push-Up|Single-Arm Push-Up|Chest Dip|Dumbbell Floor Press|Barbell Floor Press|Suspended Push-Up|Plyo Push-Up|Landmine Press|Push-Up Plus|Pull-Up|Chin-Up|Neutral-Grip Pull-Up|Wide-Grip Pull-Up|Band Assisted Pull-Up|Machine Assisted Pull-Up|Negative Pull-Up|Weighted Pull-Up|Archer Pull-Up|Single-Arm Chin-Up|Scapular Pull-Up|Lat Pulldown|Wide-Grip Lat Pulldown|Close-Grip Lat Pulldown|Reverse-Grip Lat Pulldown|Neutral-Grip Lat Pulldown|Wide Neutral-Grip Lat Pulldown|Single-Arm Lat Pulldown|Band Lat Pulldown|Straight-Arm Lat Pulldown|Barbell Row|Pendlay Row|Reverse-Grip Barbell Row|Dumbbell Row|Single-Arm Dumbbell Row|Chest-Supported Dumbbell Row|Seated Cable Row|Wide-Grip Seated Cable Row|Single-Arm Cable Row|Seated Machine Row|Machine High Row|Landmine T-Bar Row|Inverted Row|Suspension Row|Feet Elevated Inverted Row|Band Row|Kettlebell Row|Dumbbell Renegade Row|Barbell Shrug|Dumbbell Shrug|Trap Bar Shrug|Dumbbell Pullover|Back Extension|Reverse Hyperextension|Barbell Good Morning|Barbell Rack Pull|Seal Row|Bodyweight Muscle-Up|Superman|Barbell Overhead Press|Dumbbell Shoulder Press|Seated Dumbbell Press|Barbell Seated Shoulder Press|Machine Shoulder Press|Smith Machine Seated Shoulder Press|Arnold Dumbbell Press|Barbell Push Press|Kettlebell Press|Single-Arm Dumbbell Overhead Press|Band Overhead Press|Dumbbell Lateral Raise|Seated Dumbbell Lateral Raise|Single-Arm Cable Lateral Raise|Machine Lateral Raise|Band Lateral Raise|Dumbbell Front Raise|Front Plate Raise|Cable Front Raise|Dumbbell Rear Delt Fly|Reverse Pec Deck|Cable Rear Delt Fly|Cable Rope Face Pull|Band Pull Apart|Barbell Upright Row|Cable Upright Row|Cable External Rotation|Cable Internal Rotation|Band External Rotation|Dumbbell Cuban Press|Pike Push-Up|Elevated Pike Push-Up|Handstand Hold|Wall Handstand Hold|Wall Handstand Push-Up|Handstand Push-Up|Dumbbell Z Press|Dumbbell Scaption|Barbell Biceps Curl|EZ-Bar Curl|Dumbbell Biceps Curl|Alternating Dumbbell Curl|Incline Dumbbell Curl|Dumbbell Hammer Curl|Cross-Body Hammer Curl|Preacher Curl|Dumbbell Preacher Curl|Machine Biceps Curl|Concentration Curl|Cable Curl|Cable Rope Hammer Curl|Spider Curl|Reverse-Grip Barbell Curl|Zottman Curl|Bayesian Curl|Band Biceps Curl|Kettlebell Biceps Curl|Seated Dumbbell Curl|Cable Rope Pushdown|Triceps Pushdown|Single-Arm Cable Triceps Pushdown|Band Triceps Pushdown|Skull Crusher|EZ-Bar Skull Crusher|Dumbbell Skull Crusher|Overhead Triceps Extension|Cable Rope Overhead Triceps Extension|Single-Arm Dumbbell Triceps Extension|Close-Grip Barbell Bench Press|Dumbbell Kickback|Bench Dip|Dip|Assisted Dip|Negative Dip|Weighted Dip|Ring Dip|Machine Triceps Extension|Triceps Dip Machine|Diamond Push-Up|Close-Grip Push-Up|JM Press|Barbell Back Squat|Barbell Front Squat|Dumbbell Goblet Squat|Bodyweight Squat|Box Squat|Smith Machine Squat|Machine Hack Squat|Overhead Squat|Zercher Squat|Belt Squat|Dumbbell Squat|Jump Squat|Pistol Squat|Assisted Pistol Squat|Wall Sit|Leg Press|Single-Leg Leg Press|Machine Leg Extension|Seated Leg Curl|Lying Leg Curl|Barbell Deadlift|Barbell Romanian Deadlift|Barbell Sumo Deadlift|Trap Bar Deadlift|Barbell Stiff-Leg Deadlift|Dumbbell Romanian Deadlift|Dumbbell Deadlift|Kettlebell Deadlift|Single-Leg Romanian Deadlift|Single-Leg Dumbbell Romanian Deadlift|Barbell Hip Thrust|Hip Thrust|Hip Thrust Machine|Single-Leg Hip Thrust|Glute Bridge|Single-Leg Glute Bridge|Frog Pump|Cable Pull-Through|Cable Kickback|Donkey Kick|Bodyweight Fire Hydrant|Clamshells|Machine Hip Abduction|Machine Hip Adduction|Cable Hip Abduction|Band Lateral Walk|Lunge|Walking Lunge|Dumbbell Walking Lunge|Dumbbell Lunge|Barbell Lunge|Reverse Lunge|Dumbbell Reverse Lunge|Lateral Lunge|Curtsy Lunge|Jump Lunge|Split Squat|Dumbbell Split Squat|Bulgarian Split Squat|Dumbbell Bulgarian Split Squat|Cossack Squat|Step-Up|Dumbbell Step-Up|Nordic Hamstring Curl|Glute-Ham Raise|Stability Ball Hamstring Curl|Slider Hamstring Curl|Sissy Squat|Box Jump|Broad Jump|Hip Hinge Drill|Chair Squat|Calf Raise|Single-Leg Calf Raise|Dumbbell Calf Raise|Barbell Calf Raise|Seated Calf Raise Machine|Machine Calf Raise|Leg Press Calf Raise|Tibialis Raise|Plank|Knee Plank|Side Plank|Knee Side Plank|RKC Plank|Copenhagen Plank|Plank Shoulder Tap|Plank Jack|Crunch|Sit-Up|Decline Sit-Up|Bicycle Crunch|Reverse Crunch|Machine Ab Crunch|Cable Crunch|Lying Leg Raise|Hanging Knee Raise|Hanging Leg Raise|Toes-to-Bar|Captain's Chair Knee Raise|Flutter Kick|Russian Twist|Heel Taps|Mountain Climber|Dead Bug|Bird Dog|Hollow Body Hold|V-Up|Ab Wheel Rollout|Standing Ab Rollout|Body Saw|Stability Ball Crunch|Stability Ball Rollout|Cable Wood Chop|Pallof Press|Dumbbell Side Bend|L-Sit|Dragon Flag|Windshield Wipers|Tuck Front Lever|Front Lever Raise|Landmine Rotation|Kettlebell Swing|Single-Arm Kettlebell Swing|Kettlebell Clean|Kettlebell Snatch|Kettlebell Turkish Get-Up|Kettlebell Thruster|Kettlebell Windmill|Kettlebell Halo|Power Clean|Hang Power Clean|Clean|Clean Pull|Clean and Jerk|Clean and Press|Snatch|Power Snatch|Hang Power Snatch|Snatch Pull|Split Jerk|Push Jerk|Barbell Thruster|Dumbbell Thruster|Wall Ball|Medicine Ball Slam|Sled Push|Sled Pull|Tyre Flips|Bear Crawl|Inchworm|Farmer Carry|Suitcase Carry|Overhead Carry|Burpee|Devil Press|Man Maker|Battle Ropes|Rope Climb|Crab Walk|Barbell Wrist Curl|Reverse Wrist Curl|Dumbbell Wrist Curl|Wrist Roller|Dead Hang|Plate Pinch|Gripper|Neck Flexion|Neck Extension|Lateral Neck Raise|Running|Jogging|Sprints|Hill Sprints|Walking|Fast Walking|Hiking|Rucking|Treadmill Walking|Treadmill Run|Treadmill Incline Walk|Stationary Bike|Spin Bike|Recumbent Bike|Assault Bike|Cycling Intervals|Elliptical Trainer|Rowing Machine|Rowing Intervals|Ski Erg|Stair Climber|Jump Rope|Double Unders|Jumping Jack|High Knees|Butt Kick|Skater Jump|Shadow Boxing|Lateral Shuffle|Shuttle Runs|Freestyle Swim|Breaststroke Swim|Backstroke Swim|Star Jump|Child's Pose|Seated Floor Hamstring Stretch|Calf Stretch Hands Against Wall|Wall Chest Stretch|Doorway Stretch|Overhead Triceps Stretch|Neck Side Stretch|Standing Quad Stretch|Hamstring Stretch|Kneeling Hip Flexor Stretch|Pigeon Stretch|Figure-Four Stretch|Butterfly Stretch|Cat-Camel|Cobra Stretch|Downward Dog|World's Greatest Stretch|Cross-Body Shoulder Stretch|Overhead Lat Stretch|Thread the needle|Lying Spinal Twist|Knees-to-Chest Stretch|Adductor Stretch|90/90 Hip Stretch|Arm Circles|Leg Swing|Hip Circles|Ankle Circles|Wall Slides|Band Shoulder Dislocates|Wrist Flexor Stretch|Wrist Extensor Stretch|Quad Foam Roll|IT Band Foam Roll|Upper Back Foam Roll|Calf Foam Roll|Hamstring Foam Roll|Lat Foam Roll|Quadruped Thoracic Rotation`
const HIDDEN_RAW=`180° Turn|2-to-1 Landing|3-Cone L-Drill|3-Part Linear Start Drill|3-Point Stance Chest Push|3/4 Sit-Up|4-Corner Drill|45° Machine Back Extension|45° Roman Chair Side Bend|45° Side Bend|5-10-5 Agility Shuttle|90/90 Hip Switches|Ab Stretch (Variation 1)|Ab Stretch (Variation 2)|Ab Stretch (Variation 3)|Ab Stretch (Variation 4)|Ab Wheel Crawls|Ab Wheel Inchworm|Ab Wheel Isometric Hold|Ab Wheel Knee Tuck|Ab Wheel Mountain Climbers|Ab Wheel Pikes|Ab Wheel Plank|Adductor|Adductor Rock-Backs|Adductor/Groin|Agility Ladder Icky Shuffle|Agility Ladder Straddle Hop|Air Bike (Arms Only)|Air Bike (Legs Only)|Air Bike Sprint|Ali Shuffle|Alternating Arm-and-Leg Plank|Alternating Arm-and-Leg Plank Hold|Alternating Cable Shoulder Press|Alternating Deltoid Raise|Alternating Dumbbell Clean|Alternating Foot Step|Alternating Hamstring Curl with Punch|Alternating Hang Clean|Alternating Leg Diagonal Bound|Alternating Plank Lunge|Alternating Step Out|Alternating Waves + Squat|Ankle Eversion|Anti-Gravity Press|Aqua Jogging|Arm Crossovers|Around the World (Abs)|Around the World Superman Hold|Around the Worlds|Around-the-Body Slingshot|Arrow Drill|Assisted Dip Machine|Assisted Partner Pistol Squat|Atlas Stone Trainer|Atlas Stones|B-Skips|B-Stance Hip Thrust|Back Extension (No Bench)|Back Squeeze|Backpack Biceps Curl|Backpack Row|Backward Jumping|Backward Medicine Ball Throw|Backward Traverse|Bag Tackle and Reset|Balance Board|Ball Lunge|Ball Push-Up|Ball Sit-Up|Band Ankle Dorsiflexion|Band Ankle Dorsiflexion Mobilization|Band Ankle Inversion / Posterior Tibialis Pull|Band Calf Raise|Band D2 Flexion|Band Drinking Bird Row|Band Eccentric Tibialis Raise|Band Good Morning (Pull Through)|Band Hip Adductions|Band Hip Flexion|Band Leg Curl|Band Leg Extension|Band Lying Leg Curl|Band Pullover|Band Single-Arm Row Lunge|Barbell Band Back Squat|Barbell Behind the Back 30° Shrug|Barbell Bench Lateral Step-Up|Barbell Calf Jump|Barbell Close-Grip Feet-Up Bench Press|Barbell Curls Lying Against An Incline|Barbell Decline Shrug|Barbell Feet-Up Bench Press|Barbell Forearm Roll-Up|Barbell Guillotine Bench Press|Barbell Incline Shoulder Raise|Barbell Jefferson Curl|Barbell Kneeling Cuban Rotation|Barbell Lap Curl|Barbell Muscle Snatch|Barbell Reverse Deadlift|Barbell Rollout from Bench|Barbell Sit-Up|Battle Rope Jumping Jacks|Battle Rope Russian Twist|Bear Crawl Drag|Bear Crawl Sled Drags|Beginner Wall Rollout|Behind Head Chest Stretch|Behind-the-Neck Press (Band/Cable)|Bell Jump|Bench Alternating Step-Up|Bench Dip (Knees Bent)|Bench Dip on Floor|Bench Press with Bands|Bench Press with Chains|Bench Pull-Up|Bench Reverse Plank Hold|Bench Sprint|Bench Triceps Dip Leg Curl|Bench Triceps Dip Straight Legs|Bent Press|Bent-Knee Soleus Raise|Bent-Over Broomstick Twist|Block Snatch|Board Press|Body Roundhouse Kick|Body Triceps Press|Body-Up|Bodyweight Curl|Bodyweight Deadlift|Bodyweight Deficit Reverse Lunge|Bodyweight Donkey Calf Raise|Bodyweight Fly|Bodyweight Jefferson Curl|Bodyweight Kneeling Push-Up Row|Bodyweight Military Press|Bodyweight Overhead Triceps Extension|Bodyweight Skull Crusher|Bodyweight Squat to Stand|Bodyweight Squat with Overhead Raise|Bodyweight Standing Military Press|Bodyweight Triceps Extension|BOSU Bird Dog|BOSU Burpee|BOSU Burpee and Press|BOSU Cable Crunch with Side Bend|BOSU Glute Bridge|BOSU Lateral Hop-over|BOSU Mountain Climbers|BOSU Plank|BOSU Russian Twist|BOSU Side Lunge|BOSU Side Plank|BOSU Squat|BOSU Squat Jump|BOSU Superman|BOSU Tilt Plank|BOSU Toe Tap|BOSU Triceps Dip|BOSU V-Sit / V-Up|Bottom-Up Kettlebell Squat|Bottoms-Up Hang Clean|Bounds|Box Plank|Box Skip|Box Squat with Bands|Box Squat with Chains|Box Step Overs|Boxer Shuffle|Boxer Step|Brachialis Foam Roll|Brazilian Crunch|Bridge with Cross-Body Mountain Climber|Broomstick Pass-Throughs|Burpee Box Jump|Burpee Double Squat|Burpee over Bag|Burpee over Parallette|Burpee Slam|Butt-Ups|Butterfly Swim|Cable 30° Shrug|Cable Bench Straight-Leg Kickback|Cable Incline Pushdown|Cable Iron Cross|Cable Judo Flip|Cable Lat Pulldown to Reverse-Grip|Cable Overhead Press|Cable Rope Kneeling Face Pull|Cable Rope Pullover|Cable Russian Twist|Cable Supinating Row|Cable Upright Downward Internal Rotation|Cable Upright Upward External Rotation|Cable Y-Raise|Calf Machine Shrug|Calf Press Machine|Car Deadlift|Car Drivers|Carioca|Carioca Quick Step|Catch and Overhead Throw|Centipede|Chain Handle Extension|Chain Press|Chain Press (Dumbbell Style)|Chair Lower Back Stretch|Chest and Front Shoulder Stretch|Chest Pull Back|Chest Stretch on Stability Ball|Chest Supported Cable Rear Delt Fly|Chest Tap Push-Up|Chest-Supported Seated Single-Arm High Cable Row|Circle Drill|Circus Bell|Circus Dumbbell Clean and Press|Clean from Blocks|Climb Hand Switch|Clinch Knees|Clock Push-Up|Close- and Wide-Grip Push-Up|Close-Grip EZ-Bar Curl with Band|Close-Grip EZ-Bar Press|Cluster|Combo: Jab-Cross-Low Kick|Commando Pull-Up|Commando Push-Up|Conan's Wheel|Copenhagen Plank with Leg Lift|Core Figure 8|Criss Cross / Crossover|Cross-Country Ski Double Poling|Crucifix|Crucifix (Isometric Lateral Hold)|Crunch (Legs on Stability Ball)|De Hover|Dead Ball Clean|Dead Ball Floor Press|Dead Ball Glute Bridge|Dead Ball Jump Slam|Dead Ball Push Press|Dead Ball Shoulder Throw|Dead Ball Step-Up|Dead Ball Walking Lunge|Deadlift with Bands|Deadlift with Chains|Deck Squat|Decline Close-Grip Press to Skull Crusher|Decline Push-Up Depth Jump|Decline Reverse Crunch|Deficit Single-Leg Kettlebell Romanian Deadlift|Doorway Row|Double Jump Squat|Double Kettlebell Alternating Hang Clean|Double Kettlebell Swing and High Pull|Double Kettlebell Windmill|Double Leg Butt Kick|Double Side Swing|Double Time|Downward Facing Balance|Dragon Flag (bench-anchored)|Dragonfly|Drop Push (Plyo Push-Up Drop)|Duck Walk|Dumbbell Biceps Curl (21s)|Dumbbell Clean-Grip Kneel-to-Stand|Dumbbell Close-Grip Push-Up|Dumbbell Cross-Body Romanian Deadlift|Dumbbell Crush Grip Curl|Dumbbell Curl Press Extend|Dumbbell Curl to Shoulder Press|Dumbbell Decline Crunch (Behind Head)|Dumbbell Decline Triceps Pull-over Extension|Dumbbell Elbow Side Plank|Dumbbell Feet Elevated Glute Bridge|Dumbbell Feet-Elevated Hip Thrust|Dumbbell Figure Four Heels Elevated Hip Thrust|Dumbbell Front Rack Knee over Toe Split Squat|Dumbbell Halo|Dumbbell Hand Side Plank|Dumbbell Horizontal External Shoulder Rotation|Dumbbell Horizontal Internal Shoulder Rotation|Dumbbell Incline Shoulder Raise|Dumbbell Incline Twisted Fly|Dumbbell Jefferson Curl|Dumbbell Leg Curl|Dumbbell Leg Extension|Dumbbell Lu Raise|Dumbbell Lunge Pulse|Dumbbell Offset Squat|Dumbbell Overhead Sit-Up|Dumbbell Plank Pull-Through|Dumbbell Prone Incline Front Raise|Dumbbell Seated Box Jump|Dumbbell Seated Incline Front Raise|Dumbbell Side Plank|Dumbbell Single-Arm Bulgarian Split Squat|Dumbbell Single-Arm Front Rack Walking Lunge|Dumbbell Standing External Shoulder Rotation|Dumbbell Straight-Leg Russian Twist|Dumbbell Superman|Dumbbell Tate Press|Dumbbell Tibialis Raise|Dynamic Back Stretch|Elbow Circles|Elbow Flexion and Extension ROM|Elbow Strikes|Elbows Back|Elevated Back Lunge|Elevated Cable Row|Elevated Pistol Squat|Extended Range Single-Arm Kettlebell Floor Press|External Rotation|Feet-Elevated Ring Bulgarian Row|Figure 8|Figure 8 Squat|Finger Curl|Fireman's Carry|Flat Bench Lying Leg Raise|Flexor Incline Dumbbell Curl|Floor Back Extension|Floor Glute-Ham Raise|Floor Press with Chains|Foot-Assisted Pull-Up|Forward Cone Hop|Forward Drag with Press|Frankenstein Squat|Freestyle Blitz (All-Out)|Frog Hop|Frog Jump|Frog Rock-Backs|Front Rack Position|Front Raise and Pullover|Front/Back Isometric Neck Hold|Full Planche Push-Up|GHD Glute-Ham Raise|Gironda Sternum Chins|Good Morning off Pins|Gorilla Chin/Crunch|Grappling Hip Toss|Groiners|Ground and Pound (Mount)|Hack Squat Machine Good Morning|Half Lotus|Half-Kneeling Single-Arm High Cable Row|Hammer Strength Iso-Lateral Bench Press|Hamstring Walkout|Hand-Release Push-Up|Hand-to-Hand Kettlebell Swing|Hand-to-Hand Swing|Hands-Clasped Shoulder Extension|Hanging Bar Good Morning|Hanging Bicycle Crunch|Head-Supported Dumbbell Rear Delt Raise|Headstand|Heavy Bag Thrust|Heel and Toe Walk|Heel Digs|Hill Climb Repeats|Hindu Push-Up|Hindu Squat|Hip Circles (prone)|Hop Scotch|Horizontal Calf Extension Machine|Hourglass Drill|Hug a Ball|Hurdle Hop|Hyperextension Bench Sit-Up|Icky Shuffle Backward|In and Out Wave|In-Out Rope Wave|Incline Bench Pull (Seal Row Variation)|Incline Bench Single-Arm Dumbbell Preacher Curl|Incline Mountain Climbers|Incline Push-Up Depth Jump|Incline Straight-Arm Cable Pushdown|Inside Circles|Intermediate Groin Stretch|Intermediate Hip Flexor and Quad Stretch|Iron Cross|Iron Crosses (stretch)|Isometric Chest Squeezes|Isometric Wipers|IT Band and Glute Stretch|Janda Sit-Up|Jefferson Squat|Jerk Dip Squat|Jump Rope Face Pull|Jump Rope Row|Jumping Pistol Squat|Jumps (4 Counts)|Jumps (8 Counts)|Keg Load|Kettlebell Alternating Single-Arm Dead Clean to Push Press|Kettlebell Around the World|Kettlebell Bent Press|Kettlebell Figure 8|Kettlebell Front Rack Low Switch Cossack Squat|Kettlebell Glute Bridge|Kettlebell Goblet Curl|Kettlebell Half-Kneeling Bottoms-Up Hold|Kettlebell Halo with Overhead Extension|Kettlebell Handle Plank|Kettlebell Hip Thrust|Kettlebell Horn Grip Biceps Curl|Kettlebell Jefferson Curl|Kettlebell Kickstand Squat|Kettlebell Lunge Pass Through|Kettlebell Overhead Triceps Extension|Kettlebell Pass Between the Legs|Kettlebell Pirate Ships|Kettlebell Pullover|Kettlebell Single-Arm Front Rack Contralateral Walking Lunge|Kettlebell Sumo High Pull|Kettlebell Turkish Get-Up (Lunge)|Kettlebell Turkish Get-Up (Squat)|Kickboard Swimming|Kipping Handstand Push-Up|Kipping Muscle Up|Kipping Pull-Up|Knee Circles|Knee Flexion and Extension ROM|Knee Tuck|Kneeling Arm Drill|Kneeling Forearm Stretch|Kneeling High Pulley Row|Kneeling Jump Squat|Kneeling Single-Arm High Pulley Row|Kneeling Squat|L-Sit Hang|Landmine Clean and Press|Landmine Floor Press|Landmine Hack Squat|Landmine Lateral Lunge|Landmine Romanian Deadlift|Landmine Shoulder-to-Shoulder Press|Landmine Single-Arm Thruster|Lateral Cone Hop|Lateral High Knees|Lateral in-in-Out-Out|Lateral Jump into Tyre|Lateral Plank Walk|Leaning Cable Lateral Raise|Leaning Single-Arm Lateral Raise|Leap Frog|Leg Curl Machine Hip Thrust|Leg Lift|Leg Throw|Leg-over Floor Press|Lever Incline Single-Arm Chest Press|Lever Lateral Wide Pulldown|Leverage Deadlift|Leverage Decline Chest Press|Leverage High Row|Leverage Shrug|Light-Load Horizontal Arm Hold|Linear Acceleration Wall Drill|Log Lift|London Bridges|Looking at Ceiling|Low Cable Triceps Extension|Low Kick|Low Pulley Row to Neck|Low-Step Drop to Single-Leg Landing|Lower Back Curl|Lower Back Foam Roll|Lunge Pass Through|Lunge Pulses|Lunge Sprint|Lying Bent Leg Groin|Lying Close-Grip High Cable Curl|Lying Crossover|Lying Hamstring Bridge|Lying High Bench Barbell Curl|Lying Machine Squat|Lying Single-Arm Lateral Raise|Lying Single-Leg Machine Leg Curl|Lying T-Bar Row|M-Drill|Machine Behind-the-Neck Lat Pulldown|Machine Decline Bench Press|Machine Goblet Sissy Squat|Machine Horizontal Leg Press|Machine Lat Pullover|Machine Overhead Triceps Extension|Machine Pulldown|Manual Shoulder Press|Medicine Ball Floor Press|Medicine Ball Mountain Climbers|Medicine Ball Plank|Medicine Ball Rolling Push-Up|Medicine Ball Seated Rotational Slam|Medicine Ball V-Up|Mermaid|Middle Back Shrug|Middle Back Stretch|Mini-Band Standing Hip Flexor March|Mirror Drill|Mixed Grip Chin|Modified Hindu Push-Up|Monkey Bar Traverse|Monkey Row|Moving Claw Series|Multi Hip Abduction|Multi Hip Adduction|Mummy Kick|Muscle Snatch|Narrow Push-Up|Narrow Stance Hack Squat|Narrow Stance Leg Press|Narrow to Wide Rollout|Natural Glute-Ham Raise|Nebraska Agility Drill|Neck Foam Roll|Neck Press|Negative Push-Up|No Money|Oblique Rollout|On-Bike Stretch|On-Your-Back Quad Stretch|One Half Locust|One-Hand Plate Hold|Open Book Rotation|Open Palm Kettlebell Clean|Otis-Up|Outdoor Rowing|Outside Circles|Overhead Hold with Load|Overhead Lunge Throw|Parachute Run|Parallette Mountain Climbers|Partner Adductor/Groin Stretch|Partner Back-to-Back Squat|Partner Burpee Broad Jump|Partner Decline Push-Up|Partner Dragon Flag|Partner Help Ups|Partner Leg Press|Partner Medicine Ball Chest Pass|Partner Overhead Throw|Partner Pallof Press|Partner Plank Claps|Partner Plank Jump Overs|Partner Resistance Sprint|Partner Rotational Throw|Partner Russian Twist|Partner Sit-Up Ball Pass|Partner Sit-Up High Five|Partner Squat Hold|Partner Standing Row|Partner Supported Single-Leg Romanian Deadlift|Partner Towel Biceps Curl|Partner Towel Row|Partner Wall Sit Pass|Pass Through / Shoot Through|Perfect Hang|Peroneals Stretch|Piggyback Run|Piggyback Squat|Planche Lean|Plank Clocks|Plank Knee Tuck|Plank Lunge|Plank Pull-Through|Plank Reach Through|Plate Alternating Side Lunge Pull|Plate Front Hold|Plate Pinch Hold|Plate Push|Plate-Loaded Lever Romanian Deadlift|Plate-Loaded Lying Chest Press|Plate-Loaded Machine T-Bar Row|Platform Tilt Push-Up|Posterior Tibialis Stretch|Power Clean from Blocks|Power Skip|Power Snatch from Blocks|Power Stairs|Pronated-Grip Dumbbell Triceps Extension|Prone Lateral Raise|Prone Manual Hamstring|Prone Plate Neck Resistance|Prone Quad Stretch|Prone W Hold|Prone W-Raise|Prowler Sprint|Push-Up Position Hand Tap Test|Push-Up Tunnel|Pyramid|Pyramid Climb|Quadruped Quad Stretch|Quadruped Weight-Bearing Wrist Extension|Quick Leap|Rack Delivery|Rack Pull with Bands|Ramp Rollout|Rapid-Fire Jumps (2 Counts)|Reactive 4 Cone Drill|Rear Leg Raise|Repeated Box Jump|Resisted Bear Crawl|Resisted Push-Up|Return Push from Stance|Reverse Band Bench Press|Reverse Band Box Squat|Reverse Band Deadlift|Reverse Band Power Squat|Reverse Band Sumo Deadlift|Reverse Bear Crawl|Reverse Fly with External Rotation|Reverse Hack Squat|Reverse Lunge with Wave|Reverse Pedal|Reverse Plate Curl|Reverse-Grip Incline Push-Up|Rickshaw Carry|Rickshaw Deadlift|Rings Archer Push-Up|Rings Single-Arm Hang|River Dance|Rocky Pull-Up/Pulldown|Rolling Hills|Romanian Deadlift Hamstring Sweeps|Round the World Shoulder Stretch|Runner's 5|Runner's Stretch|Sandbag Bent-Over Row|Sandbag Burpee|Sandbag Clean|Sandbag Clean and Press|Sandbag Deadlift|Sandbag Floor Press|Sandbag Get-Up|Sandbag Glute Bridge|Sandbag High Pull|Sandbag Load|Sandbag Overhead Press|Sandbag Plank Drag|Sandbag Run|Sandbag Russian Twist|Sandbag Shouldering|Sandbag Step-Up|Seated Anterior/Posterior Pelvic Tilt|Seated Band Hamstring Curl|Seated Barbell Twist|Seated Bent-Over Rear Delt Raise|Seated Bent-Over Single-Arm Dumbbell Triceps Extension|Seated Bent-Over Two-Arm Dumbbell Triceps Extension|Seated Biceps|Seated Box Jump|Seated Cable Crunch|Seated Cable Decline Press|Seated Cable Rope Face Pull|Seated Cable Shoulder Press|Seated Calf Stretch|Seated Chin Tuck / Neck Retraction|Seated Close-Grip Concentration Barbell Curl|Seated Dumbbell Rear Delt Fly|Seated Dumbbell Upright Row into Press|Seated Front Deltoid|Seated Head Harness Neck Resistance|Seated Hip Internal/External Rotation ROM|Seated Knee Extension|Seated Lateral Neck Hold|Seated Leg Press (Moving Plate)|Seated Leg Press (Sliding Seat)|Seated Loop-Band Hip Abduction|Seated Machine Lateral Raise (Upper-Arm Pads)|Seated Machine Lateral Raise with Elbow Pads|Seated Medicine Ball Throw|Seated Rainbows|Seated Scapular Retraction|Seated Slam|Seated Thoracic Rotation ROM|Seated Triceps Press|Selectorized Torso Rotation Machine|Shoulder Blade Squeezes|Shoulder-Height Cable Rear Delt Crossover|Side Hop-Sprint|Side Laterals to Front Raise|Side Plank Lateral Raise|Side Plank Oblique Crunch|Side Push-Up|Side Standing Long Jump|Side Swing|Side to Side|Side to Side Box Shuffle|Side to Side Chins|Side to Side Punch|Side to Side Push-Up|Side to Side Wave|Side Traverse|Side Wrist Pull|Side-Lying External Rotation Endurance Test|Side-Lying Floor Stretch|Side-Lying Groin Stretch|Side-Lying Neck Endurance Test|Single Chest Push|Single Dumbbell Raise|Single-Arm Against Wall|Single-Arm Cable Bayesian Curl|Single-Arm Dead Ball Slam|Single-Arm Dumbbell Suitcase Walking Lunge|Single-Arm Hammer Strength High Row|Single-Arm Hammer Strength Iso-Lateral Row|Single-Arm Hang|Single-Arm Hang – Bar|Single-Arm High-Pulley Cable Side Bends|Single-Arm Incline Lateral Raise|Single-Arm Kettlebell Split Snatch|Single-Arm Medicine Ball Slam|Single-Arm Open Palm Kettlebell Clean|Single-Arm Overhead Dumbbell Contralateral Step-Up|Single-Arm Plank Wave|Single-Arm Pronated Dumbbell Triceps Extension|Single-Arm Reverse Pec Deck|Single-Arm Rollout|Single-Arm Side Deadlift|Single-Arm Supinated Dumbbell Triceps Extension|Single-Cone Sprint Drill|Single-Hand Plate Pinch|Single-Hand Plate Wrist Curl|Single-Leg Barbell Squat|Single-Leg Bound|Single-Leg Box Jump|Single-Leg Butt Kick|Single-Leg Calf Raise Leg Press Machine|Single-Leg Drill (Left)|Single-Leg Drill (Right)|Single-Leg Hop Progression|Single-Leg L-Sit|Single-Leg Lateral Hop|Single-Leg Long-Lever Hamstring Bridge|Single-Leg Lying Heel Slide|Single-Leg Partner Push-Overs|Single-Leg Prone Hip Extension|Single-Leg Push-off|Single-Leg Romanian Deadlift Jump|Single-Leg Stride Jump|Single-Leg Tuck-Up|Single-Leg V-Up|Sit-Up and Press|Sit-Up Hold|Sit-Up Punch|Skating|Skier Jump|SkiErg Alternating Arms|Skin the Cat|Slalom Run|Slalom Skiers|Sled Drag - Harness|Sled Forward Drag with Press|Sled Overhead Backward Walk|Sled Overhead Triceps Extension|Sled Reverse Fly|Sled Row|Slider Alligator Walk|Slider Archer Push-Up|Slider Arm Circles|Slider Arm Fly|Slider Burpees|Slider Corkscrew|Slider Curtsy Lunge|Slider Lateral Lunge|Slider Push-Up Reach|Slider Reverse Lunge|Slider Side Plank Tuck|Slider Spider Crawls|Slider V-Sit Tuck|Smith Machine Chair Squat|Smith Machine Haney Row|Smith Machine Hip Raise|Smith Machine Incline Shoulder Raise|Smith Machine Leg Press|Smith Machine Pistol Squat|Smith Machine Reverse Calf Raise|Snake Drill|Snake Move|Snakes|Snap-Down Landing|Speed Band Overhead Triceps|Speed Squat|Spell Caster|Sphinx Push-Up|Spider Crawl|Spiderman Push-Up|Spiderman Stretch|Spinal Stretch|Spinning Back Kick|Spiral Whips|Split Clean|Split Snatch|Square Box Drill|Squat Kick|Squat Machine Good Morning|Squat to Calf Raise|Squat with Bands|Squat with Chains|Squat with Plate Movers|Squatted Calf Raise|Stability Ball Feet-Elevated Oblique Crunch|Stability Ball Hip Bridge|Standing Arnold Press (Cable/Band)|Standing Biceps Stretch|Standing Bicycle Crunch|Standing Bradford Press|Standing Clamshell|Standing Concentration Curl|Standing Elevated Quad Stretch|Standing Glute Squeezes|Standing Hip Flexors|Standing Leg Curl Machine|Standing Oblique Crunch|Standing Olympic Plate Hand Squeeze|Standing Pelvic Tilt|Standing Single-Arm Dumbbell Incline Bench Curl|Standing Towel Triceps Extension|Star Crunch|Step Touch|Step-Down|Step-Down to Balance|Step-Edge Pelvic Drop and Hip Hike|Stick Shoulder Pass-Through|Stomach Vacuum|Stop-and-Go Drill|Straddle L-Sit|Straight Bar Bench Mid Row|Straight Raises on Incline Bench|Straight-Bar Dip|Straight-Leg Hip Thrust Hold|Stride Jump Crossover|Suicide Runs|Sumo Deadlift with Bands|Sumo Deadlift with Chains|Superman Punch|Supine Chest Throw|Supine Dumbbell Curl|Supine Plate Neck Resistance|Supine Push-Up|Supine Shoulder Flexion (Overhead to Floor)|Supine Single-Arm Overhead Throw|Supine T Chest Opener|Supine Two-Arm Overhead Throw|Supported Single-Leg Hip Airplane|Suspended Reverse Crunch|Suspension Assisted Hip Hinge|Suspension Assisted Jump Squat|Suspension Assisted Lateral Lunge|Suspension Assisted Reverse Lunge|Suspension Assisted Single-Leg Hinge|Suspension Atomic Push-Up|Suspension Burpee|Suspension Chest Press|Suspension Chest Stretch|Suspension Clock Press|Suspension Crossing Balance Lunge|Suspension Hamstring Stretch|Suspension Hip Press|Suspension I Raise|Suspension Inverted Biceps Curl|Suspension Inverted Shoulder Press|Suspension Kneeling Triceps Extension|Suspension Power Pull|Suspension Resisted Rotation|Suspension Reverse Biceps Curl|Suspension Shoulder Scarecrow|Suspension Side Plank|Suspension Single-Arm Biceps Curl|Suspension Single-Arm Chest Press|Suspension Single-Arm Row|Suspension Single-Leg Chest Press|Suspension Split Fly|Suspension Sprinter Start|Suspension Squat Row|Suspension T Fly|Suspension Triceps Press|Suspension W Fly|Suspension Y Fly|Suspension Y Raise|Swim Kick Drill|Swim Pull Drill|Swim Sprint Intervals|Swing Lunge|Switch Kick|T-Bar Stiff-Leg Deadlift|T-Drill|Tabata Protocol (20s/10s)|Table Inverted Row|Tactical Lunge|Tap Backs|The Straddle|Thoracic Extension over Foam Roller|Thoracic Rotations|Tibialis Raise Machine|Torso Rotation|Total Shoulder Rotation ROM Test|Towel Doorframe Row|Towel Hang|Towel Isometric Curl|Towel Pull-Up|Towel Row|Towel Wring|Trail Running/Walking|Triathlon Aero Position|Triple Hop for Distance|Tuck Planche|Two-Foot Run (2-ins)|Two-Hand Band Hold (Rein Simulation)|Typewriter Pull-Up|Tyre Bear Hug Squat|Tyre Box Jump|Tyre Box Squat|Tyre Bulgarian Split Squat|Tyre Burpee Jump|Tyre Decline Push-Up|Tyre Elevated Glute Bridge|Tyre Incline Push-Up|Tyre Military Press|Tyre Pop Squat|Tyre Squat Press|Tyre Step-Up|Tyre Triceps Dip|Upper Back-Leg Grab|Upper Body Freeze|V-Rollout|V-Squat Machine|VersaClimber|Vertical Swing|W-Drill|Walking Knee Hugs|Walking Lunge with Twist|Walkout to Push-Up|Wall Ball Relay|Wall Posterior Shoulder Flexibility Test|Wall Walk|Warrior Lunge|Weighted Ball Back Extension|Weighted Ball Side Bend|Weighted Jump Squat|Weighted Sit-Up with Bands|Wheelbarrow Push-Up|Wheelbarrow Walk|Wide-Grip Rear Pull-Up|Wide-Stance Stiff Legs|Windmills|Wrist Circles|Wrist Rotations with Straight Bar|X-Drill|Y-Drill|Yoke Walk|Zig-Zag Sprint|Zottman Preacher Curl`
const LADDERS=[{"name":"Push-up","steps":["Wall Push-Up","Incline Push-Up","Knee Push-Up","Push-Up","Diamond Push-Up","Decline Push-Up","Archer Push-Up","Single-Arm Push-Up"],"at":12},
 {"name":"Pull-up","steps":["Dead Hang","Scapular Pull-Up","Band Assisted Pull-Up","Negative Pull-Up","Chin-Up","Pull-Up","Weighted Pull-Up","Archer Pull-Up","Single-Arm Chin-Up"],"at":8},
 {"name":"Bodyweight row","steps":["Band Row","Suspension Row","Inverted Row","Feet Elevated Inverted Row"],"at":12},
 {"name":"Dip","steps":["Assisted Dip","Negative Dip","Dip","Weighted Dip","Ring Dip"],"at":10},
 {"name":"Handstand push-up","steps":["Pike Push-Up","Elevated Pike Push-Up","Wall Handstand Hold","Wall Handstand Push-Up","Handstand Push-Up"],"at":8},
 {"name":"Single-leg squat","steps":["Chair Squat","Bodyweight Squat","Split Squat","Bulgarian Split Squat","Assisted Pistol Squat","Pistol Squat"],"at":12},
 {"name":"Barbell squat","steps":["Dumbbell Goblet Squat","Barbell Back Squat","Barbell Front Squat"],"at":10},
 {"name":"Lunge","steps":["Reverse Lunge","Lunge","Walking Lunge","Dumbbell Walking Lunge","Jump Lunge"],"at":12},
 {"name":"Deadlift","steps":["Hip Hinge Drill","Kettlebell Deadlift","Dumbbell Romanian Deadlift","Barbell Romanian Deadlift","Barbell Deadlift"],"at":10},
 {"name":"Hip thrust","steps":["Glute Bridge","Single-Leg Glute Bridge","Hip Thrust","Single-Leg Hip Thrust","Barbell Hip Thrust"],"at":12},
 {"name":"Nordic curl","steps":["Stability Ball Hamstring Curl","Slider Hamstring Curl","Eccentric Nordic (Assisted)","Nordic Hamstring Curl"],"at":8},
 {"name":"Calf raise","steps":["Calf Raise","Single-Leg Calf Raise","Dumbbell Single-Leg Calf Raise"],"at":15},
 {"name":"Plank","steps":["Knee Plank","Plank","RKC Plank","Body Saw","Stability Ball Rollout","Ab Wheel Rollout"],"at":10},
 {"name":"Side plank","steps":["Knee Side Plank","Side Plank","Side Plank Leg Raise","Copenhagen Plank"],"at":10},
 {"name":"Leg raise","steps":["Reverse Crunch","Lying Leg Raise","Hanging Knee Raise","Hanging Leg Raise","Toes-to-Bar"],"at":12},
 {"name":"Hollow body","steps":["Dead Bug","Hollow Body Hold","Hollow Body Rock","V-Up"],"at":12},
 {"name":"Front lever","steps":["Tuck Front Lever","Front Lever Raise"],"at":8},
 {"name":"Kettlebell","steps":["Kettlebell Swing","Single-Arm Kettlebell Swing","Kettlebell Clean","Kettlebell Snatch"],"at":10},
 {"name":"Clean","steps":["Clean Pull","Hang Power Clean","Power Clean","Clean","Clean and Jerk"],"at":5},
 {"name":"Snatch","steps":["Snatch Pull","Hang Power Snatch","Power Snatch","Snatch"],"at":5},
 {"name":"Jump","steps":["Jump Squat","Box Jump","Depth Jump Leap"],"at":8},
 {"name":"Running","steps":["Walking","Fast Walking","Jogging","Running","Running Intervals"],"at":30}]
