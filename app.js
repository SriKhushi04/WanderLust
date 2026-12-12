if(process.env.NODE_ENV !== "production"){
    require('dotenv').config();
}


const express = require('express');
const app = express();
const mongoose = require('mongoose');
const port = 8080;
const path = require('path');
const methodOverride = require('method-override');
const ejsMate = require('ejs-mate');
const ExpressError = require('./utils/ExpressError.js');
const wrapAsync = require('./utils/wrapasync.js');
const Listing = require('./models/listing.js');
const listingsRouter = require('./routes/listing.js');
const reviewsRouter = require('./routes/review.js');
const userRouter = require('./routes/user.js');
const session = require('express-session');
const MongoStore = require('connect-mongo').default;
const flash = require('connect-flash');
const passport = require('passport');
const LocalStrategy = require('passport-local');
const User = require('./models/user.js');


app.engine('ejs', ejsMate);
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.static(path.join(__dirname, "/public")));
app.use(express.urlencoded({extended:true}));
app.use(methodOverride('_method'));

const db_URL = process.env.ATLASDB_URL + "wanderlust?retryWrites=true&w=majority";

const dns = require('dns');
if (dns.getServers().includes('127.0.0.1')) {
    dns.setServers(['8.8.8.8', '1.1.1.1']);
}

const store = MongoStore.create({
    mongoUrl: db_URL,
    crypto: {
        secret: process.env.SECRET || "mysupersecretcode",
    },
    touchAfter: 24 * 3600,
});

store.on("error", (err) => {
    console.log("ERROR in MONGO SESSION STORE", err);
});

const sessionOptions = {
    store,
    secret: process.env.SECRET || "mysupersecretcode",
    resave: false,
    saveUninitialized: true,
    cookie: {
        expires: Date.now() + 7 * 24 * 60 * 60 * 1000,
        maxAge: 7 * 24 * 60 * 60 * 1000,
        httpOnly: true,
    },
};

app.use(session(sessionOptions));
app.use(flash());


//authentication with passport
//passport uses sessions so we need to use session before passport
app.use(passport.initialize()); 
app.use(passport.session());
//always use this two middleware lines
//series of requests and responses each associated with the same user is called a session
passport.use(new LocalStrategy(User.authenticate()));
//authenticate method is added to the User model by passport-local-mongoose
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());
//serialise is when we store the user information in the session
//deserialize is when we retrieve the user information from the session


app.use((req, res, next) => {
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");
    res.locals.currUser = req.user;
    next();
});


//demo user
app.get("/demouser",async (req,res)=>{
    let fakeUser = new User({
        email :"student@gmail.com",
        username :"delta-student"
    });
    let registeredUser = await User.register(fakeUser, "helloworld");
    res.send(registeredUser);
});

main().then(()=>{
    console.log('Connected to MongoDB');
}).catch((err)=>{
    console.log('Error connecting to MongoDB:', err);
});

async function main(){
    await mongoose.connect(db_URL);
}

app.get('/', wrapAsync(async (req, res) => {
    const listings = await Listing.find({}).limit(12);
    res.render('home.ejs', { listings });
}));

//routes
app.use("/listings", listingsRouter);
app.use("/listings/:id/reviews", reviewsRouter);
app.use("/", userRouter);

// 404 handler
app.all('*splat', (req, res, next) => {
    next(new ExpressError(404, 'Page Not Found'));
});


// Global error handler — receives errors from next(err) / wrapAsync
app.use((err, req, res, next) => {
    let { statusCode = 500, message = "Something went wrong" } = err;
    res.status(statusCode).render('error.ejs', { statusCode, message });
});



app.listen(port,()=>{
    console.log(`Server is running on port ${port}`);
});
    
