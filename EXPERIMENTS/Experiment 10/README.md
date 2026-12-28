# Experiment 10 - GitHub Project
Prepare and publish a clean MongoDB + Express repository.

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
