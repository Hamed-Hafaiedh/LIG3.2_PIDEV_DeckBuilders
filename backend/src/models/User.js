import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const USER_ROLES = ['developer', 'organization', 'admin'];

const URL_REGEX = /^(https?:\/\/)?([\w-]+\.)+[\w-]+(\/[\w\-._~:/?#[\]@!$&'()*+,;=]*)?$/i;

const userSchema = new mongoose.Schema(
  {
    role: {
      type: String,
      enum: USER_ROLES,
      required: [true, 'Le rôle est requis.'],
    },
    email: {
      type: String,
      required: [true, "L'adresse e-mail est requise."],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Format d'e-mail invalide."],
    },
    password: {
      type: String,
      required: [true, 'Le mot de passe est requis.'],
      minlength: [6, 'Le mot de passe doit contenir au moins 6 caractères.'],
      select: false,
    },
    nom: {
      type: String,
      required: [true, 'Le nom est requis.'],
      trim: true,
      maxlength: 100,
    },
    prenom: {
      type: String,
      trim: true,
      maxlength: 100,
      required() {
        return this.role === 'developer';
      },
    },
    contact: {
      type: String,
      trim: true,
      maxlength: 120,
      required() {
        return this.role === 'organization';
      },
    },
    adresse: {
      type: String,
      trim: true,
      maxlength: 200,
      default: '',
    },
    ville: {
      type: String,
      trim: true,
      maxlength: 100,
      default: '',
    },
    // ── Profil Professionnel Développeur (US-W05 / DOD-7) ──
    titre: {
      type: String,
      trim: true,
      maxlength: [120, 'Le titre professionnel ne peut pas dépasser 120 caractères.'],
      default: '',
    },
    bio: {
      type: String,
      trim: true,
      maxlength: [1000, 'La bio ne peut pas dépasser 1000 caractères.'],
      default: '',
    },
    topLanguages: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Skill',
      },
    ],
    additionalSkills: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Skill',
      },
    ],
    githubUrl: {
      type: String,
      trim: true,
      maxlength: 250,
      default: '',
      validate: {
        validator: (v) => !v || URL_REGEX.test(v),
        message: 'URL GitHub invalide.',
      },
    },
    linkedinUrl: {
      type: String,
      trim: true,
      maxlength: 250,
      default: '',
      validate: {
        validator: (v) => !v || URL_REGEX.test(v),
        message: 'URL LinkedIn invalide.',
      },
    },
    portfolioUrl: {
      type: String,
      trim: true,
      maxlength: 250,
      default: '',
      validate: {
        validator: (v) => !v || URL_REGEX.test(v),
        message: 'URL Portfolio invalide.',
      },
    },
    profileCompleted: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.password;
        delete ret.__v;
        return ret;
      },
    },
  }
);

userSchema.index({ role: 1, createdAt: -1 });

userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

const User = mongoose.model('User', userSchema);

export { USER_ROLES };
export default User;