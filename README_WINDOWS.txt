========================================================================
    AURA MOTORS INDIA - 3D CAR RENTAL WEB APPLICATION
========================================================================
Welcome to the AURA Motors India full-stack project!
This project is pre-configured to run effortlessly on Windows.

------------------------------------------------------------------------
QUICK START (3 SIMPLE STEPS)
------------------------------------------------------------------------
STEP 1: INSTALL NODE.JS (If not already installed)
  - Download and install the LTS version of Node.js from:
    https://nodejs.org
  - Check "Automatically install the necessary tools" if prompted.

STEP 2: RUN 1-CLICK DEPENDENCY INSTALLER
  - Double-click "INSTALL_WINDOWS.bat" in this folder.
  - This automatically installs all required packages for both the
    Express backend and React/Vite frontend.

STEP 3: LAUNCH THE APPLICATION
  - Double-click "START_WINDOWS.bat".
  - This starts both servers and automatically opens:
    http://localhost:5173 in your default web browser!

------------------------------------------------------------------------
WHAT'S INCLUDED IN THIS PACKAGE
------------------------------------------------------------------------
- /client: React 18 + Vite + Tailwind CSS + Lucide Icons + Three.js
- /server: Node.js + Express REST API (with mock/fallback database)
- /database: MySQL schema (schema.sql) and initial seed data
- /client/public/cars: 16 high-resolution Indian car models
- INSTALL_WINDOWS.bat: One-click package installer for Windows
- START_WINDOWS.bat: One-click launcher for frontend + backend
- SYSTEM_DESIGN.md: Comprehensive architectural & engineering blueprint
- README_WINDOWS.txt: This quick-start guide

------------------------------------------------------------------------
PROJECT FEATURES
------------------------------------------------------------------------
1. Jesper Landberg-inspired 3D Interactive Showcase with smooth carousel
2. 16 Popular Indian Vehicles across 5 categories:
   - SUVs: Mahindra Thar, Scorpio-N, XUV700, Tata Harrier, Toyota Fortuner
   - Compact SUVs: Tata Nexon, Hyundai Creta
   - Sedans: Honda City, Skoda Slavia, Hyundai Verna
   - Luxury: BMW 3 Series Gran Limousine, Mercedes-Benz GLA
   - Hatchbacks & EVs: Maruti Swift, Tata Tiago, Hyundai i20, MG ZS EV
3. Dual-mode hover navigation (middle left/right switches smoothly)
4. Comprehensive filters by fuel type (Petrol, Diesel, EV), transmission, and price
5. Real-time booking modal with pricing calculations & security deposit
6. System Design Document with high-level architecture, ER diagrams, and scaling

------------------------------------------------------------------------
TROUBLESHOOTING
------------------------------------------------------------------------
Q: Port 5000 or 5173 is already in use?
A: You can terminate processes using those ports or restart your PC.

Q: Do I need to install MySQL server?
A: NO! The backend automatically falls back to built-in in-memory / mock
   data if MySQL is not running, so you can test all features right away!
   If you DO have MySQL, configure credentials in /server/config/db.js.

========================================================================
Enjoy developing with AURA Motors India!
========================================================================
