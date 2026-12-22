# FELLOW — final local showcase

## Start in Visual Studio Code
1. Extract this ZIP.
2. Open the FELLOW folder containing package.json in VS Code.
3. Open Terminal → New Terminal.
4. Use Node.js 22.12+ (or later supported LTS).
5. Run:

```bash
npm install
npm run dev
```

Open the localhost URL printed by Vite. The development command enables the demo automatically. No Supabase, email service or sender domain is required.

## Demo login
- Student: demo.student@bic.edu.pk / student123
- Admin: demo.admin@bic.edu.pk / admin123
- Mentor: demo.mentor@bic.edu.pk / mentor123

The verification code is shown on-screen. The student is assigned to UoL Year 2. All latest showcase updates are included: refined interface, own timetable, Senior Guides, campus-wide Common Room, module chats, events, LOGIC UNLOCKED '26 and administrator banner crop/zoom/position editor.

## Check the code
```bash
npm test
npm run build
```

This is the browser-local demo, not a real-user production system. The API files and blank environment example are retained for development, but do not provide shared data or real email verification by themselves. Do not use real student records or actual passwords in the demonstration.

No GitHub Pages build is included.
