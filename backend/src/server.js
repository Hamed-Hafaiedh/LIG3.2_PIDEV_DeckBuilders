import 'dotenv/config';
import connectDB from './config/db.js';
import createApp from './app.js';

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();
  console.log('MongoDB connecté avec succès.');

  const app = createApp();
  app.listen(PORT, () => {
    console.log(`Serveur DevOnDeck démarré sur http://localhost:${PORT}`);
  });
};

startServer().catch((err) => {
  console.error('Échec du démarrage du serveur :', err.message);
  process.exit(1);
});
