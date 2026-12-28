const express = require('express');
const {buildSchema} = require('graphql');
const {createHandler} = require('graphql-http/lib/use/express');
const app = express();
const schema = buildSchema(`
  type Student { name: String!, age: Int! }
  type Query { hello: String!, students: [Student!]! }
`);
const rootValue = {
  hello: () => 'Hello World',
  students: () => [{name:'Rahul', age:20}, {name:'Asha', age:22}]
};
app.all('/graphql', createHandler({schema, rootValue}));
app.get('/', (req, res) => res.redirect('/graphql?query=' + encodeURIComponent('{ hello students { name age } }')));
app.listen(3000, () => console.log('http://localhost:3000'));
