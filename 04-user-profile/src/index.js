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

/*

Redis Data Structures:
1. Strings: The simplest type of Redis value, which can hold any data, such as text or binary data. In this code, we use strings to store the entire user profile as a JSON string.
2. Hashes: A collection of field-value pairs, where each field is a string and each value is also a string. In this code, we use hashes to store individual user profile fields.

Redis Commands Used:
1. SET: Sets the value of a key. In this code, we use it to store the entire user profile as a JSON string.
2. GET: Gets the value of a key. In this code, we use it to retrieve the entire user profile as a JSON string.
3. HSET: Sets the value of a field in a hash. In this code, we use it to store individual user profile fields.
4. HGETALL: Gets all the fields and values in a hash. In this code, we use it to retrieve all the individual user profile fields.
5. HEXISTS: Checks if a field exists in a hash. In this code, we use it to check if the "name" field exists in the user profile hash.
6.HDEL: Deletes a field from a hash. In this code, we use it to delete individual user profile fields.  
*/