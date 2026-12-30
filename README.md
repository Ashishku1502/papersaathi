# PaperSaathi (low-RAM version, no local AI model)
1. Install Node.js 22+
2. Get a free API key at https://aistudio.google.com
3. Copy .env.example to .env and paste your key
4. `npm install` then `npm start`, open http://localhost:3000

MONGODB_URI=memory loses data on restart. Use a free Atlas connection string to keep it.
Free tier: Google may use your content to improve its products. Use sample or dummy documents only.
