// Content preserved from the existing portfolio and approved castle prototype.
// Pending media and facts must be supplied by Cody; do not invent results.
export const content = {
  "rooms": {
    "great-hall": {
      "title": "The Gallery",
      "kicker": "01 / SELECTED WORK",
      "subtitle": "A collection of things I build.",
      "description": "Start with a project. Explore gameplay AI, machine learning, and software built around data.",
      "entries": [
        "abyssalpact",
        "jepa",
        "steam",
        "options",
        "airline",
        "web"
      ]
    },
    "observatory": {
      "title": "The Observatory",
      "kicker": "02 / RESEARCH",
      "subtitle": "Questions worth looking into.",
      "description": "Machine learning, world models, and the questions that follow when AI becomes part of software development.",
      "entries": [
        "jepa",
        "debt",
        "voyager"
      ]
    },
    "workshop": {
      "title": "The Workshop",
      "kicker": "03 / MAKING",
      "subtitle": "Code, paint, and small worlds.",
      "description": "A place for games, miniature painting, and the work that happens away from a finished project page.",
      "entries": [
        "games",
        "craft",
        "jiji"
      ]
    },
    "study": {
      "title": "The Study",
      "kicker": "04 / ABOUT & CV",
      "subtitle": "The person behind the projects.",
      "description": "Meet Cody, read the CV, or get in touch. There is always a direct route to the essentials.",
      "entries": [
        "about",
        "cv",
        "experience",
        "contact",
        "album"
      ]
    }
  },
  "details": {
    "abyssalpact": {
      "title": "The Last Inquisition",
      "eyebrow": "ABYSS GAME / GAMEPLAY AI",
      "summary": "I develop gameplay and AI systems for this turn-based deckbuilder at Abyss Game. The game was presented at GDC 2026. You can request access to the beta playtest on Steam.",
      "sections": [
        {
          "heading": "How an enemy takes a turn",
          "body": "I wrote the enemy-turn logic in Unity with C# and XLua. It scores available spells and summons, checks which targets and grid positions are legal, and chooses a move. If an action fails, the turn can still finish."
        },
        {
          "heading": "Why did it play that card?",
          "body": "I built a Lua card-tag registry so different decks can use different strategies. Decision traces record how each move scored. I can change the weights and action limits during play to see how those choices change."
        }
      ],
      "links": [
        {
          "label": "Change the courier’s priorities",
          "href": "/?trail=turn#great-hall",
          "kind": "JiJi’s trail"
        },
        {
          "label": "The Last Inquisition · Beta playtest",
          "href": "https://store.steampowered.com/app/4469140/The_Last_Inquisition/",
          "kind": "Steam"
        },
        {
          "label": "Explore my games on itch.io",
          "href": "https://cody-jiang.itch.io/"
        }
      ],
      "media": [
        {
          "type": "pending",
          "label": "Gameplay recording and actual AI/debugging screenshots to be added."
        }
      ],
      "missing": [
        "Approved source-code link",
        "Gameplay footage and decision trace examples"
      ]
    },
    "jepa": {
      "title": "JEPA World Model",
      "eyebrow": "RESEARCH / NYU COURSE PROJECT",
      "summary": "For NYU’s Deep Learning course in fall 2024, I trained a recurrent JEPA world model in PyTorch on 2.5 million image-action frames.",
      "sections": [
        {
          "heading": "Predicting the next state",
          "body": "The model combines an image sequence with a sequence of actions to predict a representation of what comes next."
        },
        {
          "heading": "Testing the model",
          "body": "I tested VICReg and BYOL-style regularization, then evaluated how the model handled wall collisions and layouts it hadn’t seen during training."
        }
      ],
      "links": [
        {
          "label": "Try the prediction clock",
          "href": "/?trail=orbit#observatory",
          "kind": "JiJi’s trail"
        }
      ],
      "media": [
        {
          "type": "pending",
          "label": "Model diagram, prediction video, and evaluation plots to be added."
        }
      ],
      "missing": [
        "Course report or poster",
        "Approved code repository"
      ]
    },
    "steam": {
      "title": "Steam Review Radar",
      "eyebrow": "NYU BIG DATA / FALL 2025",
      "summary": "My teammates and I built a pipeline to find near-duplicate reviews and rank helpfulness across roughly two million Steam reviews.",
      "sections": [
        {
          "heading": "From reviews to rankings",
          "body": "We processed the data with pandas and PyArrow and stored it in Parquet. A Poisson regression model ranked helpfulness with a Spearman correlation of 0.72."
        },
        {
          "heading": "Finding near-duplicates",
          "body": "We used MinHash locality-sensitive hashing to identify reviews that shared much of their text, even when the wording differed slightly."
        }
      ],
      "links": [],
      "media": [
        {
          "type": "pending",
          "label": "Actual dashboard screenshots and data visualizations to be added."
        }
      ],
      "missing": [
        "Demo and code links"
      ]
    },
    "debt": {
      "title": "Incremental Code Analysis",
      "eyebrow": "NYU VIDA CENTER / SEP 2025 – MAY 2026",
      "summary": "I cut repeat scans of Git repositories from hours to minutes by tracking which files actually changed across branches.",
      "sections": [
        {
          "heading": "Following changes across branches",
          "body": "My Python and Dask pipeline walks the Git commit graph. It caches results by commit and file fingerprint so a scan can reuse previous work when a branch shares files with another."
        },
        {
          "heading": "Where technical debt builds up",
          "body": "The analysis flags duplicate and unreachable code, dependency drift and inconsistent API calls. I built D3.js dashboards to trace each issue across modules and commits."
        }
      ],
      "links": [],
      "media": [
        {
          "type": "pending",
          "label": "Actual analysis dashboard or report screenshots to be added."
        }
      ],
      "missing": [
        "Public dashboard examples and code links"
      ]
    },
    "games": {
      "title": "Games & Playable Experiments",
      "eyebrow": "WORKSHOP / GAME DEVELOPMENT",
      "summary": "Game projects you can open and explore, alongside my gameplay AI work.",
      "sections": [
        {
          "heading": "Try a build",
          "body": "Open Project 150 or a Contra-like arcade game with 1P / 2P modes. The original browser builds remain available at their existing addresses. These older games are best played with a desktop keyboard."
        },
        {
          "heading": "Gameplay AI",
          "body": "In the Gallery, I walk through how enemies choose their cards in The Last Inquisition, our turn-based deckbuilder at Abyss Game."
        },
        {
          "heading": "Starting these archived builds",
          "body": "Click inside Project 150 and hold Space briefly. In the arcade game, first click inside the game, press 1 or 2 to choose a mode, then hold Space to start."
        }
      ],
      "links": [
        {
          "label": "The Last Inquisition · Beta playtest",
          "href": "https://store.steampowered.com/app/4469140/The_Last_Inquisition/",
          "kind": "Steam"
        },
        {
          "label": "Play Project 150",
          "href": "/myGame/PROJECT_150/index.html",
          "kind": "Demo"
        },
        {
          "label": "Play Contra-like arcade game (1P / 2P)",
          "href": "/myGame/Codys_Final_Proj/index.html",
          "kind": "Demo"
        },
        {
          "label": "Visit my itch.io page",
          "href": "https://cody-jiang.itch.io/",
          "kind": "Portfolio"
        },
        {
          "label": "Arcade mechanics study · Build 0",
          "kind": "Demo",
          "href": "/myGame/Prototype_0/index.html"
        },
        {
          "label": "Arcade mechanics study · Build 1",
          "kind": "Demo",
          "href": "/myGame/Prototype_1/index.html"
        },
        {
          "label": "Arcade mechanics study · Build 2",
          "kind": "Demo",
          "href": "/myGame/Prototype_2/index.html"
        },
        {
          "label": "Arcade mechanics study · Build 3",
          "kind": "Demo",
          "href": "/myGame/Prototype_3/index.html"
        },
        {
          "label": "Arcade mechanics study · Build 4",
          "kind": "Demo",
          "href": "/myGame/Prototype_4/index.html"
        },
        {
          "label": "Arcade mechanics study · Build 6",
          "kind": "Demo",
          "href": "/myGame/Prototype_6/index.html"
        },
        {
          "label": "Knightfall rulebook",
          "kind": "PDF",
          "href": "/myGame/Knightfall_RuleBook.pdf"
        },
        {
          "label": "New Oregon Trail · 2023 edition",
          "kind": "PDF",
          "href": "/myGame/New Oregon Trail 2023 Summer Edition.pdf"
        }
      ],
      "media": [
        {
          "type": "image",
          "src": "/castle/media/project-150.webp",
          "width": 1100,
          "height": 618,
          "alt": "Actual Project 150 browser build, captured locally.",
          "caption": "Project 150 · actual browser build"
        },
        {
          "type": "image",
          "src": "/castle/media/arcade.webp",
          "width": 1100,
          "height": 618,
          "alt": "Actual Contra-like arcade browser build, captured locally.",
          "caption": "Contra-like arcade · actual browser build"
        },
        {
          "type": "video",
          "src": "/castle/media/arcade-demo.webm",
          "width": 1366,
          "height": 768,
          "poster": "/castle/media/arcade.webp",
          "caption": "The arcade game’s title menu and opening single-player scene. Silent gameplay recording."
        }
      ],
      "missing": [
        "Original source repositories",
        "Complete keyboard controls guide"
      ]
    },
    "craft": {
      "title": "The Miniature Bench",
      "eyebrow": "WORKSHOP / PAINTING & KITBASHING",
      "summary": "I paint Warhammer 40,000 miniatures, from the blue armour of the Ultramarines to the gold of the Adeptus Custodes. I also paint squads for Kill Team.",
      "sections": [
        {
          "heading": "Kill Team",
          "body": "I’ve painted Angels of Death, Scout Squad and Plague Marines. My Angels of Death and Scouts both wear Ultramarines blue. The Plague Marines gave me a chance to try a very different palette."
        },
        {
          "heading": "Finding the right pose",
          "body": "I use small magnets to try different head positions and arm poses. On my Marneus Calgar, I can swap the bare head for a Terminator helmet and change the angle of his arms. Even a slight turn of the head changes where he seems to be looking."
        },
        {
          "heading": "A drawer full of magnets",
          "body": "My Scouts have removable heads, shoulder pads, kit and bases. My first two Deathwatch builds can even trade parts. I’ve also been working on my first Custodian, trying out the tall helmet and a bare head."
        }
      ],
      "links": [
        {
          "label": "Try the three paint schemes",
          "href": "/?trail=paint#workshop",
          "kind": "JiJi’s trail"
        },
        {
          "label": "My first game with the Scouts",
          "href": "/?trail=scouts#workshop",
          "kind": "JiJi’s trail"
        },
        {
          "label": "A model inspired by my Gundam kits",
          "href": "/?trail=sprue#hall",
          "kind": "JiJi’s trail"
        }
      ],
      "media": [
        {
          "type": "pending",
          "label": "Photographs of Cody’s own miniatures: finished pieces, details, and work in progress."
        }
      ],
      "missing": [
        "Original photos of finished miniatures and works in progress"
      ]
    },
    "jiji": {
      "title": "Meet JiJi",
      "eyebrow": "WORKSHOP / STUDIO COMPANION",
      "summary": "My black shorthair has round amber eyes and a surprisingly loud purr. He almost never meows.",
      "sections": [
        {
          "heading": "Code review",
          "body": "When I leave my desk, JiJi sometimes takes my place. I once came back to a VS Code window full of giant letters. In the hall I’ve given him a typewriter of his own."
        },
        {
          "heading": "Around the castle",
          "body": "JiJi will follow you up the stairs and through the sea gates. Hold a finger on the floor or press J to call him over. With sound on, give him a scratch to hear him purr."
        }
      ],
      "links": [
        {
          "label": "Let JiJi try the typewriter",
          "href": "/?trail=keys#hall",
          "kind": "JiJi’s trail"
        }
      ],
      "media": [
        {
          "type": "pending",
          "label": "An actual photograph of JiJi to be added. The illustrated cat is concept art."
        }
      ]
    },
    "cv": {
      "title": "Curriculum Vitae",
      "eyebrow": "STUDY / BACKGROUND & EXPERIENCE",
      "summary": "My December 2026 engineering profile covers my work on WowNow, NYU Libraries and The Last Inquisition, along with research at NYU’s VIDA Center and Game Innovation Lab.",
      "sections": [
        {
          "heading": "Education",
          "body": "NYU Tandon · M.S. in Computer Science, expected December 2026 · Merit Scholarship\nNYU · B.S. in Computer Science, May 2024 · Minors in Applied Mathematics and Game Design"
        },
        {
          "heading": "Languages and tools",
          "body": "I use TypeScript, React and Go for web applications, Python and SQL for data systems, and C# and Lua for gameplay. I’ve deployed services with Docker, Kubernetes, OpenShift and AWS."
        }
      ],
      "links": [
        {
          "label": "Software engineering profile · December 2026",
          "href": "/myResume/Cody-Jiang-Engineering-Dec2026.pdf",
          "kind": "PDF"
        },
        {
          "label": "Experience and research timeline",
          "roomHref": "#study/experience",
          "href": "/read.html#experience"
        },
        {
          "label": "Curriculum vitae · February 2026",
          "href": "/myResume/ZhihongJiang_CurriculumVitae_Feb2026.pdf",
          "kind": "PDF",
          "archive": true
        },
        {
          "label": "Basic CV · February 2026",
          "href": "/myResume/[Basic]ZhihongJiang_CurriculumVitae_Feb2026.pdf",
          "kind": "PDF",
          "archive": true
        },
        {
          "label": "Systems resume · February 2026",
          "href": "/myResume/[SDE]ZhihongJiang_résumé_Feb2026.pdf",
          "kind": "PDF",
          "archive": true
        },
        {
          "label": "Data resume · February 2026",
          "href": "/myResume/[DS]ZhihongJiang_résumé_Feb2026.pdf",
          "kind": "PDF",
          "archive": true
        },
        {
          "label": "ML resume · February 2026",
          "href": "/myResume/[MLE]ZhihongJiang_résumé_Feb2026.pdf",
          "kind": "PDF",
          "archive": true
        }
      ]
    },
    "about": {
      "title": "Cody Jiang",
      "eyebrow": "STUDY / ABOUT",
      "summary": "I’m Zhihong “Cody” Jiang (姜知泓), a software engineer in New York. I’ve built checkout and fulfillment systems, tools for searching library collections, and AI that decides how enemies play their cards.",
      "sections": [
        {
          "heading": "Computer science at NYU",
          "body": "I’m pursuing an M.S. in Computer Science at NYU Tandon, with graduation expected in December 2026. I earned my B.S. in Computer Science at NYU in May 2024, with minors in Applied Mathematics and Game Design."
        },
        {
          "heading": "Away from the screen",
          "body": "I paint Ultramarines, Adeptus Custodes and a variety of Kill Team squads. I also build terrain and experiment with miniature poses. JiJi, my black cat, keeps me company at the workbench."
        },
        {
          "heading": "Why a castle?",
          "body": "Each room gives a different part of my work a place of its own. You can explore slowly, or head straight to a project, the CV, or my contact details."
        }
      ],
      "links": [
        {
          "label": "Sail from Wuhu to New York",
          "href": "/?trail=river#hall",
          "kind": "JiJi’s trail"
        },
        {
          "label": "Background & experience",
          "roomHref": "#study/experience",
          "href": "/read.html#experience"
        },
        {
          "label": "The miniature bench",
          "roomHref": "#workshop/craft",
          "href": "/read.html#craft"
        },
        {
          "label": "Email Cody",
          "href": "mailto:cody.jiang@nyu.edu"
        }
      ],
      "media": [
        {
          "type": "image",
          "src": "/castle/media/portrait.webp",
          "width": 640,
          "height": 640,
          "alt": "Portrait of Cody Jiang",
          "fullSrc": "/MyPhotos/tx1.jpg"
        }
      ]
    },
    "contact": {
      "title": "Get in Touch",
      "eyebrow": "STUDY / CONTACT",
      "summary": "Have a question about a project, research, or working together? Send me a note.",
      "sections": [
        {
          "heading": "Email",
          "body": "cody.jiang@nyu.edu"
        },
        {
          "heading": "Elsewhere",
          "body": "Find my game projects on itch.io or browse the portfolio index for research and software projects."
        }
      ],
      "links": [
        {
          "label": "Email Cody",
          "href": "mailto:cody.jiang@nyu.edu"
        },
        {
          "label": "Game portfolio on itch.io",
          "href": "https://cody-jiang.itch.io/"
        },
        {
          "label": "Concise portfolio",
          "href": "/read.html#contact"
        }
      ]
    },
    "options": {
      "title": "NVIDIA Options Market Pipeline",
      "eyebrow": "GALLERY / DATA ENGINEERING",
      "summary": "For this project, I cleaned over two million NVIDIA options records from 2020 through 2022.",
      "sections": [
        {
          "heading": "Comparing contracts",
          "body": "I grouped contracts by moneyness and days to expiry, then built D3.js views to compare returns and risk across quarters."
        }
      ],
      "links": [],
      "media": [
        {
          "type": "pending",
          "label": "Actual pipeline diagram and visualization screenshots to be added."
        }
      ],
      "missing": [
        "Demo and code links"
      ]
    },
    "airline": {
      "title": "Airline Ticket Booking System",
      "eyebrow": "GALLERY / DATABASE & BACKEND",
      "summary": "A Flask and SQL coursework project for airline ticket reservations, with customer and airline-staff workflows.",
      "sections": [
        {
          "heading": "Explore the source",
          "body": "The original Flask application, SQL schema, seed data, and test scenarios remain in this repository. GitHub Pages cannot run the Python server. The archived template is available for inspection; it is not a working booking service."
        }
      ],
      "links": [
        {
          "label": "Flask application and SQL",
          "kind": "Code",
          "href": "https://github.com/Cody-Jiang-Zhihong/Cody-Jiang-Zhihong.github.io/tree/main/Air-Ticket-Reservation-System"
        },
        {
          "label": "Archived HTML template · static only",
          "href": "/Air-Ticket-Reservation-System/templates/index.html"
        }
      ],
      "media": [
        {
          "type": "pending",
          "label": "Running Flask application screenshots to be supplied. The static template is not presented as a live demo."
        }
      ]
    },
    "web": {
      "title": "Web & Interactive Studies",
      "eyebrow": "GALLERY / COURSEWORK ARCHIVE",
      "summary": "A selection of interactive essays, small games, and visual experiments from my web development coursework.",
      "sections": [
        {
          "heading": "An archive of small experiments",
          "body": "Front-end coursework includes visual essays, CSS illustration, generative sketches, and interactive storytelling."
        }
      ],
      "links": [
        {
          "label": "Future Recording Technology response",
          "href": "/webDev_C_Fall2022/week2/week2.html",
          "kind": "Demo"
        },
        {
          "label": "Ways of Seeing response",
          "href": "/webDev_C_Fall2022/week4/week4.html",
          "kind": "Demo"
        },
        {
          "label": "Interactive hypertext story",
          "href": "/webDev_C_Fall2022/week5/week5.html",
          "kind": "Demo"
        },
        {
          "label": "Camera or Weapon photo essay",
          "href": "/webDev_C_Fall2022/week7/Codys week7.html",
          "kind": "Demo"
        },
        {
          "label": "CSS coffee cup",
          "href": "/webDev_C_Fall2022/week8/week8.html",
          "kind": "Demo"
        },
        {
          "label": "Net.Art / BIGDOLL presentation",
          "href": "/webDev_C_Fall2022/week10/index.html",
          "kind": "Demo"
        },
        {
          "label": "p5.js generative sketch",
          "href": "/webDev_C_Fall2022/week11/index.html",
          "kind": "Demo"
        },
        {
          "label": "Checkbox experiment",
          "href": "/webDev_C_Fall2022/week12/index.html",
          "kind": "Demo"
        },
        {
          "label": "The Medium Is the Massage",
          "href": "/webDev_C_Fall2022/TheMediumIsTheMassage/index.html",
          "kind": "Demo"
        },
        {
          "label": "Pokemon World web game",
          "href": "/webDev_C_Fall2022/PKM/index.html",
          "kind": "Demo"
        },
        {
          "label": "Coursework source files",
          "kind": "Code",
          "href": "https://github.com/Cody-Jiang-Zhihong/Cody-Jiang-Zhihong.github.io/tree/main/webDev_C_Fall2022"
        }
      ],
      "media": [
        {
          "type": "image",
          "src": "/castle/media/coffee.webp",
          "width": 1100,
          "height": 871,
          "alt": "The original CSS coffee cup rendered in a browser.",
          "caption": "CSS coffee cup · actual coursework page"
        }
      ]
    },
    "experience": {
      "title": "Background & Experience",
      "eyebrow": "STUDY / PROFESSIONAL EXPERIENCE",
      "summary": "I build full-stack web applications, search tools for digital collections, and gameplay AI.",
      "sections": [
        {
          "heading": "Lori Vision Studio Inc.",
          "position": "Lead Full-Stack Engineer · WowNow",
          "dates": "Sep – Dec 2026",
          "body": "I led WowNow’s first independent U.S. launch, coordinating a 21-component Kubernetes rollout. I built the React and TypeScript checkout and connected the Go backend to Square and TaxJar so the final charge matched the order total. I also built a streaming image editor that could retry a failed save without generating the image again.",
          "group": "Engineering"
        },
        {
          "heading": "NYU Libraries · Knowledge Access",
          "position": "Data Research Assistant",
          "dates": "Jun – Dec 2026",
          "body": "I audited 89 metadata fields across 27,386 Faculty Digital Archive records. Using the archive API, I recovered collection assignments for 21,196 records. I fixed false matches in publisher data and raised the number of publishers with a candidate identifier from 88 to 197 out of 365. I also added blinded comparisons to a book search tool built with FAISS."
        },
        {
          "heading": "Abyss Game",
          "position": "Gameplay and AI Systems Developer",
          "dates": "Apr 2025 – Present",
          "body": "I build enemy AI for The Last Inquisition, a turn-based deckbuilder presented at GDC 2026. My Unity code scores spells and summons, selects legal targets and places units on the board. Decision traces show why an enemy chose a move, and runtime controls let us tune its behavior during play."
        },
        {
          "heading": "AI Interview Simulation Tool",
          "position": "Engineering Assistant",
          "dates": "Oct 2023 – Mar 2024",
          "body": "I built Python components that analyzed speech and text with PyTorch, torchaudio, Transformers and spaCy. The tool used those signals to give feedback on how an answer was structured and which terms the speaker used."
        },
        {
          "heading": "Anhui Yuntai Transportation Development Ltd.",
          "position": "Software Engineering Intern · Data Analyst Intern",
          "dates": "Summers 2022 & 2023",
          "body": "In 2023 I built mobile workflows for dispatch, vehicle rentals and fleet monitoring and connected them to the company’s ERP system. In 2022 I built a C++ reporting module and analyzed ridership, travel times and revenue to identify routes that needed schedule changes."
        },
        {
          "heading": "NYU VIDA Center",
          "position": "Incremental Code Analysis",
          "dates": "Sep 2025 – May 2026",
          "body": "I built a Python and Dask pipeline that follows Git history across branches and reuses results for unchanged files. Repeat scans went from hours to minutes. D3.js views show where duplicate code and dependency drift accumulate over time.",
          "group": "Research & lab projects"
        },
        {
          "heading": "NYU Game Innovation Lab",
          "position": "Design Voyager",
          "dates": "2025 – 2026",
          "body": "I implemented a Monte Carlo tree search playtester in Boardwalk to evaluate game mechanics proposed by a language model. Our team accepted 32 of 77 candidates and scored 190 combinations across eight measures, then compared the scores with human judgments."
        },
        {
          "heading": "Medical Image Classification",
          "position": "Research project · Proceedings of SPIE",
          "dates": "Jun – Aug 2021",
          "body": "I trained a convolutional neural network to classify histopathology images and integrated it into a research prototype. I co-authored “A new application in cancer diagnosis based on convolutional neural network,” published in Proceedings of SPIE."
        }
      ],
      "links": [
        {
          "label": "Open the card catalogue",
          "href": "/?trail=cards#study",
          "kind": "JiJi’s trail"
        },
        {
          "label": "Software engineering profile · December 2026",
          "href": "/myResume/Cody-Jiang-Engineering-Dec2026.pdf",
          "kind": "PDF"
        },
        {
          "label": "The Last Inquisition · Beta playtest",
          "href": "https://store.steampowered.com/app/4469140/The_Last_Inquisition/",
          "kind": "Steam"
        },
        {
          "label": "Research projects",
          "roomHref": "#observatory",
          "href": "/read.html#research"
        }
      ]
    },
    "album": {
      "title": "Off the Resume",
      "eyebrow": "STUDY / PHOTO ALBUM",
      "summary": "A few moments from GDC, graduation, and daily life.",
      "sections": [],
      "links": [
        {
          "label": "Join me for hot pot on the terrace",
          "href": "/?trail=supper#hall",
          "kind": "JiJi’s trail"
        }
      ],
      "media": [
        {
          "type": "image",
          "src": "/castle/media/gdc.webp",
          "width": 1000,
          "height": 1346,
          "alt": "GDC photograph",
          "caption": "GDC photograph",
          "fullSrc": "/MyPhotos/GDC1.JPG"
        },
        {
          "type": "image",
          "src": "/castle/media/graduation.webp",
          "width": 1000,
          "height": 1497,
          "alt": "Graduation photograph",
          "caption": "Graduation photograph",
          "fullSrc": "/MyPhotos/grad1.jpg"
        },
        {
          "type": "image",
          "src": "/castle/media/life-1.webp",
          "width": 1000,
          "height": 750,
          "alt": "Life photograph 1",
          "caption": "Life photograph 1",
          "fullSrc": "/MyPhotos/life1.jpg"
        },
        {
          "type": "image",
          "src": "/castle/media/life-2.webp",
          "width": 1000,
          "height": 750,
          "alt": "Life photograph 2",
          "caption": "Life photograph 2",
          "fullSrc": "/MyPhotos/life2.jpg"
        }
      ]
    },
    "voyager": {
      "title": "Design Voyager",
      "eyebrow": "NYU GAME INNOVATION LAB / 2025 – 2026",
      "summary": "How do you test a game rule that a language model just invented? At NYU’s Game Innovation Lab, I built a playtester to see how well its judgments matched human ratings.",
      "sections": [
        {
          "heading": "Automated playtesting",
          "body": "I implemented Monte Carlo tree search in Boardwalk and connected it to a Python pipeline that generates, runs, checks and stores proposed mechanics."
        },
        {
          "heading": "Comparing games",
          "body": "Our team accepted 32 of 77 candidate mechanics. We evaluated 190 combinations across eight measures and compared the results with human ratings."
        }
      ],
      "links": [],
      "media": []
    }
  }
};
