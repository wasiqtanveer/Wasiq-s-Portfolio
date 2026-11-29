// Featured work (the horizontal rail), each with its own page at /work/<slug>.
// `gallery` is optional: when present the browser frame cycles through the
// screens, each with its own address-bar label. `url` is the public link (null
// for private work); `page` is the write-up on the project's own page. Plain
// data only: the build (seo/staticPages.js) imports this file in Node too.
export const projects = [
  {
    slug: 'ads-console', tagline: 'Amazon ads, without Amazon Ads.', short: 'Ads Console', title: 'Ads Acceleration Console', status: 'Active',
    category: 'Client dashboard + data pipeline / Full stack', year: '2025 — now',
    description: 'The console behind an Amazon PPC agency. Clients and staff read campaign performance, change bids and budgets, launch campaigns and track rankings, fed every night by a pipeline from Amazon Ads, Keepa and Datarova.',
    tags: ['React 19', 'Cloudflare Workers', 'D1', 'MCP'], image: '/projects/ads-dashboard-controls.jpg',
    gallery: [
      { src: '/projects/ads-dashboard-controls.jpg', label: 'console · budget & bids', alt: 'Ads Acceleration console: campaign with daily budget, pause control, headline numbers and a sales and spend chart' },
      { src: '/projects/ads-dashboard-campaign.jpg', label: 'console · campaign detail', alt: 'Ads Acceleration console: campaign detail with a sales and spend chart' },
      { src: '/projects/ads-dashboard-campaigns.jpg', label: 'console · campaigns', alt: 'Ads Acceleration console: campaign list with spend, sales and ACOS' },
      { src: '/projects/ads-dashboard-builder.jpg', label: 'console · new campaign', alt: 'Ads Acceleration console: new campaign builder, review step' },
      { src: '/projects/ads%20acceleration.jpg', label: 'adsacceleration.com', alt: 'Ads Acceleration agency website' },
    ],
    url: 'https://adsacceleration.com', color: 'var(--exp-card-1)', name: 'ads console', mark: '↗',
    page: {
      intro: 'Ads Acceleration runs Amazon advertising for brands. The console is where its clients and team actually work: one place to read how every campaign is doing, act on it, and see the market around it, without opening Amazon Ads. It started as a marketing site with a small client area and grew into a full product used every day. I am its sole engineer: the website, the console and the data pipeline behind it.',
      sections: [
        { heading: 'What it does', body: ['Fifteen-plus screens, each answering a question an account manager asks daily.'], list: [
          'Overview: headline numbers, day-by-day charts, products and best-seller rank',
          'Reports for campaigns, keywords and targets, search terms (with root trends and coverage), products, match types, placements and a weekly view',
          'Portfolios, a full change history, and business reports on sales, products and search',
          'Organic rankings, alerts, an ASIN watch list and a campaign builder that launches new campaigns',
          'User management and an SOP library for the team',
        ] },
        { heading: 'How the data gets there', body: ['A Cloudflare Worker runs every night and pulls fresh data from Amazon Ads, Keepa and Datarova into a Cloudflare D1 database. The console reads from that store, so reports open instantly instead of waiting on Amazon’s APIs.'] },
        { heading: 'Access and safety', body: ['Every request goes through one access layer: each client sees only their own accounts and products, the team sees what it manages, and every action is written to an audit log. The console runs under a strict security policy, with every script, font and style self-hosted.'] },
        { heading: 'Claude can read it', body: ['The console has its own MCP server with OAuth sign-in, so Claude can answer questions about an account directly. Each tool calls an existing report as the signed-in person, so the same permissions apply, and a test fails if a new screen ships without being either exposed or deliberately left out. It is read-only by design.'] },
      ],
      stack: ['React 19', 'Vite', 'Cloudflare Pages', 'Cloudflare Workers', 'Cloudflare D1', 'Amazon Ads API', 'Keepa', 'Datarova', 'MCP', 'OAuth'],
      links: [{ label: 'Agency website', url: 'https://adsacceleration.com' }, { label: 'Console (client sign-in)', url: 'https://app.adsacceleration.com' }],
    },
  },
  {
    slug: 'nigraan', tagline: 'No cameras. Just WiFi.', short: 'Nigraan', title: 'Nigraan', status: 'In development',
    category: 'Final year project / IoT + machine learning', year: '2026 — now',
    description: 'No cameras. No wearables. Just WiFi. Two ESP32-S3 boards read how a body bends the WiFi signal between them; a model spots a fall, the app calls the patient, and a supervisor is alerted if nobody answers.',
    tags: ['ESP32-S3', 'ESP-IDF', 'Python', 'LSTM'], image: '/projects/nigraan/banner.svg', frame: false,
    gallery: [
      { src: '/projects/nigraan/banner.svg', label: 'nigraan', alt: 'Nigraan: fall detection from WiFi alone' },
    ],
    url: null, color: 'var(--exp-card-2)', name: 'nigraan', mark: '≋',
    team: ['Nasir Hayat', 'Kafayat Ullah Afridi'],
    page: {
      intro: 'Falls are one of the biggest risks for elderly people living alone, and help often arrives late. Cameras invade privacy, and wearables get forgotten on the charger. Nigraan (Urdu for caretaker, or watcher) uses the WiFi signal itself as the sensor: it works in the dark, needs nothing worn, and records no images.',
      sections: [
        { heading: 'How it works', list: [
          'Sense: one board sends a steady stream of WiFi packets; the other measures the Channel State Information (CSI) of each, how strongly every sub-channel arrived and how its phase shifted',
          'Detect: a body moving between the boards bends and reflects the signal. A fall leaves a distinct pattern, sudden movement then stillness near the floor, which an LSTM trained on our own recordings will recognise, with an SVM baseline for comparison',
          'Respond: on a fall, the mobile app places a voice check-in call to the patient. No answer, and the supervisor’s dashboard is alerted straight away',
        ], after: ['Raw signal data stays on the local machine. Only fall events and check-in results go to the cloud.'],
        image: { src: '/projects/nigraan/how-it-works.svg', alt: 'How Nigraan works: two ESP32-S3 boards sense a person through WiFi, a model detects the fall, the app calls the patient or alerts a supervisor', width: 1280, height: 600 } },
        { heading: 'Hardware', body: ['Two ESP32-S3 DevKitC-1 boards (16 MB flash, 8 MB PSRAM) with matched external antennas, linked directly over ESP-NOW with no router. The transmitter sends 100 packets a second; our receiver firmware streams CSI over USB at 3 Mbaud, about 80 packets a second with none dropped on the board.'],
          image: { src: '/projects/nigraan/esp32s3-board.webp', alt: 'ESP32-S3 DevKitC-1 N16R8 board with an external antenna', width: 382, height: 457, small: true } },
        { heading: 'Where it is now', body: ['The hardware, the ESP-IDF build pipeline, a live CSI viewer and recorder, and the full-rate receiver firmware are done, and movement sensing is verified (five of five crossings detected). Next: the dataset of falls, walking, sitting and an empty room; then the model, real-time detection, the Supabase and Firebase alerting, a React supervisor dashboard and a React Native patient app.'],
          image: { src: '/projects/nigraan/architecture.svg', alt: 'Nigraan system architecture: boards in the room, signal processing and the fall model on a local machine, Supabase and Firebase in the cloud, patient app and supervisor dashboard', width: 1280, height: 660 } },
        { heading: 'Team', body: ['Built with Nasir Hayat and Kafayat Ullah Afridi as our final year project.'] },
      ],
      stack: ['ESP32-S3', 'ESP-IDF 5.5', 'Espressif esp-csi', 'ESP-NOW', 'Python 3.12', 'LSTM', 'SVM', 'Supabase', 'Firebase Cloud Messaging', 'React', 'React Native'],
      links: [],
      note: 'The repository is private while the project is in development.',
    },
  },
  {
    slug: 'paper-vault', tagline: 'Every paper, kept.', short: 'Paper Vault', title: 'Paper Vault', status: 'Maintained',
    category: 'Digital product / Full stack', year: '2025',
    description: 'Good knowledge deserves to be shared. A moderated archive where students upload past exam papers, moderators approve them, and what survives becomes a searchable, permanent vault.',
    tags: ['React', 'Supabase', 'Cloudflare R2'], image: '/projects/Paper%20Vault.jpg',
    url: 'https://paper-vault-ivory.vercel.app/', color: 'var(--exp-card-3)', name: 'Paper Vault', mark: '¶',
    page: {
      intro: 'Past papers exist. They are just scattered across a hundred phone galleries, three dead group chats and one senior who graduated. Paper Vault puts them in one place: every paper tagged with subject, teacher, year, semester and exam type, and every upload reviewed by a person before anyone else sees it.',
      sections: [
        { heading: 'The idea', body: ['An open archive fills up with junk. A closed one never fills up at all. Paper Vault sits in between: anyone signed in can contribute, and nothing goes public until a moderator approves it. Students can report a bad paper, which sends it back to the queue, and every moderation action is recorded in an activity log.'] },
        { heading: 'Built for a phone on campus wifi', body: ['A photographed exam paper is 3 to 5 MB. Paper Vault compresses it in the browser before upload, down to a few hundred KB, so a student can contribute in seconds and the vault stays cheap to host and fast to browse.'] },
        { heading: 'Who can do what', body: ['Four levels of access, each a strict superset of the one before: students browse, search, upload and report; moderators approve, reject and resolve reports; admins manage users, subjects, teachers and the Hall of Fame. The rules live in the database’s row-level security, not just the interface.'] },
      ],
      stack: ['React', 'Vite', 'Supabase', 'Postgres row-level security', 'Cloudflare R2'],
      links: [{ label: 'Open Paper Vault', url: 'https://paper-vault-ivory.vercel.app/' }, { label: 'Source on GitHub', url: 'https://github.com/wasiqtanveer/Paper-Vault' }],
    },
  },
  {
    slug: 'cr-attendance', tagline: 'Thirty seconds a class.', short: 'CR Attendance', title: 'CR Attendance', status: 'Maintained',
    category: 'Progressive web app / Full stack', year: '2025',
    description: 'From a personal fix to a daily tool. Class representatives mark a class in thirty seconds, import the roster from Excel, and export a styled report the teacher will actually accept.',
    tags: ['React 19', 'Supabase', 'PWA'], image: '/projects/CR%20attendance%20app.jpg',
    url: 'https://crattendanceapp.vercel.app/login', color: 'var(--exp-card-4)', name: 'CR Attendance', mark: '✓',
    page: {
      intro: 'Every class rep keeps attendance in a notebook, a WhatsApp thread or a spreadsheet on one laptop, and at the end of the semester someone turns forty scribbled columns into a percentage table. CR Attendance is built for a phone, in a corridor, with one bar of signal: tap names, and everything downstream is already done.',
      sections: [
        { heading: 'Marking that survives bad signal', body: ['A compact tap list with progress, an unmarked filter and undo for bulk marking. Marks save as you tap: a local queue keeps pending changes across refreshes and retries them on reconnect, and the screen shows when anything is still unsynced.'] },
        { heading: 'History, import and export', body: ['Every past session with an attendance trend and a per-student ranking, so a rep can see who is at risk, against a threshold set per course. Rosters import from Excel or CSV with duplicate and invalid rows flagged first, and reports leave as real, styled Excel files.'] },
        { heading: 'Installs like an app', body: ['A web manifest and service worker let it open full screen from the home screen. Row-level security in Postgres is the authorization layer, and an authenticated Edge Function handles account deletion without exposing the service key.'] },
      ],
      stack: ['React 19', 'Vite', 'Supabase', 'Postgres row-level security', 'SWR', 'Recharts', 'Framer Motion', 'PWA'],
      links: [{ label: 'Open CR Attendance', url: 'https://crattendanceapp.vercel.app/login' }, { label: 'Source on GitHub', url: 'https://github.com/wasiqtanveer/CR_Attendance_App-V2.0' }],
    },
  },
];

// Everything else. `words` is the typographic fallback shown when there is no image.
export const experiments = [
  { title: 'Notely — 10Pearls Shine', type: 'Internship project / MERN', description: 'Built for the 10Pearls Shine internship, Cohort 9. A note-taking app with rich text, live search, pinning and a 7-day trash. Plain SQL, 116 tests, and a passed SonarQube quality gate.', image: '/projects/notely-dashboard.jpg', url: 'https://github.com/wasiqtanveer/10Pearls-Shine-Internship-Project-Cohort-9', words: ['WRITE', 'PIN', 'FIND'] },
  { title: 'Graft', type: 'Product redesign / Full stack', description: 'A study of an AI image generator, rebuilt around one idea: the prompt is the artifact. Prompts fork like code and keep their lineage, with a real database and API behind them.', image: '/projects/graft.jpg', url: 'https://higgsfield-rebuild.vercel.app', words: ['WRITE', 'FORK', 'TRACE'] },
  { title: 'coldstart', type: 'Python / Automation', description: 'Brand name in, verified work email out. Finds the company, the person and the address format from public sources only, with no paid data vendor and no API key.', image: '/projects/coldstart.svg', url: 'https://github.com/wasiqtanveer/coldstart', words: ['FIND', 'LEARN', 'VERIFY'] },
  { title: 'Full Scale', type: 'Design concept / 3D', description: 'A furniture showroom drawn as an architect’s floor plan, one you walk through rather than scroll past.', image: '/projects/fullscale.jpg', url: 'https://wasiqtanveer.github.io/FullScale-Showroom/', words: ['DRAW', 'WALK', 'BUILD'] },
  { title: 'WhatsApp Moderation Bot', type: 'Automation', description: 'A pluggable rule engine that keeps group conversations in order.', image: '/projects/whats%20app%20bot.jpeg', url: 'https://github.com/wasiqtanveer/whatsapp-ai-moderator', words: ['MODERATE', 'AUTOMATE', 'SIMPLIFY'] },
  { title: 'Amazon Organic Rank Tracker', type: 'Python / GitHub Actions', description: 'Daily organic and sponsored positions for every keyword and ASIN, scraped on a schedule and logged straight into Google Sheets.', words: ['SEARCH', 'RANK', 'LOG'] },
  { title: 'Amazon BSR Tracker — Slack', type: 'Python / Slack', description: 'Daily product-rank updates that arrive in Slack, automatically.', image: '/projects/slack%20bsr.png', url: 'https://github.com/wasiqtanveer/bsr-tracker', words: ['RANK', 'TRACK', 'NOTIFY'] },
  { title: 'Amazon BSR Tracker — Sheets', type: 'Python / Google Sheets', description: 'A hands-free ranking dashboard, powered by Keepa, Python, and scheduled updates.', url: 'https://github.com/wasiqtanveer/bsr-tracker-sheets', words: ['TRACK', 'SYNC', 'REPEAT'] },
  { title: 'SQP Intelligence Dashboard', type: 'Browser tooling', description: 'Turning Amazon search reports into an interactive view of market share.', words: ['SEARCH', 'ANALYZE', 'COMPARE'] },
  { title: 'Ad Group History Chart', type: 'Data visualization', description: 'Performance history and change events, right inside Amazon Ads.', image: '/projects/Adgroup%20chart.jpg', words: ['CHART', 'TRACK', 'UNDERSTAND'] },
  { title: 'Library Management System', type: 'Web application', description: 'A React application for organizing library records and everyday library operations.', url: 'https://wasiqtanveer.github.io/Library-Management-System-V-1.0/', words: ['BORROW', 'RETURN', 'ORGANIZE'] },
];

export const projectBySlug = (slug) => projects.find((project) => project.slug === slug);
/** Where a featured card leads: its own page. */
export const projectPath = (project) => `/work/${project.slug}`;

const NUMBER_WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
/** "fourteen" for 14; falls back to digits past twenty. */
export const numberWord = (n) => NUMBER_WORDS[n] ?? String(n);
/** Zero-padded two-digit index: 4 -> "04", 14 -> "14". */
export const pad2 = (n) => String(n).padStart(2, '0');
