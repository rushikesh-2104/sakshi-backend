require('dotenv').config();

const multer = require('multer');
const cloudinary = require('./config/cloudinary');
const streamifier = require('streamifier');

console.log("MONGO_URI exists:", !!process.env.MONGO_URI);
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


const storage = multer.memoryStorage();

const upload = multer({

  storage,

  limits: {

    fileSize: 5 * 1024 * 1024

  },

  fileFilter(req, file, cb) {

    if (file.mimetype.startsWith('image/')) {

      cb(null, true);

    }

    else {

      cb(new Error('Only image files are allowed'));

    }

  }

});


const Offer = mongoose.model("Offer", {

  title: {

    type: String,

    required: true

  },

  discount: {

    type: Number,

    required: true

  },

  startDate: {

    type: Date,

    required: true

  },

  endDate: {

    type: Date,

    required: true

  },

  active: {

    type: Boolean,

    default: true

  }

});


const Category = mongoose.model('Category', {

  name: String , image:String

});

const Promotion = mongoose.model('Promotion', {

  image: String,

  redirectUrl: {
    type: String,
    default: '/products'
  },

  startDate: Date,

  endDate: Date

});

app.get('/dashboard', async (req, res) => {

  try {

    const totalProducts = await Product.countDocuments();

    const totalCategories = await Category.countDocuments();

    const today = new Date();

const offer = await Offer.findOne({
  active: true,
  startDate: { $lte: today },
  endDate: { $gte: today }
});

    

    const promotion = await Promotion.findOne({

      startDate: { $lte: today },

      endDate: { $gte: today }

    });

    res.json({

      totalProducts,

      totalCategories,

      offer: offer
        ? {
            active: true,
            title: offer.title,
            discount: offer.discount
          }
        : {
            active: false
          },

      promotion: promotion
        ? {
            active: true,
            image: promotion.image,
            endDate: promotion.endDate
          }
        : {
            active: false
          }

    });

  }

  catch (err) {

    console.log(err);

    res.status(500).json({

      message: 'Dashboard Error'

    });

  }

});






app.get("/offer", async (req, res) => {

  try {

    const today = new Date();
    const offer = await Offer.findOne({
  active: true,
  startDate: { $lte: today },
  endDate: { $gte: today }
});

    res.json(offer);

  }

  catch (err) {

    res.status(500).json({
      message: err.message
    });

  }

});
app.post("/offer", verifyToken, async (req, res) => {

  try {

    if (req.body.discount <= 0 || req.body.discount > 100) {

      return res.status(400).json({

        message: "Invalid Discount"

      });

    }

    await Offer.deleteMany({});

    const offer = await Offer.create(req.body);

    res.status(201).json(offer);

  }

  catch (err) {

    res.status(500).json({

      message: err.message

    });

  }

});
app.put("/offer/:id", verifyToken, async (req, res) => {

  try {

    if (req.body.discount <= 0 || req.body.discount > 100) {

      return res.status(400).json({

        message: "Invalid Discount"

      });

    }

    const offer = await Offer.findByIdAndUpdate(

      req.params.id,

      req.body,

      {

        new: true

      }

    );
    if (!offer) {

  return res.status(404).json({

    message: "Offer not found"

  });

}


    res.json(offer);

  }

  catch (err) {

    res.status(500).json({

      message: err.message

    });

  }

});
app.delete("/offer/:id", verifyToken, async (req, res) => {

  try {

    const offer = await Offer.findByIdAndDelete(req.params.id);

    if (!offer) {

      return res.status(404).json({

        message: "Offer not found"

      });

    }

    res.json({

      message: "Offer deleted successfully"

    });

  }

  catch (err) {

    res.status(500).json({

      message: err.message

    });

  }

});







app.get('/promotion', async (req, res) => {

  try {

    const promotion = await Promotion.findOne();

    res.json(promotion);

  }

  catch(err){

    console.log(err);

    res.status(500).json({

      message:'Something went wrong'

    });

  }

});
app.post('/promotion', verifyToken, async (req, res) => {

  await Promotion.deleteMany({});

  const promotion = await Promotion.create(req.body);

  res.json(promotion);

});
app.put('/promotion/:id', verifyToken, async (req, res) => {

  const promotion = await Promotion.findByIdAndUpdate(

    req.params.id,

    req.body,

    {
      new: true
    }

  );

  res.json(promotion);

});
app.delete('/promotion/:id', verifyToken, async (req, res) => {

  await Promotion.findByIdAndDelete(req.params.id);

  res.json({

    message: 'Promotion Deleted'

  });

});

app.post(
  '/upload/promotion',
  verifyToken,
  upload.single('image'),
  async (req, res) => {

    try {

      if (!req.file) {

        return res.status(400).json({

          message: 'Please select an image'

        });

      }

      const stream = cloudinary.uploader.upload_stream(

        {

          folder: 'sakshikrafts/promotions'

        },

        (error, result) => {

          if (error) {

            console.log(error);

            return res.status(500).json({

              message: 'Cloudinary Upload Failed'

            });

          }

          res.json({

            url: result.secure_url

          });

        }

      );

      streamifier
        .createReadStream(req.file.buffer)
        .pipe(stream);

    }

    catch (err) {

      console.log(err);

      res.status(500).json({

        message: 'Upload Failed'

      });

    }

  }
);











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


app.post(
  '/upload/product',
  verifyToken,
  upload.single('image'),
  async (req, res) => {

    try {

      if (!req.file) {

        return res.status(400).json({

          message: 'Please select an image'

        });

      }

      const stream = cloudinary.uploader.upload_stream(

        {

          folder: 'sakshikrafts/products'

        },

        (error, result) => {

          if (error) {

            console.log(error);

            return res.status(500).json({

              message: 'Cloudinary Upload Failed'

            });

          }

          res.json({

            url: result.secure_url

          });

        }

      );

      streamifier
        .createReadStream(req.file.buffer)
        .pipe(stream);

    }

    catch (err) {

      console.log(err);

      res.status(500).json({

        message: 'Upload Failed'

      });

    }

  }
);












app.get('/products', async (req, res) => {
  try {
    const products = await Product.find();
    res.json(products);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: 'Server Error' });
  }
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