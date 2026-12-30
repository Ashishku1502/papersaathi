import { MongoClient } from 'mongodb';
const URI = (process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017').trim();

export async function openStore() {
  if (URI === 'memory') { // for quick tries without MongoDB
    const m = new Map();
    return {
      save: async (d) => { m.set(d._id, d); },
      get: async (id) => m.get(id),
      list: async () => [...m.values()].reverse().map(({ _id, name, lang, createdAt }) => ({ _id, name, lang, createdAt })),
      remove: async (id) => { m.delete(id); },
      close: async () => {},
    };
  }
  const client = new MongoClient(URI, { serverSelectionTimeoutMS: 5000 });
  await client.connect();
  const col = client.db('papersaathi').collection('documents');
  return {
    save: (d) => col.insertOne(d),
    get: (id) => col.findOne({ _id: id }),
    list: () => col.find({}, { projection: { name: 1, lang: 1, createdAt: 1 } }).sort({ createdAt: -1 }).toArray(),
    remove: (id) => col.deleteOne({ _id: id }),
    close: () => client.close(),
  };
}
