import mongoose from 'mongoose';

const organizationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, "La référence utilisateur est requise."],
      unique: true,
    },
    nom: {
      type: String,
      required: [true, "Le nom de l'organisation est requis."],
      trim: true,
      minlength: [2, "Le nom de l'organisation doit contenir au moins 2 caractères."],
      maxlength: [120, "Le nom de l'organisation ne peut pas dépasser 120 caractères."],
    },
    contact: {
      type: String,
      required: [true, 'Le nom de la personne de contact est requis.'],
      trim: true,
      minlength: [2, 'Le nom du contact doit contenir au moins 2 caractères.'],
      maxlength: [120, 'Le nom du contact ne peut pas dépasser 120 caractères.'],
    },
    email: {
      type: String,
      required: [true, "L'adresse e-mail professionnelle est requise."],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Format d'e-mail invalide."],
    },
    adresse: {
      type: String,
      required: [true, "L'adresse de l'organisation est requise."],
      trim: true,
      minlength: [3, "L'adresse doit contenir au moins 3 caractères."],
      maxlength: [200, "L'adresse ne peut pas dépasser 200 caractères."],
    },
    ville: {
      type: String,
      required: [true, 'La ville est requise.'],
      trim: true,
      minlength: [2, 'La ville doit contenir au moins 2 caractères.'],
      maxlength: [100, 'La ville ne peut pas dépasser 100 caractères.'],
    },
    gouvernorat: {
      type: String,
      trim: true,
      maxlength: 100,
      default: '',
    },
    description: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: '',
    },
    secteur: {
      type: String,
      trim: true,
      maxlength: 120,
      default: '',
    },
    siteWeb: {
      type: String,
      trim: true,
      maxlength: 250,
      default: '',
    },
    isVerified: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

organizationSchema.index({ ville: 1, nom: 1 });

const Organization = mongoose.model('Organization', organizationSchema);

export default Organization;