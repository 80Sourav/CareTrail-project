import multer from 'multer';

export const notFound = (req, res) => {
  res.status(404).json({ success: false, message: 'Not found' });
};

export const errorHandler = (err, req, res, next) => {
  if (res.headersSent) return next(err);
  if (err instanceof multer.MulterError) {
    const tooLarge = err.code === 'LIMIT_FILE_SIZE';
    return res.status(tooLarge ? 413 : 400).json({
      success: false,
      message: tooLarge ? 'Choose a file up to 10 MB.' : 'Invalid upload.',
    });
  }
  const status = err.status >= 400 && err.status < 500 ? err.status : 500;
  res.status(status).json({
    success: false,
    message: process.env.NODE_ENV === 'production'
      ? (status === 500 ? 'Server error. Please try again.' : 'Invalid request.')
      : err.message,
  });
};
