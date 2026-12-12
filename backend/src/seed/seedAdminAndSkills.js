import 'dotenv/config';
import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import User from '../models/User.js';
import Skill from '../models/Skill.js';

const DEFAULT_SKILLS = [
  { name: 'JavaScript', category: 'language', description: 'Langage de programmation web principal' },
  { name: 'TypeScript', category: 'language', description: 'JavaScript typé statiquement' },
  { name: 'Python', category: 'language', description: 'Langage polyvalent backend, data et IA' },
  { name: 'Java', category: 'language', description: 'Langage orienté objet entreprise' },
  { name: 'C#', category: 'language', description: 'Langage .NET orienté objet' },
  { name: 'React', category: 'framework', description: 'Bibliothèque / framework UI frontend' },
  { name: 'Node.js', category: 'framework', description: 'Runtime JavaScript côté serveur' },
  { name: 'Express.js', category: 'framework', description: 'Framework web minimaliste pour Node.js' },
  { name: 'MongoDB', category: 'database', description: 'Base de données NoSQL orientée documents' },
  { name: 'Mongoose', category: 'library', description: 'ODM MongoDB pour Node.js' },
  { name: 'Git', category: 'tool', description: 'Système de contrôle de version distribué' },
];

const SAMPLE_USERS = [
  {
    role: 'developer',
    nom: 'Ben Ali',
    prenom: 'Youssef',
    email: 'youssef.benali@devondeck.tn',
    adresse: 'Rue de la Liberté',
    ville: 'Sousse',
    password: 'Password123!',
  },
  {
    role: 'developer',
    nom: 'Trabelsi',
    prenom: 'Sarra',
    email: 'sarra.trabelsi@devondeck.tn',
    adresse: 'Avenue Majida Boulila',
    ville: 'Sfax',
    password: 'Password123!',
  },
  {
    role: 'organization',
    nom: 'TechPulse Tunisia',
    contact: 'Amira Ben Salah',
    email: 'contact@techpulse.tn',
    adresse: 'Avenue Habib Bourguiba',
    ville: 'Tunis',
    password: 'Password123!',
  },
];

const seed = async () => {
  await connectDB();

  const adminEmail = (process.env.SEED_ADMIN_EMAIL || 'admin@devondeck.tn').toLowerCase();
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'Admin123!';

  let admin = await User.findOne({ email: adminEmail });
  if (!admin) {
    admin = await User.create({
      role: 'admin',
      nom: 'Administrateur DevOnDeck',
      email: adminEmail,
      password: adminPassword,
      ville: 'Tunis',
      adresse: 'Siège DevOnDeck',
    });
    console.log(`Admin créé : ${adminEmail}`);
  } else {
    console.log(`Admin existant : ${adminEmail}`);
  }

  for (const sample of SAMPLE_USERS) {
    const exists = await User.findOne({ email: sample.email });
    if (!exists) {
      await User.create(sample);
      console.log(`Utilisateur exemple créé : ${sample.email}`);
    }
  }

  for (const skillData of DEFAULT_SKILLS) {
    const normalizedName = skillData.name.trim().toLowerCase();
    const exists = await Skill.findOne({ normalizedName });
    if (!exists) {
      await Skill.create({ ...skillData, createdBy: admin._id });
      console.log(`Compétence ajoutée : ${skillData.name}`);
    }
  }

  await mongoose.disconnect();
  console.log('Seed terminé.');
};

seed().catch(async (err) => {
  console.error('Erreur lors du seed :', err);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
