const { MongoClient } = require('mongodb');
const createApp = require('./app');

const port = process.env.PORT || 3000;
const mongoUrl = process.env.MONGO_URL || 'mongodb://localhost:27017';

async function main() {
  const client = await MongoClient.connect(mongoUrl);
  console.log('Connected to MongoDB');
  const app = createApp(client.db('notesdb').collection('notes'));
  const server = app.listen(port, () => console.log(`Notes app listening on port ${port}`));
  process.on('SIGTERM', () => server.close(() => client.close().then(() => process.exit(0))));
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
