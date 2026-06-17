require("dotenv").config();

const mongoose = require("mongoose");
const Product = require("./models/Product");

mongoose.connect(process.env.MONGO_URI)
.then(async () => {

    await Product.deleteMany({});

    await Product.insertMany([
        {
            name: "Laptop",
            price: 50000,
            image: "images/laptop.jpg",
            description: "Powerful laptop for coding."
        },
        {
            name: "Mobile",
            price: 20000,
            image: "images/mobile.jpg",
            description: "Latest smartphone."
        },
        {
            name: "Headphone",
            price: 3000,
            image: "images/headphone.jpg",
            description: "Wireless headphones."
        }
    ]);

    console.log("Products Added");

    process.exit();
});