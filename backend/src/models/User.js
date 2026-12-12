import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const USER_ROLES = ['developer', 'organization', 'admin'];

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

/**
 * Verify a plaintext password against the stored bcrypt hash.
 */
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

const User = mongoose.model('User', userSchema);

export { USER_ROLES };
export default User;
