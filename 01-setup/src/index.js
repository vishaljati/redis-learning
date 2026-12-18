import express from "express"
import mongoose from "mongoose"
import Redis from "ioredis"

const app = express()

const redis = new Redis(process.env.REDIS_URL)


app.get('/redis', async (req, res) => {
  const value = await redis.ping()
  res.json({ message: `Redis is working! Response: ${value}` })
})
app.get('/mongo', async (req, res) => {
  const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/chai_aur_redis'
  
  if (mongoose.connection.readyState===0) {
    await mongoose.connect(mongoUri)
  }

  res.json({ message: `MongoDB is working! ` , name: mongoose.connection.name, host: mongoose.connection.host, port: mongoose.connection.port})
})


app.listen(3000, () => {
  console.log('Server is running on port 3000')
})
