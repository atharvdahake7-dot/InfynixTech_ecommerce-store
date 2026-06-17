require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const Product = require("./models/Product");
const session = require("express-session");
const bcrypt = require("bcryptjs");
const User = require("./models/User");

const app = express();
app.use(express.urlencoded({ extended: true }));
app.set("view engine", "ejs");
app.use(express.static("public"));
app.use(session({
    secret: "ecommerce-secret",
    resave: false,
    saveUninitialized: true
}));


app.use((req, res, next) => {
    res.locals.user = req.session.user;
    next();
});

mongoose.connect(process.env.MONGO_URI)
.then(() => {
    console.log("MongoDB Atlas Connected");
})
.catch((err) => {
    console.log(err);
});

app.get("/", async (req, res) => {

    const products = await Product.find();

    res.render("index", {
        products
    });

});

app.get("/product/:id", async (req, res) => {

    const product = await Product.findById(req.params.id);

    res.render("product", {
        product
    });

});

app.get("/add-to-cart/:id", async (req, res) => {

    const product = await Product.findById(req.params.id);

    if (!req.session.cart) {
        req.session.cart = [];
    }

    req.session.cart.push(product);

    res.redirect("/cart");
});

app.get("/cart", (req, res) => {

    const cart = req.session.cart || [];

    res.render("cart", {
        cart
    });

});

app.get("/remove/:index", (req, res) => {

    req.session.cart.splice(req.params.index, 1);

    res.redirect("/cart");

});



app.get("/register", (req, res) => {
    res.render("register");
});
app.post("/register", async (req, res) => {

    const { name, email, password } = req.body;

    const hashedPassword =
        await bcrypt.hash(password, 10);

    await User.create({
        name,
        email,
        password: hashedPassword
    });

    res.redirect("/login");
});



app.get("/login", (req, res) => {
    res.render("login");
});

app.post("/login", async (req, res) => {

    const user =
        await User.findOne({
            email: req.body.email
        });

    if (!user) {
        return res.send("User not found");
    }

    const match =
        await bcrypt.compare(
            req.body.password,
            user.password
        );

    if (!match) {
        return res.send("Wrong password");
    }

    req.session.user = user;

    res.redirect("/");
});


app.get("/logout", (req, res) => {
    req.session.destroy();
    res.redirect("/");
});

app.listen(process.env.PORT, () => {
    console.log(`Server running on port ${process.env.PORT}`);
});