# Smartcare Queue

Patient appointment and token/queue management website (plain HTML, CSS, JavaScript - no build step).

## Run
Open `index.html` in any browser, or serve the folder:

    python3 -m http.server 8000

## Files
- index.html - page shell
- style.css - styling (light/dark theme)
- script.js - app logic

## Features
- Book appointment and get a token (e.g. G-004)
- Track token by token number or mobile number
- Live queue board for all departments
- Reception console: call next, skip, walk-in tokens

## Customize
- Doctors and departments: edit the `DEPTS` object at the top of script.js
- Average consultation time: `AVG` in script.js (minutes)
- Data is stored in the browser (localStorage). For multi-device sync, connect a backend/database.

<img width="1200" height="1600" alt="WhatsApp Image 2026-11-26 at 8 59 23 PM" src="https://github.com/user-attachments/assets/1286370d-9f5f-4460-89e5-3b41649877d1" />
<img width="1200" height="1600" alt="WhatsApp Image 2026-11-26 at 9 02 53 PM" src="https://github.com/user-attachments/assets/8a8a2ece-41a8-430c-9b8a-5b55a8839e26" />
