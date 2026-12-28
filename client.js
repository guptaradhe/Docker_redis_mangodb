// const {Redis}=require('ioredis')
// let client=new Redis()
// module.exports=client

const redis = require("redis");

const redisclient = redis.createClient({
//   url: "redis://localhost:6379"
url: "redis://redis-cache:6379"
});

redisclient.on("error", (err) => {
  console.log("Redis Error", err);
});

(async () => {
  await redisclient.connect();
  console.log("Redis Connected");
})();

module.exports = redisclient;