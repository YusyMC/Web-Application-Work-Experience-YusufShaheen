// logs timestamp
function logger(req, res, next) {
    const timestamp = new Date().toISOString();
    const method = req.method;
    const url = req.originalUrl;
    const ip = req.ip || req.connection.remoteAddress;
    console.log(`${timestamp} [${method}] ${url} from ${ip}`);

    next();
}

// logs api req
function apiLogger(req, res, next) {
    if (req.originalUrl.startsWith("/api")) {
        logger(req, res, next);
    } else {
        next();
    }
}


// logs the response time and status
function timedLogger(req, res, next) {
    const start = Date.now()

    const originalEnd = res.end;
    res.end = function(...args) {
        const duration = Date.now() - start;
        console.log(`${req.method} ${req.originalUrl} - ${res.statusCode} - ${duration}ms`);
        originalEnd.apply(this, args);
    };
    next();
}

// handles errors
function errorHandler(err,req, res, next) {
    console.error(err.stack);
    res.status(500).json({error: "Something went wrong!"});
}

module.exports = {
    logger,
    apiLogger,
    timedLogger,
    errorHandler
};