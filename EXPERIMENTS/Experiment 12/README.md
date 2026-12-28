# Experiment 12 - Student Management System
Manage student records using React, Express and MongoDB. Containerize and deploy the app.

## Run in VS Code
Open this folder in a terminal with Node.js 22 or 24 LTS and npm installed.
Start MongoDB locally on port 27017 or set MONGODB_URI in your terminal to an Atlas connection string. Use a practice database.

```powershell
npm install
npm run build
npm start
```

Open http://localhost:3000 to add, search, edit and delete students. Rebuild after changes to client/.

## REST API
server.js connects to MongoDB. routes/students.js implements GET and POST /students and PUT and DELETE /students/:id.

In another PowerShell terminal, run the following in order.
```powershell
$url = 'http://localhost:3000/students'
$s = Invoke-RestMethod $url -Method Post -ContentType 'application/json' -Body '{"name":"Asha","age":21}'
Invoke-RestMethod $url
Invoke-RestMethod "$url/$($s._id)" -Method Put -ContentType 'application/json' -Body '{"name":"Asha","age":22}'
Invoke-RestMethod "$url/$($s._id)" -Method Delete
```
Check that the returned age changes to 22 and the delete succeeds.

## Publish this project to GitHub
Copy this experiment outside any existing repository. Create an empty repository on GitHub and replace YOUR_USERNAME and YOUR_REPO below. Run in the copied project folder.
```powershell
git init
git add .
git status
git commit -m "Add student management project"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
git push -u origin main
```
Verify that README.md, .gitignore, package.json, server.js and routes/students.js appear online and no secrets or node_modules are included.

## Docker
With Docker Desktop running, stop the local Node server and run these commands in this folder. Compose starts a separate MongoDB database with a persistent volume.
```powershell
docker compose up --build -d
docker compose ps
docker compose logs app
```
Open http://localhost:3000 and test the app. Stop both containers with `docker compose down`.

To build and run only the app image with Atlas, set MONGODB_URI in PowerShell first and stop Compose.
```powershell
docker build -t fsd-students .
docker run --rm -p 3000:3000 -e MONGODB_URI fsd-students
```

## Render deployment
1. Create a MongoDB Atlas database user with read/write access to studentDB. Add the Render service's outbound IP ranges in Atlas Network Access. Use the Atlas connection string with URL-encoded credentials.
2. In Render create a Web Service from the GitHub repository. Select Docker and the folder containing Dockerfile as the root. Use the default Docker command.
3. Add MONGODB_URI as a secret environment variable. Render supplies PORT. Deploy, then open the service URL and test add, search, edit, reload and delete with sample data.
4. The React build is served by Express on the same origin. Only the app container runs on Render. Keep this unauthenticated demo free of personal data and take it offline after testing.
