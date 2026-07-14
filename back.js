const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const app = express();

app.use(cors());
app.use(express.json());

mongoose.connect(
  'mongodb://localhost:27017/sakshi'
)
.then(() => console.log('MongoDB Connected'))
.catch((err) => console.log(err));



const Product = mongoose.model('Product', {

  title: String,

  description: String,

  price: Number,

  category: String,

  url: String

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




app.post('/products', async (req, res) => {

  const product = await Product.create(
    req.body
  );

  res.json(product);

});




app.put('/products/:id', async (req, res) => {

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



app.delete('/products/:id', async (req, res) => {

  await Product.findByIdAndDelete(
    req.params.id
  );

  res.json({
    message: 'Product Deleted'
  });

});




app.listen(3000, () => {

  console.log('Server Running');

});