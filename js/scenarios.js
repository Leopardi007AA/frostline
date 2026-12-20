/* FROSTLINE - scenario content (owner: C).
   Each scenario has steps. Each step has options; exactly ONE option per step has ok:true.
   Keep every quote, comma and bracket exactly as in the examples. */
window.FrostScenarios = [
  {
    id: 'car', icon: '\uD83D\uDE97', title: 'Stranded in a blizzard',
    tagline: 'Your car is off the road and the snow keeps falling.',
    intro: 'Your car slid off a rural road. It is -12 C, snow is falling hard, and no house is in sight. Your phone has 1 bar and 40% battery.',
    steps: [
      { q: 'What is your very first move?', options: [
        { t: 'Stay in the car, switch on the hazard lights and call emergency services', ok: true, why: 'Your car is a shelter and is far easier for rescuers to find than a person on foot.' },
        { t: 'Start walking toward the nearest town', ok: false, why: 'In a whiteout you can lose your direction within minutes, and exposure sets in fast. Leaving the car is very dangerous.' },
        { t: 'Post on social media and wait for replies', ok: false, why: 'A post cannot give rescuers your exact location. A call to emergency services can.' }
      ] },
      { q: 'Your phone is at 40%. How do you save battery?', options: [
        { t: 'Call once, share your exact location, then use battery saver and keep the phone inside your jacket', ok: true, why: 'Cold drains batteries quickly. Body heat keeps the phone alive and short calls save power.' },
        { t: 'Keep the screen on and watch videos to stay calm', ok: false, why: 'Video drains the battery fast. You may need the phone later when rescuers call back.' },
        { t: 'Leave the phone in the cold glove box so you do not waste it', ok: false, why: 'Batteries lose power much faster in the cold. Keep the phone warm, close to your body.' }
      ] },
      { q: 'You are getting cold. How do you use the engine for heat?', options: [
        { t: 'Run it about 10 minutes every hour, with a window slightly open and the exhaust pipe clear of snow', ok: true, why: 'This saves fuel and lets fresh air in. A blocked exhaust pipe can fill the car with carbon monoxide.' },
        { t: 'Use a camping stove inside the car for quick heat', ok: false, why: 'Burning fuel in a closed car makes carbon monoxide, a deadly gas you cannot see or smell.' },
        { t: 'Run the engine all night with every window sealed', ok: false, why: 'Sealed windows and snow around the exhaust pipe can lead to carbon monoxide poisoning.' }
      ] },
      { q: 'Night falls. What is the smartest plan with your friend?', options: [
        { t: 'Take turns staying awake, move your arms and legs, huddle together and drink fluids', ok: true, why: 'Staying alert lets you notice danger and answer rescuers. Gentle movement and shared warmth help.' },
        { t: 'Both of you sleep deeply to save energy', ok: false, why: 'If everyone sleeps, nobody can watch the engine, the cold or the arrival of rescuers.' },
        { t: 'Shovel snow around the car for an hour to warm up', ok: false, why: 'Heavy effort makes you sweat. Wet clothes then chill you faster, and shoveling can strain the heart.' }
      ] }
    ],
    lessons: [
      'Stay with your vehicle: it shelters you and makes you easier to find.',
      'Call emergency services once, give your exact location, and save battery.',
      'Run the engine only about 10 minutes per hour and keep the exhaust pipe clear (carbon monoxide).',
      'Tie a bright cloth to the antenna so rescuers can see the car.',
      'Take turns staying awake, keep moving gently, and avoid heavy effort that makes you sweat.'
    ]
  },
  {
    id: 'blackout', icon: '\uD83C\uDFE0', title: 'Blackout at -20 C',
    tagline: 'The grid is down and the cold is moving in.',
    intro: 'A storm took down the power grid. Your heating is off, the apartment is cooling, and the forecast says two more days of deep cold.',
    steps: [
      { q: 'Where do you stay?', options: [
        { t: 'In one small interior room, with doors closed and blankets hung over windows and doorways', ok: true, why: 'A small room is easier to keep warm with body heat, and blankets block drafts.' },
        { t: 'In the biggest room so everyone has space', ok: false, why: 'A big room loses heat quickly. Smaller is warmer.' },
        { t: 'Spread out in different rooms to keep moving', ok: false, why: 'You lose shared body heat and nobody can notice if someone gets too cold.' }
      ] },
      { q: 'You want more heat. What is the safest option?', options: [
        { t: 'Wear layers and a hat, share blankets and sleeping bags, and stay together', ok: true, why: 'Layers trap warm air and cost nothing. This method creates no dangerous fumes.' },
        { t: 'Turn on the gas oven and leave the door open', ok: false, why: 'Ovens are not made for heating. They can release carbon monoxide and start fires.' },
        { t: 'Bring the barbecue grill indoors', ok: false, why: 'Grills and camping stoves produce deadly carbon monoxide indoors. Never use them inside.' }
      ] },
      { q: 'Pipes could freeze. What do you do?', options: [
        { t: 'Open the cabinets under sinks, let taps drip slightly, and find the main water shut-off', ok: true, why: 'Moving water and warmer air around pipes help prevent freezing. Knowing the shut-off limits damage if a pipe bursts.' },
        { t: 'Close every tap tightly so nothing moves', ok: false, why: 'Still water freezes faster. A slight drip helps.' },
        { t: 'Thaw a frozen pipe with a blowtorch', ok: false, why: 'Open flames cause fires and can burst the pipe. Use gentle warmth, such as a hair dryer, away from water.' }
      ] },
      { q: 'An elderly neighbor lives alone upstairs. What do you do?', options: [
        { t: 'Check on them safely, offer your warm room, and call emergency services if they seem confused or very cold', ok: true, why: 'Older people get dangerously cold faster. Confusion can be a sign of hypothermia.' },
        { t: 'Assume they are fine, because they would call if they needed help', ok: false, why: 'Many people do not ask for help. A quick check can save a life.' },
        { t: 'Tell them to run their gas stove all night for heat', ok: false, why: 'This risks carbon monoxide poisoning and fire.' }
      ] }
    ],
    lessons: [
      'Heat one small room and block drafts with blankets.',
      'Never use ovens, grills, camp stoves or generators indoors: carbon monoxide kills.',
      'Layers, hats and shared body heat are the safest heat source.',
      'Protect pipes: open cabinets, drip taps, know your water shut-off.',
      'Check on elderly or vulnerable neighbors, because cold is most dangerous for them.'
    ]
  },
  {
    id: 'hypo', icon: '\uD83C\uDFD4\uFE0F', title: 'Mountain rescue',
    tagline: 'Your hiking buddy is shaking and confused.',
    intro: 'Your friend slows down, shivers hard, stumbles and mumbles. Snow starts to fall and the car is 40 minutes away.',
    steps: [
      { q: 'What do you do first?', options: [
        { t: 'Stop hiking, get out of the wind and call emergency services', ok: true, why: 'These are signs of hypothermia. Stop further heat loss and get help on the way.' },
        { t: 'Keep walking fast so exercise warms them up', ok: false, why: 'A hypothermic person is already exhausted. Pushing on drains energy and heat.' },
        { t: 'Give them a sip of alcohol to warm up', ok: false, why: 'Alcohol makes the body lose heat faster and clouds judgment.' }
      ] },
      { q: 'Their jacket and gloves are soaked. Now what?', options: [
        { t: 'Replace wet clothing with dry layers and insulate them from the ground with a backpack or mat', ok: true, why: 'Wet clothing pulls heat out of the body, and the cold ground steals more.' },
        { t: 'Leave the wet clothes on and add one dry jacket over them', ok: false, why: 'Wet layers keep draining heat even under a dry jacket.' },
        { t: 'Rub their arms and legs hard to restore circulation', ok: false, why: 'Rough rubbing can harm cold skin and does not warm the core. Handle them gently.' }
      ] },
      { q: 'How do you rewarm them?', options: [
        { t: 'Slowly: warm (not hot) packs wrapped in cloth on chest, neck and armpits, with blankets all around', ok: true, why: 'Warming the core first is safest. Heat packs must be wrapped to avoid burns.' },
        { t: 'Put them under a very hot shower right away', ok: false, why: 'Sudden strong heat is dangerous for a very cold body, and they may not be able to stand.' },
        { t: 'Massage their legs and warm their hands and feet first', ok: false, why: 'Warming limbs first can push cold blood back to the heart. Warm the core.' }
      ] },
      { q: 'They stop shivering and get very drowsy. What now?', options: [
        { t: 'Treat it as severe: keep them lying flat and still, handle them gently, watch their breathing and keep the emergency call going', ok: true, why: 'Shivering that stops can mean the body is losing the fight. This is an emergency.' },
        { t: 'Good news, the shivering stopped so they are warming up', ok: false, why: 'Stopped shivering plus drowsiness is a danger sign, not an improvement.' },
        { t: 'Make them stand and walk to the car', ok: false, why: 'Movement can strain a severely cold heart. Wait for rescuers.' }
      ] }
    ],
    lessons: [
      'Shivering, stumbling, slurred speech and confusion are hypothermia warning signs.',
      'Shelter from wind and call for help early.',
      'Swap wet clothes for dry ones, insulate from the ground, handle gently.',
      'Warm the core slowly and never with alcohol, rubbing or very hot water.',
      'When shivering stops and drowsiness starts, it is an emergency: call and keep the person flat.'
    ]
  }
  /* ADD NEW SCENARIOS ABOVE THIS LINE (the scenario before this line must end with a comma) */
];
