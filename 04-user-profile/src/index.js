import express from 'express';
import Redis from 'ioredis'

const app = express();
app.use(express.json());

const redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');

app.post('/user/:id/json', async (req, res) => {
  await redis.set(`user:${req.params.id}`, JSON.stringify(req.body));
  res.json({ message: 'User profile saved successfully' });
});

app.get('/user/:id/json', async (req, res) => {
  const userProfile = await redis.get(`user:${req.params.id}`);
  console.log(typeof userProfile, 'userProfile ::', userProfile); 

  res.json(JSON.parse(userProfile));
});

app.post('/user/:id/hash', async (req, res) => {
  await redis.hset(`user:${req.params.id}`, req.body);
  console.log('val ::', val);
  res.json({ message: 'User profile saved successfully' });
});

app.get('/user/:id/hash', async (req, res) => {
  const userProfile = await redis.hgetall(`user:${req.params.id}`);
  console.log(typeof userProfile, 'userProfile ::', userProfile); 
  res.json(userProfile);
});

app.get('/user/:id/exists', async (req, res) => {
  const exists = await redis.hexists(`user:${req.params.id}`, "name");
  res.json({ exists });
});

app.listen(3000, () => {
  console.log('Server is running on port 3000');
});