
  # Sip & Dare App UI Design

  This is a code bundle for Sip & Dare App UI Design. The original project is available at https://www.figma.com/design/SRZmt4G7XFff6woucLnmvb/Sip---Dare-App-UI-Design.

  ## Running the code

  Run `npm i` to install the dependencies.

  Run `npm run dev` to start the development server.
  
  # Structure

Sip & Dare App/
├── .env                        # [NEW] Your Google Sheet URLs (VITE_...)
├── src/                        # Your Source Code
│   ├── main.tsx                # Entry point
│   ├── config.ts               # [NEW] Centralized config for Sheet URLs
│   ├── app/                    # Logic for screens (Landing, Setup)
│   ├── styles/                 # Tailwind and global CSS
│   └── games/                  # Game-specific logic
│       ├── SipAndDare/         # Original game components
│       └── TruthOrTruth/       # [NEW] New game components
├── guidelines/
│   └── Guidelines.md           
├── index.html                  # Main HTML template
├── package.json                # Dependencies (React, Vite, etc.)
├── postcss.config.mjs          # CSS processing config
├── vite.config.ts              # Vite configuration (Base path = '/')
├── README.md                   
└── ATTRIBUTIONS.md