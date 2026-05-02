const ASCII_LIBRARY = [
  {
    id: "relationships_heart",
    label: "Relationships: Heart",
    tags: ["friend", "friends", "relationship", "love", "bond", "connection", "partner"],
    aliases: ["care", "together", "romance", "support"],
    templates: {
      simple: `
  .-.   .-.
 (   '-'   )
  '._   _.'
      '
`,
      medium: `
   .-''''-.   .-''''-.
 .'  .--.  \\ /  .--.  '.
/   /    \\   V   /    \\   \\
|  |      |     |      |  |
 \\  \\    /  .-.  \\    /  /
  '._'--'__'   '__'--'_.'
        /  LOVE  \\
`,
      detailed: `
        .-''''''-.     .-''''''-.
     .-'  .--.    '-.-'    .--.  '-.
   .'    /    \\              /    \\    '.
  /     |      |            |      |     \\
 ;      |      |            |      |      ;
 |       \\    /    .----.    \\    /       |
 ;        '._'   .'      '.   '._'        ;
  \\              |  BOND   |              /
   '.            '.      .'            .'
     '-.           '----'           .-'
        '--.__                __.--'
               '--------------'
`,
    },
  },
  {
    id: "relationships_hands",
    label: "Relationships: Linked Hands",
    tags: ["friendship", "social", "together", "team", "trust", "support"],
    aliases: ["linked hands", "hold hands", "companionship"],
    templates: {
      simple: `
 o---o   o---o
 |   |---|   |
`,
      medium: `
  o---o       o---o
 /|   |-------|   |\\
/ |   |       |   | \\
  |___|       |___|
`,
      detailed: `
   ___           _________           ___
  /   \\         /         \\         /   \\
 |  O  |=======|  TRUSTED  |=======|  O  |
 |_____|       |   BOND    |       |_____|
  /   \\         \\_________/         /   \\
 /_____\                           /_____\\
`,
    },
  },
  {
    id: "family_house",
    label: "Family: House",
    tags: ["family", "home", "house", "parents", "child", "together", "roots"],
    aliases: ["household", "family time", "at home"],
    templates: {
      simple: `
   /\\
  /  \\
 /____\\
 | [] |
 |____|
`,
      medium: `
      /\\
     /  \\
    /____\\
   /| [] |\\
  /_|____|_\\
    | __ |
    ||  ||
    ||__||
`,
      detailed: `
           /\\
          /  \\        FAMILY
         /----\\
        / |  | \\
       /__|[]|__\\
      |  _  __  |
      | | ||  | |
      | |_| __| |
      |  __|  | |
      | |  |__| |
      |_________|
`,
    },
  },
  {
    id: "family_tree",
    label: "Family: Tree",
    tags: ["family", "tree", "roots", "growth", "lineage", "heritage"],
    aliases: ["family tree", "roots", "ancestry"],
    templates: {
      simple: `
  &&&
 &&&&&
   ||
   ||
`,
      medium: `
    &&&&&&&
  &&&&&&&&&&
 &&&&&&&&&&&&
    ||||||
    ||||||
     ||||
`,
      detailed: `
          &&&&&&&&&&&
      &&&&&&&&&&&&&&&&&
    &&&&&&&&&&&&&&&&&&&&&
      &&&&&&&&&&&&&&&&&
           ||||||||
         __||||||||__
       _/  ||||||||  \\_
      /____||||||||____\\
           ROOTS
`,
    },
  },
  {
    id: "work_briefcase",
    label: "Work: Briefcase",
    tags: ["work", "office", "business", "job", "career", "meeting"],
    aliases: ["briefcase", "professional", "project"],
    templates: {
      simple: `
 ________
| ______ |
||      ||
||______||
|________|
`,
      medium: `
   _____________
  / _________  /|
 /_/_______/ / |
|  _______  |  |
| |_______| |  |
|  _______  |  /
|_|_______|_| /
|___________|/
`,
      detailed: `
      _______________________
     /  _________________   /|
    /  / BUSINESS TASKS /| / |
   /__/________________/ |/  |
  |   ________________   |   |
  |  |  REPORTS      |   |   |
  |  |  DEADLINES    |   |   |
  |  |_______________|   |  /
  |______________________| /
  |______________________|/
`,
    },
  },
  {
    id: "work_laptop",
    label: "Work: Laptop",
    tags: ["laptop", "computer", "remote work", "coding", "study", "technology"],
    aliases: ["screen", "keyboard", "device"],
    templates: {
      simple: `
 _________
|         |
|_________|
 \\_______/
`,
      medium: `
   _______________
  |   WORK MODE   |
  |---------------|
  | [] [] [] []   |
  |_______________|
   \\_____________/
`,
      detailed: `
    ___________________________
   |  WORKSPACE / STUDY DESK   |
   |---------------------------|
   | [ ] [ ] [ ] [ ] [ ] [ ]   |
   | [ ] [ ] [ ] [ ] [ ] [ ]   |
   |___________________________|
    \\_________________________/
     \\_______________________/
`,
    },
  },
  {
    id: "school_notebook",
    label: "School: Notebook",
    tags: ["school", "notebook", "notes", "class", "study", "learning"],
    aliases: ["journal", "paper", "homework"],
    templates: {
      simple: `
 .------.
 | ---- |
 | ---- |
 '------'
`,
      medium: `
  .----------.
 /  NOTES    /|
/___________/ |
|  - - - - |  |
|  - - - - |  |
|__________| /
`,
      detailed: `
    .----------------------.
   /  STUDY NOTEBOOK      /|
  /----------------------/ |
 | 1. Review lesson      | |
 | 2. Practice examples  | |
 | 3. Prepare quiz       | |
 |-----------------------| |
 |_______________________|/
`,
    },
  },
  {
    id: "health_cross",
    label: "Health: Medical Cross",
    tags: ["health", "medical", "wellness", "clinic", "care"],
    aliases: ["cross", "first aid", "hospital"],
    templates: {
      simple: `
   ++
 +++++
   ++
`,
      medium: `
     +++++
     +++++
 +++++++++++++
 +++++++++++++
     +++++
     +++++
`,
      detailed: `
        +++++++
        +++++++
        +++++++
 +++++++++++++++++++++
 +++++++++++++++++++++
 +++++++++++++++++++++
        +++++++
        +++++++
        +++++++
`,
    },
  },
  {
    id: "health_heartbeat",
    label: "Health: Heartbeat",
    tags: ["heartbeat", "fitness", "vitals", "exercise", "health"],
    aliases: ["pulse", "heart rate", "monitor"],
    templates: {
      simple: `
__  _/\\_  __
`,
      medium: `
____    _/\\_      /\\____
    \\__/    \\_/\\_/      
`,
      detailed: `
__________      _/\\__       __/\\_      __________
          \\____/    \\_____/     \\____/
`,
    },
  },
  {
    id: "health_running",
    label: "Fitness: Running",
    tags: ["run", "running", "jog", "fitness", "exercise", "active"],
    aliases: ["runner", "movement", "workout"],
    templates: {
      simple: `
  o
 /|_
 / \\
`,
      medium: `
   o
  /|\\__
 / |   \\
   /\\
  /  \\
`,
      detailed: `
      o
     /|\\____
    / |    /|
      |   / |
     / \\_/  |
    /   \\   |
       RUNNER
`,
    },
  },
  {
    id: "mood_smile",
    label: "Mood: Smiley",
    tags: ["happy", "joy", "smile", "good mood", "excited"],
    aliases: ["positive", "cheerful", "great"],
    templates: {
      simple: `
 .-.
|o o|
| ^ |
|___|
`,
      medium: `
  .-------.
 /  o   o  \\
|     ^     |
|   \\___/   |
 \\_________/
`,
      detailed: `
    .-------------.
  .'  o       o    '.
 /        ^          \\
|     .-_____.-.      |
|      \\_____/        |
 \\                   /
  '.               .'
    '-------------'
`,
    },
  },
  {
    id: "mood_sad",
    label: "Mood: Sad Face",
    tags: ["sad", "down", "upset", "stress", "anxious", "mood"],
    aliases: ["tired", "worried", "hard day"],
    templates: {
      simple: `
 .-.
|o o|
| - |
|___|
`,
      medium: `
  .-------.
 /  o   o  \\
|     -     |
|   .___,   |
 \\_________/
`,
      detailed: `
    .-------------.
  .'  o       o    '.
 /        -          \\
|      ._____.        |
|     /       \\       |
 \\      .___,        /
  '.               .'
    '-------------'
`,
    },
  },
  {
    id: "food_coffee",
    label: "Food: Coffee Cup",
    tags: ["coffee", "break", "cafe", "morning", "drink"],
    aliases: ["cup", "latte", "espresso"],
    templates: {
      simple: `
 ( )
(_)
`,
      medium: `
   ( (
    ) )
  .-===-.
  |     |__
  |_____|  )
`,
      detailed: `
      (  )   (   )  )
       ) (   )  (  (
       ( )  (    ) )
      _____________
     |             |__
     |   COFFEE    |  )
     |             | /
     |_____________|/
`,
    },
  },
  {
    id: "food_plate",
    label: "Food: Plate",
    tags: ["food", "eat", "meal", "dinner", "lunch", "plate"],
    aliases: ["fork", "knife", "restaurant"],
    templates: {
      simple: `
  _____
 /     \\
 \\_____/
`,
      medium: `
    _________
  /           \\
 |   _____     |
 |  /     \\    |
 |  \\_____/    |
  \\___________/
`,
      detailed: `
      _____________
    /               \\
   /    _________    \\
  |    /         \\    |
  |   |  DINNER   |   |
  |    \\_________/    |
   \\                 /
    \\_______________/
`,
    },
  },
  {
    id: "travel_car",
    label: "Travel: Car",
    tags: ["car", "drive", "road", "trip", "travel", "commute"],
    aliases: ["vehicle", "journey", "move"],
    templates: {
      simple: `
  ____ 
 /_||_\\
o-oo-o
`,
      medium: `
    ________
 __/|_||_\\\`.__
( _          _ )
='-(_)--(_)-'=
`,
      detailed: `
       _____________
  ____/ __|__|__ \\___
 / __  _  ROAD   _  _\\
|_/  |_|_|_|_|_|_|_|  |
  O--O             O--O
`,
    },
  },
  {
    id: "travel_airplane",
    label: "Travel: Airplane",
    tags: ["airplane", "flight", "airport", "travel", "vacation"],
    aliases: ["plane", "air", "boarding"],
    templates: {
      simple: `
  __|__
--o---o--
    |
`,
      medium: `
       __|__
--o--o--o--o--o--
        / \\
`,
      detailed: `
            __|__
---o---o---o---o---o---o---
            /   \\
           /_____\\
            TRIP
`,
    },
  },
  {
    id: "travel_mappin",
    label: "Travel: Map Pin",
    tags: ["map", "location", "pin", "destination", "route"],
    aliases: ["place", "where", "navigate"],
    templates: {
      simple: `
  /\\
 (  )
  \\/
  ||
`,
      medium: `
    /----\\
   /  ()  \\
   \\      /
    \\____/
      ||
`,
      detailed: `
      .------.
    .'   ()   '.
   /            \\
   \\            /
    '.        .'
      '------'
         ||
         ||
`,
    },
  },
  {
    id: "technology_phone",
    label: "Technology: Phone",
    tags: ["phone", "mobile", "call", "message", "chat", "technology"],
    aliases: ["smartphone", "device", "texting"],
    templates: {
      simple: `
 _____
|     |
|     |
|_____|
`,
      medium: `
  .-------.
 |  APPS  |
 | [ ][ ] |
 | [ ][ ] |
 |   __   |
 '-------'
`,
      detailed: `
   .-------------.
  |   CHAT / APP  |
  |---------------|
  | [ ] [ ] [ ]   |
  | [ ] [ ] [ ]   |
  | [ ] [ ] [ ]   |
  |      __       |
  '-------------'
`,
    },
  },
  {
    id: "technology_wifi",
    label: "Technology: WiFi",
    tags: ["wifi", "internet", "online", "signal", "network"],
    aliases: ["wireless", "connectivity", "connection"],
    templates: {
      simple: `
  )))
 (   )
  .
`,
      medium: `
    .-'''-.
  .' )))   '.
 /  (   )    \\
 \\    .      /
  '--------'
`,
      detailed: `
       .-''''''-.
    .-'  )))))   '-.
  .'    ((((((      '.
 /     ((     ))      \\
|          .           |
 \\                    /
  '.                .'
    '-.__________.-'
`,
    },
  },
  {
    id: "time_clock",
    label: "Time: Clock",
    tags: ["time", "clock", "deadline", "hours", "late", "schedule"],
    aliases: ["timer", "urgent", "pressure"],
    templates: {
      simple: `
 .---.
|  | |
| -- |
 '---'
`,
      medium: `
   .-------.
  /  12|    \\
 | 9 --+ 3  |
 |    /     |
  \\   6    /
   '-------'
`,
      detailed: `
      .-----------.
    .' 12     1    '.
   / 11           2  \\
  |10      |         3|
  |9   ----+----      |
  |8       |          4|
   \\ 7            5  /
    '.      6      .'
      '-----------'
`,
    },
  },
  {
    id: "time_calendar",
    label: "Time: Calendar",
    tags: ["calendar", "date", "deadline", "planning", "agenda"],
    aliases: ["month", "day", "event"],
    templates: {
      simple: `
 .-----.
 | 17  |
 '-----'
`,
      medium: `
  .---------.
  | Mo Tu We|
  | Th Fr Sa|
  |  1  2  3|
  |  4  5  6|
  '---------'
`,
      detailed: `
   .-----------------.
   | CALENDAR / PLAN |
   |-----------------|
   | Mo Tu We Th Fr  |
   |  1  2  3  4  5  |
   |  6  7  8  9 10  |
   | 11 12 13 14 15  |
   '-----------------'
`,
    },
  },
  {
    id: "nature_mountain",
    label: "Nature: Mountain",
    tags: ["mountain", "peak", "nature", "outdoor", "hike"],
    aliases: ["cliff", "ridge", "summit"],
    templates: {
      simple: `
   /\\
  /  \\
 /____\\
`,
      medium: `
      /\\       /\\
     /  \\  /\\ /  \\
    /    \\/  \\    \\
___/____________\\___
`,
      detailed: `
          /\\            /\\
         /  \\    /\\    /  \\
        /    \\  /  \\  /    \\
       /      \\/    \\/      \\
  ____/______________________\\____
`,
    },
  },
  {
    id: "nature_forest",
    label: "Nature: Forest",
    tags: ["forest", "trees", "woods", "nature", "green", "environment"],
    aliases: ["park", "wild", "leaf"],
    templates: {
      simple: `
  /\\   /\\
 /__\\ /__\\
  ||   ||
`,
      medium: `
    /\\      /\\      /\\
   /__\\    /__\\    /__\\
    ||      ||      ||
    ||      ||      ||
`,
      detailed: `
      /\\         /\\         /\\
     /  \\       /  \\       /  \\
    /____\\     /____\\     /____\\
      ||         ||         ||
      ||         ||         ||
      ||         ||         ||
`,
    },
  },
  {
    id: "nature_waterdrop",
    label: "Nature: Water Drop",
    tags: ["water", "rain", "drop", "clean", "environment", "nature"],
    aliases: ["droplet", "river", "hydration"],
    templates: {
      simple: `
  /\\
 /  \\
 \\  /
  \\/
`,
      medium: `
    /\\
   /  \\
  /    \\
  \\    /
   \\  /
    \\/
`,
      detailed: `
      /\\
     /  \\
    /    \\
   /      \\
   \\      /
    \\    /
     \\  /
      \\/
`,
    },
  },
  {
    id: "peace_dove",
    label: "Peace: Dove",
    tags: ["peace", "calm", "unity", "dove", "gentle", "quiet"],
    aliases: ["harmony", "serenity", "still"],
    templates: {
      simple: `
  __
<(o )
 /  \\
`,
      medium: `
   __
<(o )___
 ( ._> /
  \`---'
`,
      detailed: `
       __
  _  <(o )___
 (_)  ( ._> /
        \`---'
      PEACE
`,
    },
  },
  {
    id: "hope_rainbow",
    label: "Hope: Rainbow",
    tags: ["hope", "rainbow", "optimism", "future", "renewal", "light"],
    aliases: ["positivity", "bright", "new start"],
    templates: {
      simple: `
  _____
 /_____\\
`,
      medium: `
   .------.
 .'  ____  '.
/  .'    '.  \\
\\  \\______/  /
 '--------'
`,
      detailed: `
      .------------.
   .-'   ______    '-.
 .'    .'      '.     '.
/     /  HOPE    \\      \\
\\     \\  RAINBOW /      /
 '.    '.__.__.'      .'
   '-.______________.-'
`,
    },
  },
  {
    id: "city_skyline",
    label: "City: Skyline",
    tags: ["city", "urban", "building", "office", "street", "downtown"],
    aliases: ["skyline", "rooftop", "metropolis"],
    templates: {
      simple: `
 |_| |_| |_|
 |_| |_| |_|
`,
      medium: `
   |_|   |___|   |_|   |__|
 __|_|___|___|___|_|___|__|__
`,
      detailed: `
      | |   |___|   ||   |____|
   ___|_|___|___|___||___|____|___
  |___ ___ ___ ___ ___ ___ ___ ___|
`,
    },
  },
  {
    id: "ocean_wave",
    label: "Ocean: Waves",
    tags: ["ocean", "sea", "wave", "water", "tide", "fish"],
    aliases: ["shore", "marine", "boat"],
    templates: {
      simple: `
 ~~~~~~~
  ~~~~~~
`,
      medium: `
 ~~~  ~~~~  ~~~  ~~~~  ~~~
   ~~~~  ~~~~  ~~~~  ~~~~
`,
      detailed: `
 ~~~~   ~~~~~~   ~~~~   ~~~~~~   ~~~~
   ~~~~~~   ~~~~~~   ~~~~~~   ~~~~~~
 ~~~~   ~~~~~~   ~~~~   ~~~~~~   ~~~~
`,
    },
  },
  {
    id: "machine_factory",
    label: "Machine: Factory",
    tags: ["machine", "factory", "industry", "gear", "metal", "engine"],
    aliases: ["industrial", "manufacturing", "system"],
    templates: {
      simple: `
 [==] [==]
  ||   ||
`,
      medium: `
  [===]----[===]
   ||        ||
  _||________||_
`,
      detailed: `
   [=====]----[=====]----[=====]
     ||          ||          ||
  ___||__________||__________||___
 |________________________________|
`,
    },
  },
];

window.ASCII_LIBRARY = ASCII_LIBRARY;
