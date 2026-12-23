const { waitUntil } = require('@vercel/functions');

// For work that continues after the reply is sent, like emails. Vercel pauses the server once it has
// replied, unless it's told to wait. On an ordinary server this changes nothing.
module.exports = (promise) => waitUntil(promise);
