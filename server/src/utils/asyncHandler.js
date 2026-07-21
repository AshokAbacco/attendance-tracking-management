// Wraps async controller functions so any thrown error / rejected promise
// is automatically forwarded to Express's error middleware via next(err).
// Avoids repeating try/catch in every controller.

const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

export default asyncHandler;
