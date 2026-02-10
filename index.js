const express = require('express');
const jwt = require('jsonwebtoken');

const app = express();
app.use(express.json());
const JWT_SECRET = "sahilmj"

const users = [];

function auth (req, res, next){
    const token = req.headers.token;
    const decodedData = jwt.verify(token, JWT_SECRET);

    if(decodedData.username){
        req.username = decodedData.username;
        next();
    }else{
        res.json({
            message: "You are not logged in"
        })
    }
}

function logger(req, res, next){
    console.log(req.method + " Request came");
    next();
}

app.get("/", function(req, res){
    res.sendFile(__dirname + "/public/index.html");
})

app.post("/signup", logger, function(req, res){

    const username = req.body.username;
    const password = req.body.password;

    users.push({
        username: username,
        password: password
    })

    res.json({
        message: "You are signed in"
    })
    
});

app.post("/signin", logger, function(req, res){

    const username = req.body.username;
    const password = req.body.password;

    let founduser = null;

    for(let i = 0; i<users.length; i++){
        if(users[i].username === username && users[i].password === password){
            founduser = users[i];
        }
    }

    if(founduser){
        const token = jwt.sign({
            username: founduser.username
        }, JWT_SECRET);
        res.header("jwt", token);
        res.send({
            token
        });
        console.log(users);

    }else{
        res.status(403).send({
            message: "Invalid username or password"
        })
    }

});

app.get("/me", logger, auth, function(req, res){

    const username = req.username;
    let founduser = null;

    for(let i = 0; i<users.length; i++){
        if(users[i].username === username){
            founduser = users[i];
        }
    }

    if(founduser){
        res.json({
            username: founduser.username,
            password: founduser.password
        })
    }else{
        res.status(404).json({
            message: "User not found"
        })
    }
});

app.listen(3000);