require('dotenv').config();
console.log(process.env.MONGO_URI);
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const verifyToken = require('./middleware/authm');



const app = express();

app.use(cors(
  {
  origin: [

    'http://localhost:4200',

    'https://sakshi-krafts.vercel.app'

  ],

  methods: ['GET', 'POST', 'PUT', 'DELETE'],

  allowedHeaders: ['Content-Type', 'Authorization']

}
));
app.use(express.json());

console.log("MONGO_URI exists:", !!process.env.MONGO_URI);

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB Atlas Connected'))
  .catch((err) => console.log(err));



const Product = mongoose.model('Product', {

  title: String,

  description: String,

  price: Number,

  category: String,

  url: String

});




const Category = mongoose.model('Category', {

  name: String , image:String

});
app.get('/categories', async (req, res) => {

  const categories = await Category.find();

  res.json(categories);

});
app.post('/categories', verifyToken, async (req, res) => {

  const category = await Category.create(

    req.body

  );

  res.json(category);

});
app.put('/categories/:id', verifyToken, async (req, res) => {

  const updatedCategory =

    await Category.findByIdAndUpdate(

      req.params.id,

      req.body,

      {

        new: true

      }

    );

  res.json(updatedCategory);

});
app.delete('/categories/:id', verifyToken, async (req, res) => {

  await Category.findByIdAndDelete(

    req.params.id

  );

  res.json({

    message: 'Category Deleted'

  });

});




app.post('/login', (req, res) => {

  const { email, password } = req.body;

  if (

    email !== process.env.ADMIN_EMAIL ||

    password !== process.env.ADMIN_PASSWORD

  ) {

    return res.status(401).json({

      message: 'Invalid Email or Password'

    });

  }

  const token = jwt.sign(

    {

      email

    },

    process.env.JWT_SECRET,

    {

      expiresIn: '1d'

    }

  );

  res.json({

    message: 'Login Successful',

    token

  });

});













app.get('/products', async (req, res) => {

  const products = await Product.find();

  res.json(products);

});




app.get('/products/:id', async (req, res) => {

  const product = await Product.findById(
    req.params.id
  );

  res.json(product);

});




app.post('/products', verifyToken,
 async (req, res) => {

  const product = await Product.create(
    req.body
  );

  res.json(product);

});




app.put('/products/:id', verifyToken,
 async (req, res) => {

  const updatedProduct =
    await Product.findByIdAndUpdate(

      req.params.id,

      req.body,

      {
        new: true
      }

    );

  res.json(updatedProduct);

});



app.delete('/products/:id', verifyToken, async (req, res) => {

  await Product.findByIdAndDelete(
    req.params.id
  );

  res.json({
    message: 'Product Deleted'
  });

});

app.get('/', (req, res) => {
  res.json({
    message: 'Sakshi Krafts Backend Running 🚀'
  });
});


app.listen(3000, () => {

  console.log('Server Running');

});