# Summit score service

The game is configured to use the public service at the origin in online.js. GET /board returns up to 100 ranked personal bests. The server issues an anonymous racing alias, checks the order of all fifteen stage markers and compares reported active time with server time after pauses. It does not validate physics replays. No real names or account registration are required.

To self-host, bind a D1 database as DB, apply schema.sql to a new database, and deploy worker.mjs. wrangler.json.example is included. Set SCORE_ORIGIN in online.js to your deployed HTTPS origin before packaging the game.
