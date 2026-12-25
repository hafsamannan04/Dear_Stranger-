# Study Tasks - a beginner MERN app

Add, view and delete short study tasks. React runs in the browser, Express runs in Node.js, and Mongoose stores documents in MongoDB. This is a local classroom app with no accounts; everyone using the same database sees the same tasks. Use your own practice database.

## Learning outcomes

By the end, you should be able to connect an Express server to MongoDB, explain the four MERN layers, send GET/POST/DELETE requests from React, validate input on the server, and demonstrate that saved data survives a page refresh and server restart.

Suggested pace: 20 minutes setup, 25 minutes backend, 25 minutes frontend, 20 minutes testing and explanation. Allow extra time for first-time Atlas setup. The PDF includes all authored code and a guided class activity. The ZIP is the complete working solution; it contains no unfinished TODOs.

## 1. Install and check the tools

Use Node.js 24.x for this class project (choose version 24 on https://nodejs.org/en/download), VS Code and a modern browser. Node includes npm. Close and reopen your terminal after installing Node.

In PowerShell:

```powershell
node -v
npm -v
```

Expect Node v24.x.x and an npm version number. The package files deliberately use a fixed classroom version range. Do not run a new Vite scaffolder or update the supplied dependencies during this exercise.

## 2. Extract and open the project

Extract the ZIP using Windows 'Extract All'. Open the extracted MERN_Study_Tasks folder in VS Code. It contains README.md, server and client. Do not run the project inside the ZIP preview. Open Terminal > New Terminal; the terminal should start in MERN_Study_Tasks.

Important files:

| File | Purpose |
| --- | --- |
| server/index.js | MongoDB connection, task schema and API routes |
| server/.env.example | Safe template; copy to .env and enter your URI |
| server/package.json | Server dependencies and start commands |
| client/src/App.jsx | React task form, list and fetch requests |
| client/src/style.css | Page layout and colours |
| client/src/main.jsx | Mounts React in the root element |
| client/index.html | HTML entry page |
| client/vite.config.js | Development server and API proxy |
| package-lock.json in each folder | Exact dependency tree for npm ci |

## 3. Prepare MongoDB Atlas (main route)

1. Sign in at https://cloud.mongodb.com. Open your project and use an available practice cluster, or create one using your tutor's approved plan. Wait until it is ready.
2. In Database Access / Database Users, create a password database user. Give it readWrite access to the database mern_study_tasks using the specific privileges option. Record the database username and password privately. This is separate from your Atlas website login. If you forgot the password, edit the database user and reset it.
3. In Network Access / IP Access List, add your current public IP address and save. Repeat when you change network. Use the current-IP option for this exercise.
4. On your cluster select Connect > Drivers > Node.js. Copy the whole connection string, including its options.
5. Replace the username and password placeholders with your DATABASE user's values. Remove the angle brackets. Percent-encode reserved characters in the password, for example @ becomes %40 and # becomes %23. Encode only the credential values, not the whole URI.

Menu wording can vary. The server fixes the app database name to mern_study_tasks; Mongoose will use the tasks collection. You will see a saved task after your first successful insert. An empty database may not yet appear in the data browser.

If Atlas is blocked by your network, use the local option in section 10 instead. Choose one database route, then continue with section 4.

## 4. Configure and start the backend

Terminal 1, starting in MERN_Study_Tasks:

```powershell
cd server
npm ci
Copy-Item .env.example .env
```

Open server/.env in VS Code. Keep PORT=5000. Replace the whole example MONGODB_URI value with your real connection string. Save the file. Do not leave REPLACE or <db_password> in it. Do not put this value in React files. The template is not a working connection string.

The two variable names must be exactly PORT and MONGODB_URI. Ensure the file is named .env, not .env.txt. The app uses Node's --env-file option, so dotenv is not required.

Now, still in server:

```powershell
npm run dev
```

Expected messages:

```text
MongoDB connected: mern_study_tasks
API ready: http://127.0.0.1:5000/api/health
```

Open http://127.0.0.1:5000/api/health in your browser. Expect:

```json
{"status":"ok","database":"connected"}
```

Checkpoint: do not continue until this works. The route actually pings MongoDB. A startup failure prints the error type and useful detail. After changing .env, stop with Ctrl+C and run npm run dev again. Leave this terminal running.

## 5. Start React in a SECOND terminal

In VS Code choose Terminal > New Terminal. Start in MERN_Study_Tasks, not server. If necessary select the project folder again. Run:

```powershell
cd client
npm ci
npm run dev
```

Open http://127.0.0.1:5173. Do not double-click index.html. Expect 'Connected. Tasks loaded from MongoDB.' and the Study Tasks form. Add 'Revise React state'. It should appear with a Delete button.

The Vite development proxy forwards /api requests to port 5000. React never receives your database password. Keep both terminals running. If you change port 5000, update the proxy target in client/vite.config.js as well and restart Vite.

On macOS/Linux, replace Copy-Item .env.example .env with cp .env.example .env. The other project commands are the same. On Windows, if npm.ps1 is blocked, use npm.cmd in place of npm; no machine-wide policy change is needed.

## 6. Understand the code before editing

- MongoDB is the database; each task is a document with text, an automatically generated _id, createdAt and updatedAt.
- Express defines URLs and HTTP methods. Node.js runs this server outside the browser. Mongoose adds a schema and methods for talking to MongoDB.
- React uses useState to remember input and display data. useEffect loads saved tasks when the component mounts. Its cleanup avoids setting state after unmounting.
- fetch sends a request; await waits for its result. response.json() reads JSON. JSON.stringify converts the outgoing object into JSON text.
- The server trims and validates text even if the browser was bypassed. Only a string of 1-80 characters is accepted.
- setTasks changes the screen after a successful response. Task.create and findByIdAndDelete change the database. They are different jobs.
- The client uses task._id for the React key and DELETE URL. Deleting by array position would not identify the database document reliably.

API contract:

| Method and path | Meaning | Successful response |
| --- | --- | --- |
| GET /api/health | Ping the database | 200; connection status |
| GET /api/tasks | Read newest tasks first | 200; array of tasks |
| POST /api/tasks | Create from {"text":"Read chapter 1"} | 201; saved task with _id |
| DELETE /api/tasks/:id | Remove one MongoDB document | 200; message |

The app implements create, read and delete. Updating a task is an extension, so this is not yet a full CRUD app. Database errors return 503; invalid input/ID returns 400; an absent valid task ID returns 404.

Trace one click: form submit -> addTask -> POST /api/tasks -> Task.create -> MongoDB -> JSON response -> setTasks -> React displays the saved task. In development the browser request goes through Vite's proxy.

## 7. Prove that it works

1. Add two different tasks. Both must appear.
2. Refresh the browser. Both must still appear: React loaded them again from MongoDB.
3. In Atlas Browse Collections / Data Explorer, open mern_study_tasks > tasks and refresh. Find matching text and _id values. If using local MongoDB, use Compass with your local URI instead.
4. Delete one task and refresh. It must remain deleted. Refresh the database view too.
5. Type spaces and click Add task. Expect 'Please enter a task.' and no new document.
6. Stop ONLY the backend with Ctrl+C. Restart it with npm run dev. Reload the browser. Your remaining task must still appear. Keep the same database URI.
7. Stop the backend again and refresh the page. Expect the connection message; Add stays disabled. Restart the backend and reload to recover.

Optional server validation check: leave both app terminals running and open a third PowerShell terminal. This bypasses the React input limit:

```powershell
$body = @{ text = ('x' * 81) } | ConvertTo-Json
Invoke-RestMethod -Uri 'http://127.0.0.1:5000/api/tasks' `
  -Method Post -ContentType 'application/json' -Body $body
```

Expect an HTTP 400 error containing 'Enter 1 to 80 characters.' That is the intended rejection. No document should be added.

## 8. Class activity (25-30 minutes)

Work in pairs, changing roles halfway. Save each change and check it in the browser.

1. Personalise (5 min): change the heading in App.jsx to 'My Learning Goals' and change the main button colour in style.css. Explain why no database change is required.
2. Trace (5 min): add 'Explain fetch to my partner', then show its document in MongoDB. Write down the HTTP method, URL, request body and returned _id. Do not submit your URI.
3. Change a rule (10 min): increase the task limit to 120. Update four places: schema maxlength, route length check and server error text in server/index.js, plus maxLength in client/src/App.jsx. Restart the server, then test 100 characters (accept) and 121 (reject through the API). Keep the browser and backend rules consistent.
4. Explain (5 min): refresh after adding a task and explain why the data remains. Identify the line that writes to MongoDB and the line that updates React state.

Rule-change hint: change maxlength: 80 to 120, text.length > 80 to > 120, the message to 'Enter 1 to 120 characters.', and maxLength={80} to {120}. Update the schema, not only the form. To test 121 through PowerShell, change 81 in the validation command to 121.

Submit: two app screenshots (after add and after reload), a redacted database screenshot, the modified source files excluding .env and node_modules, and a short explanation of the request journey. Success means saved tasks survive reload, deletion persists and server validation rejects invalid data.

Optional extension after the core activity: add a completed Boolean field and a PATCH route to update it. You will need a checkbox in React and an update to the schema, API and state. This extension is not part of the supplied solution.

## 9. Troubleshooting

| Symptom | What to check |
| --- | --- |
| Cannot find package 'express' | Terminal must be in server; run npm ci there. Client dependencies are separate. |
| .env not found / Set MONGODB_URI | Copy the template to server/.env, edit, save and start from server. Show file extensions to catch .env.txt. |
| Authentication failed | Check the DATABASE username/password and permissions; reset that user's password if necessary. Encode reserved characters. |
| querySrv ECONNREFUSED / ENOTFOUND | DNS/SRV lookup failed before password verification. Use the DNS steps below. |
| Server selection timeout | Check cluster availability, current public IP access and network access to Atlas. |
| ECONNREFUSED 127.0.0.1:27017 | Local MongoDB service is stopped or not installed. Compass alone is not the database server. |
| Cannot load tasks / proxy error | Backend must be running on 5000; check /api/health first, then reload React. |
| EADDRINUSE / port already in use | Stop the previous server/Vite instance in its terminal; do not start duplicates. |
| npm.ps1 cannot be loaded | Use npm.cmd ci / npm.cmd run dev in PowerShell. |

For the SRV error: in Atlas Connect > Drivers, turn off 'SRV Connection String' if available and copy the entire generated mongodb:// string, including all hosts and options. Do not simply replace mongodb+srv with mongodb in the old URI. Try an approved alternative network, then update the allowed IP. If DNS or outbound database access is blocked, ask campus IT or use local MongoDB. Changing the password alone cannot fix a DNS lookup failure.

When asking for help, share the error type/message with credentials removed. Never share .env or the full URI. Keep .env in server only; the supplied .gitignore excludes it from Git.

## 10. Local MongoDB option (Windows)

Use this instead of Atlas if your tutor chooses local databases. The app code stays the same.

1. Follow MongoDB's official Windows Community 8.0 installation guide (link below) on a supported Windows system. Download the Community Server MSI, choose Complete, and keep 'Install MongoD as a Service' enabled. Lab computers may need an administrator to install it.
2. In Windows Services, check that MongoDB is Running. Start it if needed. MongoDB Compass is an optional viewer; installing Compass by itself does not install the database service.
3. In server/.env use these values:

```text
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/mern_study_tasks
```

4. Stop and restart the backend, then repeat /api/health and the add/reload/delete checks. Use Compass to connect with that same local URI and inspect mern_study_tasks > tasks. Local and Atlas databases hold separate data; switching URI does not copy your tasks.

Keep this unauthenticated local database on your own machine with its default loopback binding. The classroom app has no authentication and is intended for local development.

## 11. Starting again next lesson

You do not need npm ci again unless dependencies change or node_modules is missing. Open two terminals at the project root:

Terminal 1: cd server, then npm run dev.

Terminal 2: cd client, then npm run dev.

Open http://127.0.0.1:5173. Stop each process with Ctrl+C when finished. Stop the web servers without deleting the database to keep your data.

To check the React production build, run npm run build inside client. This creates client/dist; it does not launch or deploy the API. The supplied proxy belongs to the Vite development server. Hosting and login features are outside this beginner exercise.

## Official references

- Node.js downloads: https://nodejs.org/en/download
- React state: https://react.dev/learn/state-a-components-memory
- Express routing: https://expressjs.com/en/guide/routing.html
- Mongoose connections: https://mongoosejs.com/docs/connections.html
- Vite guide: https://vite.dev/guide/
- Atlas application connection: https://www.mongodb.com/docs/atlas/driver-connection/
- Atlas database users: https://www.mongodb.com/docs/atlas/security-add-mongodb-users/
- Atlas connection troubleshooting: https://www.mongodb.com/docs/atlas/troubleshoot-connection/
- MongoDB Community Windows 8.0: https://www.mongodb.com/docs/v8.0/tutorial/install-mongodb-on-windows/

The supplied lockfiles pin the tested classroom packages. Keep them. npm ci installs the locked tree; node_modules and dist are generated and intentionally excluded from the ZIP.
