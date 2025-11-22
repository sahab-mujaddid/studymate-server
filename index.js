
const express = require('express');
const cors = require('cors');
const { MongoClient, ServerApiVersion } = require('mongodb');
const app = express();
const port = 3000;
app.use(cors());
app.use(express.json());


const uri = "mongodb+srv://model-db:RfFJOy1LFJsls4oV@cluster0.ecfwtp6.mongodb.net/?appName=Cluster0";
const client = new MongoClient(uri, {
    serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
    }
});

let modelCollection;
let dbClient; 

async function startServer() {
    try {
      
        await client.connect();
        dbClient = client;   
        const database = client.db('model-db');
        modelCollection = database.collection('models');
        console.log("Successfully connected to MongoDB!");
        await client.db("admin").command({ ping: 1 });
        console.log("Ping successful. Server is ready.");    
        app.get('/', (req, res) => {
            res.send('Server is running and MongoDB is connected!');
        });
        app.post('/models', async (req, res) => {
            const data = req.body;
            try {
                const result = await modelCollection.insertOne(data);
                res.status(201).send(result);
            } catch (error) {
                console.error("Error inserting document:", error);
                res.status(500).send({ message: "Failed to insert model." });
            }
        });

          app.get('/models', async (req, res) => {
            try {
               
              const result = await modelCollection.find().toArray();
                res.status(200).send(result);
            } catch (error) {
                console.error("Error fetching documents:", error);
                res.status(500).send({ message: "Failed to fetch models." });
            }
        });


        app.get('/single-service/:_id', async (req, res) => {
  const myId = req.params.id;
  console.log(myId);

  const query = { _id: new ObjectId(myId) };
  const result = await petServices.findOne(query);
  res.send(result);
});

      
        app.listen(port, () => {
            console.log(`Express app listening on port ${port}`);
        });

    } catch (error) {
        
        console.error("FATAL ERROR: Failed to connect to MongoDB.", error);
        
        process.exit(1);
    } 
    
}
startServer();

process.on('SIGINT', async () => {
    console.log('\nServer shutting down...');
    if (dbClient) {
        await dbClient.close();
        console.log('MongoDB client disconnected.');
    }
    process.exit(0);
});