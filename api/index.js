const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const serverless = require('serverless-http'); // wrapper
const bodyParser = require('body-parser');
require('dotenv').config();

const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');

const app = express();

const uri = `mongodb+srv://mdrabiul:${process.env.DB_PASSWORD}@cluster0.ds2zjwd.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

app.use(
	cors({
		origin: '*', // or restrict to your domain
		methods: ['GET', 'POST', 'PUT', 'DELETE'],
	})
);

app.use(bodyParser.urlencoded());
app.use(bodyParser.json());
app.use(morgan('dev'));

app.get('/', (req, res) => {
	console.log('hello world');
	res.status(200).json({
		message: 'The server is running',
	});
});

// plant routes ------------------------------------------------

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
	serverApi: {
		version: ServerApiVersion.v1,
		strict: true,
		deprecationErrors: true,
	},
});
async function run() {
	try {
		// Connect the client to the server	(optional starting in v4.7)
		await client.connect();
		// Send a ping to confirm a successful connection
		await client.db('admin').command({ ping: 1 });
		console.log(
			'Pinged your deployment. You successfully connected to MongoDB!'
		);

		app.post('/api/plant', async (req, res) => {
			const plant = req.body;
			const db = await client.db('plantium');
			const plants = await db.collection('plants');
			const result = await plants.insertOne(plant);

			return res.status(200).json({
				result,
			});
		});

		app.get('/api/last_plants', async (req, res) => {
			const plant = req.body;
			const db = await client.db('plantium');
			const plants = await db.collection('plants');
			const result = await plants.find().toArray();

			res.status(200).json({
				result,
			});
		});

		app.get('/api/plants', async (req, res) => {
			const plant = req.body;
			const db = await client.db('plantium');
			const plants = await db.collection('plants');
			const result = await plants.find().toArray();

			res.status(200).json({
				result,
			});
		});

		app.get('/api/last_plants/:email', async (req, res) => {
			const userEmail = req.params.email;

			const db = await client.db('plantium');
			const plants = await db.collection('plants');

			const myPlants = await plants
				.find({ email: userEmail })
				.limit(6)
				.toArray();

			res.status(200).json({
				myPlants,
			});
		});

		app.get('/api/my_plants/:email', async (req, res) => {
			const userEmail = req.params.email;
			console.log('first');

			const db = await client.db('plantium');
			const plants = await db.collection('plants');

			const myPlants = await plants.find({ email: userEmail }).toArray();

			res.status(200).json({
				myPlants,
			});
		});

		app.put('/api/update_plant/:id', async (req, res) => {
			const plantId = req.params.id;
			const plantInfo = req.body;

			const db = await client.db('plantium');
			const plants = await db.collection('plants');

			const query = { _id: new ObjectId(plantId) };
			const update = { $set: { ...plantInfo } };
			const options = {};
			const result = await plants.updateOne(query, update, options);

			res.status(200).json({
				result,
			});
		});
	} finally {
		// Ensures that the client will close when you finish/error
		// await client.close();
	}
}
run().catch(console.dir);

// -------------------------------------------------------------
const port = process.env.PORT || 3000;

module.exports = app;
module.exports.handler = serverless(app);
