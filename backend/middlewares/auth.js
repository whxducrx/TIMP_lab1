function basicAuth(req, res, next){
    const authHeader = req.headers.authorization;
    if(!authHeader || !authHeader.startsWith('Basic ')){
        res.setHeader('WWW-Authenticate', 'Basic realm="system"');
        return res.status(401).json({error: 'Authentication required'});
    }

    try{
        const base64Credentials = authHeader.split(' ')[1];
        const credentials = Buffer.from(base64Credentials, 'base64').toString('utf-8');
        const [username, password] = credentials.split(':');

        const validUsername = process.env.LOGIN;
        const validPassword = process.env.PASSWORD;

        if(username === validUsername && password === validPassword){
            req.user = { username };
            next();
        }else{
            res.setHeader('WWW-Authenticate', 'Basic realm="system"');
            return res.status(401).json({error: 'invalid credentials'});
        }
    }catch(error){
        res.setHeader('WWW-Authenticate', 'Basic realm="system"');
        return res.status(401).json({error: 'invalid authorization header'});
    }
};

module.exports = basicAuth;