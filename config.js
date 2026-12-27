/* Everything you may want to change lives in this file.
   NEVER write the secret code or the ticket link here: this file is public. */
window.GIFT_CONFIG = {

  /* Paste the values from Firebase: Project settings > Your apps > Web app.
     These values are meant to be public. databaseURL must be there too. */
  firebase: {
    apiKey: "AIzaSyAsTWKRdxGJD6nMDIxAbspoX2YNwiLLxvc",
    authDomain: "arcade-26-b677e.firebaseapp.com",
    databaseURL: "https://arcade-26-b677e-default-rtdb.europe-west1.firebasedatabase.app",
    projectId: "arcade-26-b677e",
    appId: "1:71324213907:web:03351fefc27d23e5e3e366"
  },

  players: { p1: "Ivana", p2: "Daniel" },

  difficulty: {
    lossesBeforeSkip: 3,      // "Continue anyway" appears after this many losses
    countdownSeconds: 5,      // shared countdown before the code screen
    maze: {
      seconds: 60,
      cookiesToWin: 70,      // the maze holds 125
      lives: 5,
      playerSpeed: 5.2,       // squares per second
      chaserSpeed: 3.2,
      chasers: 2,             // 1 to 3
      dizzySeconds: 6         // how long a star confuses the chasers
    },
    snake: {
      seconds: 60,
      presentsToWin: 12,
      startSpeed: 4,         // squares per second
      speedUpPerPresent: 0.1,
      wallsWrap: true         // false = hitting a wall counts as a loss
    }
  },

  text: {
    title: "Christmas Arcade",
    tagline: "Two players. One present.",
    whoAreYou: "Who is playing on this phone?",
    taken: "Already playing",
    loading: "Loading...",
    reconnecting: "Reconnecting...",
    desktop: "Open this on your phone",
    desktopHint: "Scan the code with your phone camera.",
    rotate: "Turn your phone upright",
    setup: "Firebase isn't connected yet. Add your settings to config.js.",
    signInFailed: "Can't sign in to Firebase. Check that Anonymous sign-in is turned on.",
    claimFailed: "That name was just taken. Pick the other one.",

    start: "Start",
    next: "Next",
    tryAgain: "Try again",
    continueAnyway: "Continue anyway",
    paused: "Paused",
    resume: "Keep playing",

    mazeTitle: "Cookie Maze",
    mazeHow: "Swipe to steer the kitten. Collect {n} cookies before time runs out. Dodge the grumpy snowballs, or grab a star to make them dizzy.",
    mazeLost: "The snowballs got you!",
    timeUp: "Time's up!",

    rewardTitle: "Good job, {name}!",
    rewardText: "The kitten is full of cookies and very proud of you.",

    catsTitle: "Feed the cats",
    catsHow: "Drag each snack to the cat that is dreaming of it.",
    catsWrong: "Not that one!",
    catsDone: "Three happy cats!",
    catNames: ["Ginger", "Smokey", "Socks"],

    snakeTitle: "Present Express",
    snakeHow: "Swipe to steer the train. Pick up {n} presents and don't bump into your own wagons.",
    snakeLost: "The train got tangled!",

    question: "Do you like your Christmas gift so far?",
    yes: "Yes",
    no: "No",
    sadTitle: "Oh no...",
    sadText: "You made the cat sad. Are you sure?",
    sadBack: "Let me think again",

    waitTitle: "You're ready!",
    waitText: "Waiting for {name}. No peeking, but cheering is allowed.",
    petTheCat: "Pet the cat while you wait",
    steps: ["is in the cookie maze", "won the first game", "is feeding the cats", "is driving the present train", "is answering a question", "is ready"],
    notStarted: "hasn't started yet",
    countdown: "Both players ready!",

    codeTitle: "Enter the secret code",
    codeHint: "It's a date you both know by heart.",
    codeButton: "Open the present",
    checking: "Unwrapping...",
    codeWrong: "Not quite! Put your heads together and try again.",
    codeIncomplete: "Fill in the day, month and year.",
    ticketsMissing: "The present isn't wrapped yet. Try again in a moment.",

    finalTitle: "Merry Christmas!",
    finalText: "This one is for both of you.",
    finalButton: "Open your tickets"
  }
};
