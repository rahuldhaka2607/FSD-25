# Experiment 5 - HTTP Routes
Handle GET, POST, PUT and DELETE with the built-in Node HTTP module. Data resets on restart.

## Run in VS Code
Open this folder in a terminal with Node.js 22 or 24 LTS and npm installed.


```powershell
npm start
```


In another PowerShell terminal, run the following in order.
```powershell
$url = 'http://localhost:3000/students'
$s = Invoke-RestMethod $url -Method Post -ContentType 'application/json' -Body '{"name":"Asha","age":21}'
Invoke-RestMethod $url
Invoke-RestMethod "$url/$($s._id)" -Method Put -ContentType 'application/json' -Body '{"name":"Asha","age":22}'
Invoke-RestMethod "$url/$($s._id)" -Method Delete
```
Check that the returned age changes to 22 and the delete succeeds.
