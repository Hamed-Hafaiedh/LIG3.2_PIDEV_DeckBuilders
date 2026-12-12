import mongoose from 'mongoose';

const SKILL_CATEGORIES = ['language', 'framework', 'library', 'database', 'tool', 'other'];

const skillSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Le nom de la compétence est requis.'],
      trim: true,
      minlength: [1, 'Le nom de la compétence est requis.'],
      maxlength: [80, 'Le nom ne peut pas dépasser 80 caractères.'],
    },
    normalizedName: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    category: {
      type: String,
      enum: {
        values: SKILL_CATEGORIES,
        message: `Catégorie invalide. Valeurs acceptées : ${SKILL_CATEGORIES.join(', ')}.`,
      },
      required: [true, 'La catégorie est requise.'],
      default: 'language',
    },
    description: {
      type: String,
      trim: true,
      maxlength: [300, 'La description ne peut pas dépasser 300 caractères.'],
      default: '',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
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

skillSchema.index({ category: 1, name: 1 });

skillSchema.pre('validate', function () {
  if (typeof this.name === 'string') {
    this.name = this.name.trim();
    this.normalizedName = this.name.toLowerCase();
  }
});

const Skill = mongoose.model('Skill', skillSchema);

export { SKILL_CATEGORIES };
export default Skill;
