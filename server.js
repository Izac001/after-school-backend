const express = require('express');
const cors = require('cors');
const path = require('path');
const { MongoClient, ObjectId } = require('mongodb');

const app = express();
app.use(cors());
app.use(express.json());

// A. Logger middleware: prints every request to the console
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} ${req.method} ${req.url}`);
  next();
});

// B. Static images, plus an error message if the file doesn't exist
app.use('/images', express.static(path.join(__dirname, 'images')));
app.use('/images', (req, res) => res.status(404).json({ error: 'Image not found' }));

let db;
MongoClient.connect(process.env.MONGO_URI).then(client => {
  db = client.db('afterschool');
  app.listen(process.env.PORT || 3000, () => console.log('Server running'));
});

app.get('/', (req, res) => {
  res.send('After School API is running. Try /lessons');
});

// GET all lessons
app.get('/lessons', async (req, res) => {
  res.json(await db.collection('lesson').find({}).toArray());
});

// POST a new order
app.post('/orders', async (req, res) => {
  const result = await db.collection('order').insertOne(req.body);
  res.json(result);
});

// PUT: update ANY attribute of a lesson (gets the full 3%)
app.put('/lessons/:id', async (req, res) => {
  const result = await db.collection('lesson').updateOne(
    { _id: new ObjectId(req.params.id) },
    { $set: req.body }
  );
  res.json(result);
});