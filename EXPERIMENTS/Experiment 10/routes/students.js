const {Router} = require('express');
const {ObjectId} = require('mongodb');

module.exports = function studentRoutes(students) {
  const router = Router();
  router.param('id', (req, res, next, value) => {
    if (!/^[a-f0-9]{24}$/i.test(value)) return res.status(400).json({error:'Invalid ID'});
    req.filter = {_id:new ObjectId(value)};
    next();
  });
  function validate(req, res, next) {
    const {name, age} = req.body || {};
    if (typeof name !== 'string' || !name.trim() || name.length > 80 ||
        !Number.isInteger(age) || age < 1 || age > 120) {
      return res.status(400).json({error:'Enter a name and an age from 1 to 120.'});
    }
    req.student = {name:name.trim(), age};
    next();
  }
  router.get('/', async (req, res) => {
    res.json(await students.find().sort({_id:-1}).toArray());
  });
  router.post('/', validate, async (req, res) => {
    const result = await students.insertOne(req.student);
    res.status(201).json({...req.student, _id:result.insertedId});
  });
  router.put('/:id', validate, async (req, res) => {
    const result = await students.updateOne(req.filter, {$set:req.student});
    if (!result.matchedCount) return res.status(404).json({error:'Student not found'});
    res.json({...req.student, ...req.filter});
  });
  router.delete('/:id', async (req, res) => {
    const result = await students.deleteOne(req.filter);
    if (!result.deletedCount) return res.status(404).json({error:'Student not found'});
    res.json({deleted:true});
  });
  return router;
};
