/**
 * Handle unmatched API routes with a structured 404 response.
 */
export const notFound = (req, res) => {
  res.status(404).json({ message: `Route introuvable : ${req.method} ${req.originalUrl}` });
};

/**
 * Central Express error handler mapping Mongoose & application errors to HTTP codes.
 */
export const errorHandler = (err, _req, res, _next) => {
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ message: messages[0] || 'Données invalides.', errors: messages });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({ message: 'Identifiant invalide.' });
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || 'champ';
    return res.status(409).json({ message: `Un enregistrement avec ce ${field} existe déjà.` });
  }

  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    message: err.message || 'Erreur interne du serveur.',
  });
};
