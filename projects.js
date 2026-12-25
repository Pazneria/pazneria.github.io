// Single source of truth for publicly reachable work. Put the most useful projects first.
export const projects = [
  {
    id:'race', title:'RaceGPT Riviera', group:'games', type:'Racing', href:'/racegpt/', guide:'/racegpt/wiki/',
    description:'Race from sunset to midnight on three coastal courses. Chase a ghost, beat your best time, or invite up to three friends.',
    hint:'Drive with WASD, arrows, a gamepad, or touch. T restarts a run. R returns to the last split for practice.', action:'Play RaceGPT Riviera'
  },
  {
    id:'library', title:'Hillside Library', group:'worlds', type:'Exploration', href:'/library/',
    description:'Walk the sunlit stacks, take a seat by the windows, and open a book from the first shelf.',
    hint:'Use WASD and the mouse on desktop. Press E near a book or chair. You can also read every book here on a phone.',
    related:['Read the books','/reading/'], action:'Enter library'
  },
  {
    id:'school', title:'School', group:'lab', type:'Algebra & trigonometry', href:'/study/',
    description:'Study 79 algebra and trigonometry lessons, explore graphs, and practice 1,876 problems with worked solutions and a scratchpad.',
    hint:'Choose a section and set, then check your work against the solution. Progress stays in your browser. Export it from Record to change devices.', action:'Open School'
  },
  {
    id:'character', title:'CharacterBench', group:'lab', type:'3D comparison', href:'/lab/character-bench/',
    description:'Compare two interpretations of one character brief. Rotate the models, make your pick, then reveal who made each one.',
    related:['All attempts','/lab/character-bench/results.html'], action:'Compare characters'
  },
  {
    id:'arcade', title:'Starlite Arcade', group:'worlds', type:'Exploration', href:'/arcade/',
    description:'Pick a cabinet and drop a free coin into the slot to play.',
    hint:'Move with WASD or the touch controls. Click a cabinet, then choose Insert coin or press I.', related:['All games','/games/'],action:'Enter arcade'
  },
  {
    id:'rain-post', title:'The Rain Post', group:'games', type:'Turn-based RPG', href:'/the-rain-post/', guide:'/the-rain-post/wiki/',
    description:'Pip’s first delivery should bring rain to an orchard. When the envelope coughs up dust, a four-person party sets out to find the missing weather.',
    hint:'Move with WASD or the arrows. Press Enter to interact, J for your journal and Tab for the menu. Save on this device or export a backup.', action:'Play The Rain Post'
  },
  {
    id:'station', title:'Walkable Worlds', group:'worlds', type:'SceneBench', href:'/scenes/',
    description:'Step inside AI-generated 3D worlds, from a quiet mountain station to a lantern-lit night market.',
    hint:'The Astra 6.3 collection is open for exploration. Compare earlier entries in SceneBench.',related:['Compare models','/lab/walkable-3d/'],action:'Explore scenes'
  },
  {
    id:'atlas',title:'AI Infrastructure Atlas', group:'lab', type:'Interactive map',href:'/lab/infrastructure/',
    description:'Trace the connections between data centers, chip makers, and the companies building AI. Follow each location back to its sources.',action:'Open atlas'
  },
  {
    id:'rebound',title:'Rebound Relay',group:'games',type:'Arcade sports',href:'/rebound-relay/',guide:'/rebound-relay/wiki/',
    description:'Pilot a hoverbug and bank the ball through a moving target. How many clean shots can you hit in 90 seconds?',action:'Play Rebound Relay'
  },
  {
    id:'observatory',title:'SceneBench',group:'lab',type:'World comparison',href:'/lab/walkable-3d/',
    description:'Give different AI models the same scene prompt. Walk through the results, compare them in pairs, and record your picks.',
    hint:'Grades in your notebook stay in this browser.',related:['Explore Astra scenes','/scenes/'],action:'Compare worlds'
  },
  {
    id:'dead',title:'Dead Circuit',group:'games',type:'Survival',href:'/arcade/dead-circuit/?map=sonoma',
    description:'Hold out for ten minutes in Sonoma Plaza as the streets fill with the undead.',hint:'Desktop keyboard and mouse required.',action:'Play Dead Circuit'
  },
  {
    id:'studio',title:'The Lab',group:'worlds',type:'Exploration',href:'/lab/lab-space/',
    description:'Walk around the testing floor, inspect the character rig, and use the workstations to open benchmarks.',related:['All lab projects','/experiments/'],action:'Enter the lab'
  },
  {
    id:'benchmarks',title:'AI Benchmarks',group:'lab',type:'Research',href:'/lab/benchmarks.html',
    description:'Compare model results across reasoning, coding, science, games, and more. Open a chart to inspect the test and its sources.',related:['Research index','/lab/catalog.html'],action:'Browse benchmarks'
  },
  {
    id:'oldschool',title:'OSRS Clone',group:'games',type:'Role-playing',href:'/osrs-clone/',guide:'/osrs-clone-codex/wiki/',
    description:'Explore a low-poly town, train skills, and manage your inventory in a tick-based RPG.',action:'Play OSRS Clone'
  },
  {
    id:'rig',title:'Rig Studio',group:'lab',type:'Animation',href:'/lab/animation-studio/',
    description:'Orbit a model, reveal the skeleton, and adjust individual joints. Scrub a motion study to inspect each pose.',action:'Open studio'
  },
  {
    id:'books',title:'The First Shelf',group:'reading',type:'Short reads',href:'/reading/',
    description:'Read the public books from Hillside Library, including a study of how two different shapes can sound exactly alike.',related:['Enter the 3D library','/library/'],action:'Browse books'
  }
];
export const categories = {
   home:['Discover','/'], games:['Games','/games/'], worlds:['Worlds','/worlds/'], lab:['Lab','/experiments/'], reading:['Library','/reading/'], saved:['Saved','/saved/']
};
export const features = ['station','race','library'];
export const thumb = id => '/assets/art/'+id+(features.includes(id)?'-small':'')+'.webp';
