const EventEmitter = require('node:events');
class Greeter extends EventEmitter {
  greet(name) { this.emit('greet', name); }
  exit() { this.emit('exit'); }
}
const app = new Greeter();
app.on('greet', name => console.log('Hello, ' + name));
app.once('exit', () => console.log('Goodbye'));
app.greet('Rahul');
app.exit();

const button = new EventEmitter();
button.on('click', event => console.log('Clicked', event.target));
button.emit('click', {target: 'Save button'});

console.log('Start');
setTimeout(() => console.log('Timeout'), 0);
setImmediate(() => console.log('Immediate'));
process.nextTick(() => console.log('Next tick'));
console.log('End');
