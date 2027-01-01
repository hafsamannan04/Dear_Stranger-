# Dear Stranger

Dear Stranger is our MERN stack web app for the Web Apps assessment. Writers can keep a private diary or submit anonymous letters for approval. Readers can browse approved letters and leave kind replies without creating an account.

## How to run the project

Make sure Node.js and npm are installed before starting (we used Node.js 24 during development).

Download and extract the ZIP file, or clone the `mern-integration` branch from GitHub. Open the project folder in VS Code.

### Step 1 - Set up the server

Open a terminal in the project folder and enter:

```powershell
cd server
npm ci
```

Inside the server folder, make a copy of `.env.example` and name the copy `.env`. Fill in the required values:

- MONGODB_URI: database connection string provided privately by the team.
- SESSION_SECRET: your own long random secret.
- PORT: 5000.

You can generate your session secret in the terminal using:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Check the example file for any additional settings, such as Google sign-in. Database access must be allowed in MongoDB Atlas before running the server.

Now run:

```powershell
npm run dev
```

To check whether the database is connected, open:

http://127.0.0.1:5000/api/health

You should see:

```json
{"status":"ok","database":"connected"}
```

### Step 2 - Run the website

Keep the server terminal running. Open another terminal in the project folder and enter:

```powershell
cd client
npm ci
npm run dev
```

Open the link shown in the terminal (usually http://127.0.0.1:5173).

You can now enter as a reader or create a writer account. Moderator access requires an authorised moderator account, which can be provided privately by the team.

### If the website doesn't work

- Check that both terminals are running.
- If MongoDB isn't connecting, check the connection string and Atlas IP access.
- If the port is already in use, stop the old server and run it again.

The actual `.env` file and `node_modules` are not included in the ZIP. This is why the setup steps above are needed. Please keep database credentials private.
