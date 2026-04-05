export default function errorHandler(err, req, res, _next) {
  const isDev = process.env.NODE_ENV === 'development';
  if (isDev) console.error(err);

  res.status(err.status || 500).json({
    error: 'Internal server error',
    ...(isDev && { message: err.message, stack: err.stack }),
    timestamp: new Date().toISOString(),
  });
}
