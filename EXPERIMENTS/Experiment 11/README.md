# Experiment 11 - Docker App
Build and run a Dockerized Node.js + MongoDB API.

## Run in VS Code
Open this folder in a terminal with Node.js 22 or 24 LTS and npm installed.
Start MongoDB locally on port 27017 or set MONGODB_URI in your terminal to an Atlas connection string. Use a practice database.

```powershell
npm install
npm start
```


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
