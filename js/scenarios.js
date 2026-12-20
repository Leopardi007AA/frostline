/* ============================================================
   FROSTLINE · SURVIVE MODULE · SCENARIOS (ROLE C)
   ------------------------------------------------------------
   Contents: stories, questions, answers, explanations and
   the expert tips ("What the experts say") for every mission.

   RULES FOR EDITING (read before you type):
   1. All texts are wrapped in single quotes ' ... '.
      NEVER put an apostrophe ( ' ) inside a text.
      Write: do not / cannot / it is / you are / 100 degrees
      Not:  don't / can't / it's / you're
   2. Each step has exactly 3 answers. "correct" is the
      position of the right answer: 0, 1 or 2.
   3. Every text here was checked against CDC, Ready.gov and
      American Red Cross pages (list in docs/FONTI_C.md).
   ============================================================ */

window.FROSTLINE_SCENARIOS = [

  /* ---------------------------------------------- MISSION 1
     Personal story (role C, step 9): Dolomites, Italy. */
  {
    id: 'blizzard',
    title: 'Stranded in a Blizzard',
    place: 'Dolomites · mountain road',
    icon: 'car',
    feelsLike: -15,
    intro: [
      'You are driving home from a ski day in the Dolomites.',
      'On the way down, the road disappears under the snow. The car slides, spins and stops in a snow bank.',
      'The engine still starts. Nobody knows where you are. The night is long.'
    ],
    steps: [
      {
        q: 'The car is stuck and the snow is falling harder. What do you do first?',
        answers: [
          'Start walking downhill to find a village.',
          'Stay in the car. It is your shelter.',
          'Push the car with all your strength.'
        ],
        correct: 1,
        why: 'Your car blocks the wind and keeps some heat. Stay inside and wait for help. Only leave if you can clearly see help close by. Pushing hard in deep snow can hurt your heart.',
        source: 'American Red Cross'
      },
      {
        q: 'The battery is low, but the engine still starts. How do you use it?',
        answers: [
          'Leave the engine running all night so it stays warm.',
          'Run it about 10 minutes each hour and keep the exhaust pipe free of snow.',
          'Run the engine with every window shut tight.'
        ],
        correct: 1,
        why: 'About ten minutes of engine each hour is enough for short bursts of heat. Open a downwind window a little for fresh air. Check that snow does not block the exhaust pipe: fumes can come inside the car.',
        source: 'American Red Cross'
      },
      {
        q: 'No snowplow is coming. How do you make sure someone finds you?',
        answers: [
          'Flash the headlights and play loud music.',
          'Tie a bright red cloth to the antenna, keep the inside light on and call emergency services.',
          'Leave the car and walk toward the valley.'
        ],
        correct: 1,
        why: 'A bright cloth on the antenna is easy to see. The inside light shows that someone is in the car. Call emergency services (112 in Europe, 911 in the US) and say exactly where you are.',
        source: 'American Red Cross'
      }
    ],
    experts: [
      { text: 'Stay in the car and wait for help. Only leave if help is visible within 100 yards (91 m).', source: 'American Red Cross, Winter Storm Safety' },
      { text: 'Run the engine about 10 minutes each hour, keep the exhaust pipe clear of snow and open a downwind window a little.', source: 'American Red Cross, Winter Storm Safety' },
      { text: 'Hang a brightly colored cloth on the antenna and leave the inside light on when the engine runs.', source: 'American Red Cross, Winter Storm Safety' },
      { text: 'Avoid overexertion: pushing a car or shoveling snow can bring on a heart attack.', source: 'Ready.gov, Winter Weather' }
    ]
  },

  /* ---------------------------------------------- MISSION 2 */
  {
    id: 'blackout',
    title: 'Blackout at -20 C',
    place: 'Home · power cut in the night',
    icon: 'house',
    feelsLike: -20,
    intro: [
      'The power goes out at home on the coldest night of the year.',
      'Outside it is -20 C and the radiators go cold. Your phone shows a low battery.',
      'Your uncle is asleep upstairs. He is over 70.'
    ],
    steps: [
      {
        q: 'A neighbor lends you a portable generator. Where do you put it?',
        answers: [
          'In the garage, with the garage door open.',
          'Outside, at least 20 feet (6 m) from windows, doors and vents.',
          'In the kitchen, so you can keep an eye on it.'
        ],
        correct: 1,
        why: 'Generator fumes contain carbon monoxide (CO). CO has no color and no smell, and a garage is still a closed space. The only safe place is outdoors, far from windows, doors and vents.',
        source: 'Ready.gov'
      },
      {
        q: 'The living room is still cold. How do you try to heat it?',
        answers: [
          'Turn on the gas oven and leave the oven door open.',
          'Light ten candles in the middle of the room.',
          'Wear layers and a hat, drink warm drinks and use a flashlight instead of candles.'
        ],
        correct: 2,
        why: 'Never heat a home with a gas stove or oven. Candles are a fire risk, so battery lights are safer. Layers keep your body heat in, and warm drinks help, but avoid alcohol and too much caffeine.',
        source: 'Ready.gov · American Red Cross'
      },
      {
        q: 'Later, your uncle says he has a headache, he feels dizzy and wants to sleep. What do you do?',
        answers: [
          'Let him sleep. He will feel better in the morning.',
          'Get everyone to fresh air right away and call 112 (911 in the US).',
          'Give him a glass of wine to warm him up.'
        ],
        correct: 1,
        why: 'Headache, dizziness and weakness can be signs of CO poisoning. Do not wait: get fresh air right away and call for help. Alcohol makes the body lose heat faster.',
        source: 'American Red Cross'
      }
    ],
    experts: [
      { text: 'Never use a generator, grill or camp stove inside a home, garage, basement or partly enclosed area.', source: 'American Red Cross, Safe generator use' },
      { text: 'Use generators outdoors, at least 20 feet away from windows, doors and attached garages.', source: 'Ready.gov, Winter Weather' },
      { text: 'Never heat your home with a gas stovetop or oven.', source: 'Ready.gov, Winter Weather' },
      { text: 'Avoid candles because of the fire risk. Use battery-powered lights and flashlights.', source: 'American Red Cross, Winter Storm Safety' },
      { text: 'Drink plenty of warm fluids but avoid caffeine and alcohol.', source: 'American Red Cross, Winter Storm Safety' }
    ]
  },

  /* ---------------------------------------------- MISSION 3 */
  {
    id: 'mountain',
    title: 'Mountain Rescue',
    place: 'Alpine trail · a storm rolls in',
    icon: 'mountain',
    feelsLike: -12,
    intro: [
      'You are hiking in the mountains with your friend Luca.',
      'A storm surprises you. Luca slips into a stream and now his clothes are wet.',
      'He is confused, his words come out slurred, and he wants to lie down in the snow.'
    ],
    steps: [
      {
        q: 'Luca is cold, wet and confused. What is the first thing you do?',
        answers: [
          'Make him walk fast to warm up.',
          'Move him out of the wind, take off his wet clothes and dry him.',
          'Give him a big glass of wine to warm him.'
        ],
        correct: 1,
        why: 'This looks like hypothermia, and it is a medical emergency. Get him out of the wind, remove wet clothing and dry him. Handle him gently: do not make him walk far.',
        source: 'CDC'
      },
      {
        q: 'How do you warm him?',
        answers: [
          'Warm the middle of his body first: chest, neck and head, under dry blankets.',
          'Put his cold hands and feet in hot water.',
          'Rub his arms and legs hard to get the blood moving.'
        ],
        correct: 0,
        why: 'Warm the center of the body first, using dry blankets or your own body heat under loose layers. Do not warm him too fast, for example in hot water, and handle him gently.',
        source: 'CDC · American Red Cross'
      },
      {
        q: 'You have a thermos of warm sweet tea and a phone with low signal. What now?',
        answers: [
          'Make him walk down to the valley to get warm.',
          'Wait until morning before calling anyone.',
          'Call emergency services, share your location and give him a little warm tea because he is awake.'
        ],
        correct: 2,
        why: 'A body temperature below 35 C (95 F) is an emergency. Warm drinks can help if the person is awake. Never give drinks to someone who is unconscious. Get medical help as soon as possible.',
        source: 'CDC'
      }
    ],
    experts: [
      { text: 'Signs: shivering, exhaustion, confusion, fumbling hands, memory loss, slurred speech, drowsiness.', source: 'CDC, Preventing Hypothermia' },
      { text: 'A body temperature below 95 F (35 C) is an emergency. Get medical attention immediately.', source: 'CDC · Ready.gov' },
      { text: 'Get the person into a warm room, remove wet clothing and warm the center of the body: chest, neck, head and groin.', source: 'CDC, Preventing Hypothermia' },
      { text: 'Warm drinks can help, but no alcohol, and never give drinks to an unconscious person.', source: 'CDC, Preventing Hypothermia' },
      { text: 'Warm the core first, not the hands and feet. Do not warm the person too fast.', source: 'American Red Cross, Hypothermia and Frostbite' }
    ]
  },

  /* ---------------------------------------------- MISSION 4
     Frostbite (the optional 4th mission, already included) */
  {
    id: 'frostbite',
    title: 'Frostbite on the Lift',
    place: 'Ski lift · -25 C and strong wind',
    icon: 'snow',
    feelsLike: -25,
    intro: [
      'You are on a ski lift in the Dolomites. It is -25 C and the wind is strong.',
      'There is a small hole in your glove, and you did not notice it this morning.',
      'After twenty minutes your fingers feel numb and look white.'
    ],
    steps: [
      {
        q: 'Your fingers are white and numb. What do you do first?',
        answers: [
          'Keep skiing to the next lift. It is only 10 minutes.',
          'Get inside a warm room as soon as possible.',
          'Rub your hands hard on your jacket.'
        ],
        correct: 1,
        why: 'Numb, white or waxy skin can be frostbite. Frozen skin is numb, so you may not feel the damage. Get out of the cold first.',
        source: 'CDC'
      },
      {
        q: 'Inside the mountain lodge, what do you do with your fingers?',
        answers: [
          'Warm them slowly in warm (not hot) water, comfortable to the touch.',
          'Hold them against the hot radiator to warm them fast.',
          'Rub them with snow from outside.'
        ],
        correct: 0,
        why: 'Use warm, not hot, water. Numb skin can burn easily, so no radiator, stove, heating pad or heat lamp. Do not rub the area with snow or massage it.',
        source: 'CDC'
      },
      {
        q: 'Your fingers start to hurt and turn red. A friend says you can go back out. What now?',
        answers: [
          'Go back out. The pain means it is fixed.',
          'Break the small blister that appeared.',
          'Stay inside, handle your fingers gently and get medical help.'
        ],
        correct: 2,
        why: 'Pain and redness are normal while the skin warms. Do not let the area freeze again, handle it gently and do not break blisters. Frostbite should be checked by a health care provider.',
        source: 'CDC · American Red Cross'
      }
    ],
    experts: [
      { text: 'Signs: redness or pain, white or grayish-yellow skin, firm or waxy skin, numbness.', source: 'CDC, Preventing Frostbite' },
      { text: 'Get into a warm room, then warm the area in warm (not hot) water or with body heat.', source: 'CDC, Preventing Frostbite' },
      { text: 'Do not rub the frostbitten area with snow or massage it.', source: 'CDC, Preventing Frostbite' },
      { text: 'Do not use a heating pad, heat lamp, stove, fireplace or radiator. Numb skin can easily burn.', source: 'CDC, Preventing Frostbite' },
      { text: 'Never rub the area, do not break blisters and do not let it freeze again.', source: 'American Red Cross, Hypothermia and Frostbite' }
    ]
  },

  /* ADD NEW SCENARIOS */
];
