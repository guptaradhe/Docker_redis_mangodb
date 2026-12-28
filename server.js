// const express = require("express");
// const app = express();
// const path = require("path");
// const MongoClient = require("mongodb").MongoClient;

// const PORT = 5050;
// app.use(express.urlencoded({ extended: true }));
// app.use(express.static("public"));

// const MONGO_URL = "mongodb://admin:qwerty@localhost:27017";
// const client = new MongoClient(MONGO_URL);

// //GET all users
// app.get("/getUsers", async (req, res) => {
//     await client.connect(URL);
//     console.log('Connected successfully to server');

//     const db = client.db("radhe_db");
//     const data = await db.collection('users').find({}).toArray();

//     client.close();
//     res.send(data);
// });

// app.get("/checkapi", async (req, res) => {
//     res.json({
//         status: true,
//         statuscode: 200,
//         message: "API is working."
//     });
// });

// //POST new user
// app.post("/addUser", async (req, res) => {
//     const userObj = req.body;
//     console.log(req.body);
//     await client.connect(URL);
//     console.log('Connected successfully to server');

//     const db = client.db("radhe_db");
//     const data = await db.collection('users').insertOne(userObj);
//     console.log(data);
//     console.log("data inserted in DB");
//     client.close();
//     res.send(data);
// });

// app.listen(PORT, () => {
//     console.log(`server running on port ${PORT}`);
// });

// const express = require("express");
// const app = express();
// const MongoClient = require("mongodb").MongoClient;
// const redisclient = require("./client");
// const PORT = 5051;

// app.use(express.urlencoded({ extended: true }));
// app.use(express.static("public"));

// // const MONGO_URL = "mongodb://admin:qwerty@mongo:27017";
// const MONGO_URL = "mongodb://admin:qwerty@localhost:27017";

// const client = new MongoClient(MONGO_URL);

// // GET users
// app.get("/getUsers", async (req, res) => {
//   await client.connect();
//   console.log("Connected to MongoDB");

//   const db = client.db("radhe_db");

//   const data = await db.collection("users").find({}).toArray();

//   res.send(data);
// });

// // CHECK API
// app.get("/checkapi", async (req, res) => {
//   res.json({
//     status: true,
//     statuscode: 200,
//     message: "API is working.",
//   });
// });

// // ADD USER
// app.post("/addUser", async (req, res) => {
//   const userObj = req.body;

//   await client.connect();

//   const db = client.db("radhe_db");

//   const data = await db.collection("users").insertOne(userObj);

//   res.send(data);
// });

// app.listen(PORT, () => {
//   console.log(`server running on port ${PORT}`);
// });


const express = require("express");
const app = express();
const MongoClient = require("mongodb").MongoClient;
const redisclient = require("./client");

const PORT = 5050;

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
// app.use(express.urlencoded({ extended: true }));
app.use(express.static("public"));

const MONGO_URL = "mongodb://admin:qwerty@mongo:27017"; // production system
// const MONGO_URL = "mongodb://admin:qwerty@localhost:27017";  // local system

const client = new MongoClient(MONGO_URL);

// CONNECT DB ONCE
async function connectDB() {
  if (!client.topology || !client.topology.isConnected()) {
    await client.connect();
    console.log("MongoDB Connected");
  }
}

app.get("/getUsers", async (req, res) => {
  try {
    const cacheData = await redisclient.get("users");

    // RETURN CACHE DATA
    if (cacheData) {
      console.log("Data from Redis");
      return res.json(JSON.parse(cacheData));
    }

    await connectDB();

    const db = client.db("radhe_db");

    const data = await db.collection("users").find({}).toArray();

    // STORE IN REDIS
    await redisclient.set("users", JSON.stringify(data), {
      EX: 60
    });

    console.log("Data from MongoDB");

    res.json(data);

  } catch (err) {
    console.log(err);
    res.status(500).send("Error");
  }
});

// CHECK API
app.get("/checkapi", async (req, res) => {

  let data = await redisclient.get("message:3");

  res.json({
    status: true,
    statuscode: 200,
    redisData: data,
    message: "API is working.",
  });
});

app.post("/addUser", async (req, res) => {
  const userObj = req.body;

  await connectDB();

  const db = client.db("radhe_db");

  const data = await db.collection("users").insertOne(userObj);
  await redisclient.del("users");
  res.send(data);
});

app.listen(PORT, () => {
  console.log(`server running on port ${PORT}`);
});