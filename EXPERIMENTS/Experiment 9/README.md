# Experiment 9 - Student REST API
Build an Express REST API backed by MongoDB.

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
