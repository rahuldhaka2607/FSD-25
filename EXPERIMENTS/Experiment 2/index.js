const fs = require('node:fs/promises');
const file = require('node:path').join(__dirname, 'workshop-note.txt');
async function main() {
  await fs.writeFile(file, 'FSD', {flag: 'wx'});
  console.log('Created', file);
  console.log('Read:', await fs.readFile(file, 'utf8'));
  await fs.appendFile(file, ' Workshop');
  console.log('Updated:', await fs.readFile(file, 'utf8'));
  await fs.unlink(file);
  console.log('Deleted');
}
main().catch(console.error);
