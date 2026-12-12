const express = require('express');
const cors = require('cors');
const path = require('path');
const { MongoClient, ObjectId } = require('mongodb');

const app = express();
app.use(cors());
app.use(express.json());

// LOGGER: runs for every request and prints the time, method and URL
// to the console (shown in Render logs), then calls next() to continue
// A. Logger middleware: prints every request to the console
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} ${req.method} ${req.url}`);
  next();
});

// STATIC FILES: serves images from the images folder.
// If the file doesn't exist, the next middleware returns a 404 error message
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
  try {
    const lessons = await db.collection('lesson').find({}).toArray();
    res.json(lessons);
  } catch (err) {
    res.status(500).json({ error: 'Could not get lessons' });
  }
});

// POST a new order
app.post('/orders', async (req, res) => {
  try {
    const result = await db.collection('order').insertOne(req.body);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: 'Could not save order' });
  }
});

// PUT: update any attribute of a lesson
app.put('/lessons/:id', async (req, res) => {
  try {
    const result = await db.collection('lesson').updateOne(
      { _id: new ObjectId(req.params.id) },
      { $set: req.body }
    );
    res.json(result);
  } catch (err) {
    res.status(400).json({ error: 'Invalid lesson ID or update data' });
  }
});

// Any route not matched above returns a 404 message
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});