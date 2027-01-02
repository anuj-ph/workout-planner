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
Cable Upright Row|Cable Rope Upright Row
Cable V-Bar Pushdown|V-Bar Triceps Pushdown
Calf Machine Shrug|Standing Calf Machine Shrug
Dumbbell Calf Raise|Calf Raise on a Dumbbell|Standing Dumbbell Calf Raise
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
Glute Bridge|Bent-Knee Hip Raise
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
Power Snatch|Barbell Power Snatch
Pallof Press|Cable Pallof Press`
const COMMON_RAW=`Barbell Bench Press|Dumbbell Bench Press|Barbell Incline Bench Press|Dumbbell Incline Bench Press|Decline Barbell Bench Press|Machine Chest Press|Incline Machine Chest Press|Smith Machine Bench Press|Smith Machine Incline Bench Press|Cable Standing Chest Fly|Cable Crossover|Low-to-High Cable Fly|High-to-Low Cable Fly|Dumbbell Chest Fly|Incline Dumbbell Fly|Pec Deck|Cable Chest Press|Band Chest Press|Push-Up|Incline Push-Up|Knee Push-Up|Decline Push-Up|Wide Push-Up|Wall Push-Up|Archer Push-Up|Single-Arm Push-Up|Chest Dip|Dumbbell Floor Press|Barbell Floor Press|Suspended Push-Up|Plyo Push-Up|Landmine Press|Push-Up Plus|Pull-Up|Chin-Up|Neutral-Grip Pull-Up|Wide-Grip Pull-Up|Band Assisted Pull-Up|Machine Assisted Pull-Up|Negative Pull-Up|Weighted Pull-Up|Archer Pull-Up|Single-Arm Chin-Up|Scapular Pull-Up|Lat Pulldown|Wide-Grip Lat Pulldown|Close-Grip Lat Pulldown|Reverse-Grip Lat Pulldown|Neutral-Grip Lat Pulldown|Single-Arm Lat Pulldown|Band Lat Pulldown|Straight-Arm Lat Pulldown|Barbell Row|Pendlay Row|Reverse-Grip Barbell Row|Dumbbell Row|Single-Arm Dumbbell Row|Chest-Supported Dumbbell Row|Seated Cable Row|Wide-Grip Seated Cable Row|Single-Arm Cable Row|Seated Machine Row|Machine High Row|Landmine T-Bar Row|Inverted Row|Suspension Row|Feet Elevated Inverted Row|Band Row|Kettlebell Row|Dumbbell Renegade Row|Barbell Shrug|Dumbbell Shrug|Trap Bar Shrug|Dumbbell Pullover|Back Extension|Reverse Hyperextension|Barbell Good Morning|Barbell Rack Pull|Seal Row|Bodyweight Muscle-Up|Superman|Barbell Overhead Press|Dumbbell Shoulder Press|Seated Dumbbell Press|Barbell Seated Shoulder Press|Machine Shoulder Press|Smith Machine Seated Shoulder Press|Arnold Dumbbell Press|Barbell Push Press|Kettlebell Press|Single-Arm Dumbbell Overhead Press|Band Overhead Press|Dumbbell Lateral Raise|Seated Dumbbell Lateral Raise|Single-Arm Cable Lateral Raise|Machine Lateral Raise|Band Lateral Raise|Dumbbell Front Raise|Front Plate Raise|Cable Front Raise|Dumbbell Rear Delt Fly|Reverse Pec Deck|Cable Rear Delt Fly|Cable Rope Face Pull|Band Pull Apart|Barbell Upright Row|Cable Upright Row|Cable External Rotation|Cable Internal Rotation|Band External Rotation|Dumbbell Cuban Press|Pike Push-Up|Elevated Pike Push-Up|Handstand Hold|Wall Handstand Hold|Wall Handstand Push-Up|Handstand Push-Up|Dumbbell Z Press|Dumbbell Scaption|Barbell Biceps Curl|EZ-Bar Curl|Dumbbell Biceps Curl|Alternating Dumbbell Curl|Incline Dumbbell Curl|Dumbbell Hammer Curl|Cross-Body Hammer Curl|Preacher Curl|Dumbbell Preacher Curl|Machine Biceps Curl|Concentration Curl|Cable Curl|Cable Rope Hammer Curl|Spider Curl|Reverse-Grip Barbell Curl|Zottman Curl|Bayesian Curl|Band Biceps Curl|Kettlebell Biceps Curl|Seated Dumbbell Curl|Cable Rope Pushdown|Triceps Pushdown|Single-Arm Cable Triceps Pushdown|Band Triceps Pushdown|Skull Crusher|EZ-Bar Skull Crusher|Dumbbell Skull Crusher|Overhead Triceps Extension|Cable Rope Overhead Triceps Extension|Single-Arm Dumbbell Triceps Extension|Close-Grip Barbell Bench Press|Dumbbell Kickback|Bench Dip|Dip|Assisted Dip|Negative Dip|Weighted Dip|Ring Dip|Machine Triceps Extension|Triceps Dip Machine|Diamond Push-Up|Close-Grip Push-Up|JM Press|Barbell Back Squat|Barbell Front Squat|Dumbbell Goblet Squat|Bodyweight Squat|Box Squat|Smith Machine Squat|Machine Hack Squat|Overhead Squat|Zercher Squat|Belt Squat|Dumbbell Squat|Jump Squat|Pistol Squat|Assisted Pistol Squat|Wall Sit|Leg Press|Single-Leg Leg Press|Machine Leg Extension|Seated Leg Curl|Lying Leg Curl|Barbell Deadlift|Barbell Romanian Deadlift|Barbell Sumo Deadlift|Trap Bar Deadlift|Barbell Stiff-Leg Deadlift|Dumbbell Romanian Deadlift|Dumbbell Deadlift|Kettlebell Deadlift|Single-Leg Romanian Deadlift|Single-Leg Dumbbell Romanian Deadlift|Barbell Hip Thrust|Hip Thrust|Hip Thrust Machine|Single-Leg Hip Thrust|Glute Bridge|Single-Leg Glute Bridge|Frog Pump|Cable Pull-Through|Cable Kickback|Donkey Kick|Bodyweight Fire Hydrant|Clamshells|Machine Hip Abduction|Machine Hip Adduction|Cable Hip Abduction|Band Lateral Walk|Lunge|Walking Lunge|Dumbbell Walking Lunge|Dumbbell Lunge|Barbell Lunge|Reverse Lunge|Dumbbell Reverse Lunge|Lateral Lunge|Curtsy Lunge|Jump Lunge|Split Squat|Dumbbell Split Squat|Bulgarian Split Squat|Dumbbell Bulgarian Split Squat|Cossack Squat|Step-Up|Dumbbell Step-Up|Nordic Hamstring Curl|Glute-Ham Raise|Stability Ball Hamstring Curl|Slider Hamstring Curl|Sissy Squat|Box Jump|Broad Jump|Hip Hinge Drill|Chair Squat|Calf Raise|Single-Leg Calf Raise|Dumbbell Calf Raise|Barbell Calf Raise|Seated Calf Raise Machine|Machine Calf Raise|Leg Press Calf Raise|Tibialis Raise|Plank|Knee Plank|Side Plank|Knee Side Plank|RKC Plank|Copenhagen Plank|Plank Shoulder Tap|Plank Jack|Crunch|Sit-Up|Decline Sit-Up|Bicycle Crunch|Reverse Crunch|Machine Ab Crunch|Cable Crunch|Lying Leg Raise|Hanging Knee Raise|Hanging Leg Raise|Toes-to-Bar|Captain's Chair Knee Raise|Flutter Kick|Russian Twist|Heel Taps|Mountain Climber|Dead Bug|Bird Dog|Hollow Body Hold|V-Up|Ab Wheel Rollout|Standing Ab Rollout|Body Saw|Stability Ball Crunch|Stability Ball Rollout|Cable Wood Chop|Pallof Press|Dumbbell Side Bend|L-Sit|Dragon Flag|Windshield Wipers|Tuck Front Lever|Front Lever Raise|Landmine Rotation|Kettlebell Swing|Single-Arm Kettlebell Swing|Kettlebell Clean|Kettlebell Snatch|Kettlebell Turkish Get-Up|Kettlebell Thruster|Kettlebell Windmill|Kettlebell Halo|Power Clean|Hang Power Clean|Clean|Clean Pull|Clean and Jerk|Clean and Press|Snatch|Power Snatch|Hang Power Snatch|Snatch Pull|Split Jerk|Push Jerk|Barbell Thruster|Dumbbell Thruster|Wall Ball|Medicine Ball Slam|Sled Push|Sled Pull|Tyre Flips|Bear Crawl|Inchworm|Farmer Carry|Suitcase Carry|Overhead Carry|Burpee|Devil Press|Man Maker|Battle Ropes|Rope Climb|Crab Walk|Barbell Wrist Curl|Reverse Wrist Curl|Dumbbell Wrist Curl|Wrist Roller|Dead Hang|Plate Pinch|Gripper|Neck Flexion|Neck Extension|Lateral Neck Raise|Running|Jogging|Sprints|Hill Sprints|Walking|Fast Walking|Hiking|Rucking|Treadmill Walking|Treadmill Run|Treadmill Incline Walk|Stationary Bike|Spin Bike|Recumbent Bike|Assault Bike|Cycling Intervals|Elliptical Trainer|Rowing Machine|Rowing Intervals|Ski Erg|Stair Climber|Jump Rope|Double Unders|Jumping Jack|High Knees|Butt Kick|Skater Jump|Shadow Boxing|Lateral Shuffle|Shuttle Runs|Freestyle Swim|Breaststroke Swim|Backstroke Swim|Star Jump|Child's Pose|Seated Floor Hamstring Stretch|Calf Stretch Hands Against Wall|Wall Chest Stretch|Doorway Stretch|Overhead Triceps Stretch|Neck Side Stretch|Standing Quad Stretch|Hamstring Stretch|Kneeling Hip Flexor Stretch|Pigeon Stretch|Figure-Four Stretch|Butterfly Stretch|Cat-Camel|Cobra Stretch|Downward Dog|World's Greatest Stretch|Cross-Body Shoulder Stretch|Overhead Lat Stretch|Thread the needle|Lying Spinal Twist|Knees-to-Chest Stretch|Adductor Stretch|90/90 Hip Stretch|Arm Circles|Leg Swing|Hip Circles|Ankle Circles|Wall Slides|Band Shoulder Dislocates|Wrist Flexor Stretch|Wrist Extensor Stretch|Quad Foam Roll|IT Band Foam Roll|Upper Back Foam Roll|Calf Foam Roll|Hamstring Foam Roll|Lat Foam Roll|Quadruped Thoracic Rotation`
const HIDDEN_RAW=`Alternating Foot Step|Bag Tackle and Reset|Circus Bell|Climb Hand Switch|Cluster|De Hover|Lateral in-in-Out-Out|Moving Claw Series|Partner Help Ups|Pass Through / Shoot Through|Pyramid|Pyramid Climb|Rack Delivery|Rolling Hills|Runner's 5|Side to Side|Single-Arm Against Wall|Spell Caster|Tap Backs|Upper Body Freeze|Snake Move|Snakes|The Straddle|Return Push from Stance|Spiral Whips|Tabata Protocol (20s/10s)|Car Drivers|Freestyle Blitz (All-Out)|Single-Leg Drill (Left)|Single-Leg Drill (Right)|Total Shoulder Rotation ROM Test|Elbow Flexion and Extension ROM|Knee Flexion and Extension ROM|Seated Hip Internal/External Rotation ROM|Seated Thoracic Rotation ROM|Side-Lying External Rotation Endurance Test|Side-Lying Neck Endurance Test|Wall Posterior Shoulder Flexibility Test|Push-Up Position Hand Tap Test|Neck Foam Roll|Lower Back Foam Roll|Ground and Pound (Mount)|Double Time|River Dance|No Money`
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
