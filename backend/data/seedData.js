/**
 * SportX Seed Data
 * Usage:
 *   node data/seedData.js          — Import sample data
 *   node data/seedData.js --destroy — Remove all data
 */
const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');
require('dotenv').config();

const User    = require('../models/User');
const Product = require('../models/Product');
const Order   = require('../models/Order');
const Cart    = require('../models/Cart');
const Review  = require('../models/Review');

const users = [
  {
    name:       'Admin User',
    email:      'admin@sportx.com',
    password:   'admin123',
    role:       'admin',
    isVerified: true,
    phone:      '9876543210'
  },
  {
    name:       'John Doe',
    email:      'john@example.com',
    password:   'customer123',
    role:       'customer',
    isVerified: true,
    phone:      '9123456789'
  },
  {
    name:       'Priya Sharma',
    email:      'priya@example.com',
    password:   'customer123',
    role:       'customer',
    isVerified: true
  }
];

const products = [
  {
    name:        'Adidas Predator Elite Football Boots',
    description: 'Professional football boots with zone skin technology for ultimate ball control. Lightweight TPU outsole for firm ground surfaces.',
    price:       12999,
    discountPrice: 9999,
    category:    'Football',
    brand:       'Adidas',
    images:      [{ url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800', public_id: 'football_boots' }],
    stock:       50,
    sizes:       ['6', '7', '8', '9', '10', '11'],
    colors:      ['Black/Gold', 'Red/White'],
    isFeatured:  true,
    tags:        ['football', 'boots', 'professional']
  },
  {
    name:        'SG Cricket Bat - RSD Spark',
    description: 'English willow cricket bat with traditional shape and outstanding pickup. Ideal for aggressive batsmen who love attacking play.',
    price:       8500,
    discountPrice: 6999,
    category:    'Cricket',
    brand:       'SG',
    images:      [{ url: 'https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?w=800', public_id: 'cricket_bat' }],
    stock:       30,
    sizes:       ['Full Size', 'Short Handle', 'Long Handle'],
    colors:      ['Natural'],
    isFeatured:  true,
    tags:        ['cricket', 'bat', 'english willow']
  },
  {
    name:        'Nike Air Zoom Pegasus 40 Running Shoes',
    description: 'Versatile daily trainer with responsive Air Zoom cushioning. Breathable mesh upper for all-day comfort during long runs.',
    price:       11995,
    discountPrice: 8999,
    category:    'Running',
    brand:       'Nike',
    images:      [{ url: 'https://images.unsplash.com/photo-1491553895911-0055eca6402d?w=800', public_id: 'running_shoes' }],
    stock:       75,
    sizes:       ['6', '7', '7.5', '8', '8.5', '9', '10', '11'],
    colors:      ['White/Blue', 'Black/Red', 'Grey/Orange'],
    isFeatured:  true,
    tags:        ['running', 'shoes', 'nike', 'zoom']
  },
  {
    name:        'Spalding NBA Official Basketball',
    description: 'Official game ball of the NBA. Full-grain leather construction with deep channel design for excellent grip and control.',
    price:       7500,
    discountPrice: 5999,
    category:    'Basketball',
    brand:       'Spalding',
    images:      [{ url: 'https://images.unsplash.com/photo-1546519638405-a9bd35a3a3e9?w=800', public_id: 'basketball' }],
    stock:       40,
    sizes:       ['Size 7', 'Size 6', 'Size 5'],
    colors:      ['Orange/Black'],
    isFeatured:  true,
    tags:        ['basketball', 'nba', 'official']
  },
  {
    name:        'PowerBlock Elite Adjustable Dumbbells (5-50 lbs)',
    description: 'Space-saving adjustable dumbbells. Replace 16 pairs of weights. Sturdy steel construction with comfortable grip.',
    price:       45000,
    discountPrice: 38000,
    category:    'Gym',
    brand:       'PowerBlock',
    images:      [{ url: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800', public_id: 'dumbbells' }],
    stock:       15,
    sizes:       ['5-25 lbs', '5-50 lbs', '5-90 lbs'],
    colors:      ['Black/Red'],
    isFeatured:  false,
    tags:        ['gym', 'dumbbells', 'weights', 'adjustable']
  },
  {
    name:        'Speedo Fastskin Pure Focus Mirror Goggles',
    description: 'Competition-grade swim goggles with hydrodynamic design. Mirror lens for outdoor pool use with UV protection.',
    price:       3499,
    discountPrice: 2799,
    category:    'Swimming',
    brand:       'Speedo',
    images:      [{ url: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800', public_id: 'swim_goggles' }],
    stock:       60,
    sizes:       ['One Size'],
    colors:      ['Blue Mirror', 'Silver Mirror', 'Gold Mirror'],
    isFeatured:  false,
    tags:        ['swimming', 'goggles', 'competition']
  },
  {
    name:        'Wilson Pro Staff RF97 Tennis Racket',
    description: 'Roger Federer signature racket. Braided graphite and Basalt composite for excellent control and precision on all surfaces.',
    price:       18500,
    discountPrice: 15999,
    category:    'Tennis',
    brand:       'Wilson',
    images:      [{ url: 'https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=800', public_id: 'tennis_racket' }],
    stock:       25,
    sizes:       ['4 1/4', '4 3/8', '4 1/2'],
    colors:      ['Black/Gold/Red'],
    isFeatured:  true,
    tags:        ['tennis', 'racket', 'professional']
  },
  {
    name:        'Under Armour HeatGear Compression T-Shirt',
    description: 'Four-way stretch construction moves in every direction. HeatGear fabric wicks sweat and dries ultra-fast. Anti-odor technology.',
    price:       2999,
    discountPrice: 1999,
    category:    'Apparel',
    brand:       'Under Armour',
    images:      [{ url: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800', public_id: 'ua_shirt' }],
    stock:       100,
    sizes:       ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    colors:      ['Black', 'White', 'Navy', 'Red'],
    isFeatured:  false,
    tags:        ['apparel', 'compression', 'heatgear']
  },
  {
    name:        'Nivia Hurricane Football',
    description: 'FIFA approved match ball. PU material with latex bladder for consistent performance. Machine stitched for perfect round shape.',
    price:       1299,
    discountPrice: 999,
    category:    'Football',
    brand:       'Nivia',
    images:      [{ url: 'https://images.unsplash.com/photo-1606925797300-0b35e9d1794e?w=800', public_id: 'football' }],
    stock:       80,
    sizes:       ['Size 5', 'Size 4', 'Size 3'],
    colors:      ['White/Black', 'Blue/White'],
    isFeatured:  false,
    tags:        ['football', 'ball', 'match ball']
  },
  {
    name:        'Garmin Forerunner 955 GPS Running Watch',
    description: 'Advanced GPS smartwatch for serious runners. Training status, race predictor, and detailed workout analysis. 15-day battery life.',
    price:       55000,
    discountPrice: 44999,
    category:    'Accessories',
    brand:       'Garmin',
    images:      [{ url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800', public_id: 'garmin_watch' }],
    stock:       20,
    sizes:       ['One Size'],
    colors:      ['Black', 'Solar White', 'Amp Yellow'],
    isFeatured:  true,
    tags:        ['watch', 'gps', 'running', 'smartwatch']
  },
  {
    name:        'Yonex Astrox 99 Pro Badminton Racket',
    description: 'Head-heavy balance for powerful smashes. 4U weight, G5 grip. Carbon nanotube shaft for precise control in aggressive play.',
    price:       14500,
    discountPrice: 11999,
    category:    'Accessories',
    brand:       'Yonex',
    images:      [{ url: 'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?w=800', public_id: 'badminton_racket' }],
    stock:       35,
    sizes:       ['One Size'],
    colors:      ['Cherry Sunburst', 'White Tiger'],
    isFeatured:  false,
    tags:        ['badminton', 'racket', 'professional']
  },
  {
    name:        'MRF Chase Master Cricket Helmet',
    description: 'ABS outer shell with inner EPS foam. 360-degree adjustable fit. Titanium steel grille with superior vision and protection.',
    price:       4500,
    discountPrice: 3499,
    category:    'Cricket',
    brand:       'MRF',
    images:      [{ url: 'https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?w=800', public_id: 'cricket_helmet' }],
    stock:       45,
    sizes:       ['Junior', 'Small', 'Medium', 'Large'],
    colors:      ['Navy Blue', 'White', 'Black'],
    isFeatured:  false,
    tags:        ['cricket', 'helmet', 'protection']
  },
  {
    name:        'Puma Ignite Flash evoKNIT Running Shoes',
    description: 'IGNITE foam cushioning for responsive energy return. evoKNIT upper provides a sock-like fit with excellent breathability.',
    price:       8999,
    discountPrice: 6499,
    category:    'Footwear',
    brand:       'Puma',
    images:      [{ url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800', public_id: 'puma_shoes' }],
    stock:       55,
    sizes:       ['6', '7', '8', '9', '10', '11', '12'],
    colors:      ['Black/Gold', 'Blue/White', 'Red/Black'],
    isFeatured:  true,
    tags:        ['running', 'shoes', 'puma', 'footwear']
  },
  {
    name:        'Boldfit Resistance Bands Set (5-pack)',
    description: 'Premium latex resistance bands for home workouts. Five resistance levels from 2-50 lbs. Includes carry bag and exercise guide.',
    price:       1299,
    discountPrice: 899,
    category:    'Gym',
    brand:       'Boldfit',
    images:      [{ url: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800', public_id: 'resistance_bands' }],
    stock:       120,
    sizes:       ['One Size'],
    colors:      ['Multicolor'],
    isFeatured:  false,
    tags:        ['gym', 'resistance bands', 'home workout']
  },
  {
    name:        'Decathlon Cycling Helmet 500',
    description: 'In-mold polycarbonate shell with EPS liner. 17 ventilation channels for optimum airflow. Adjustable retention system for perfect fit.',
    price:       2999,
    discountPrice: 2299,
    category:    'Cycling',
    brand:       'Decathlon',
    images:      [{ url: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800', public_id: 'cycling_helmet' }],
    stock:       40,
    sizes:       ['S/M (52-58cm)', 'L/XL (58-62cm)'],
    colors:      ['White', 'Black', 'Red', 'Blue'],
    isFeatured:  false,
    tags:        ['cycling', 'helmet', 'safety']
  }
];

const importData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ MongoDB connected for seeding');

    // Clear existing data
    await Order.deleteMany();
    await Review.deleteMany();
    await Cart.deleteMany();
    await Product.deleteMany();
    await User.deleteMany();
    console.log('🗑️  Existing data cleared');

    // Hash passwords manually for seed (model pre-save won't run on insertMany)
    const hashedUsers = await Promise.all(
      users.map(async (u) => ({
        ...u,
        password: await bcrypt.hash(u.password, 12)
      }))
    );

    const createdUsers    = await User.insertMany(hashedUsers);
    const createdProducts = await Product.insertMany(products.map(p => {
      // generate slug
      const slug = p.name.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]/g, '');
      return { ...p, slug };
    }));

    console.log(`✅ ${createdUsers.length} users seeded`);
    console.log(`✅ ${createdProducts.length} products seeded`);
    console.log('');
    console.log('🔐 Admin credentials:');
    console.log('   Email:    admin@sportx.com');
    console.log('   Password: admin123');
    console.log('');
    console.log('👤 Customer credentials:');
    console.log('   Email:    john@example.com');
    console.log('   Password: customer123');
    console.log('');
    console.log('🎉 Seed data import complete!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
};

const destroyData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    await Order.deleteMany();
    await Review.deleteMany();
    await Cart.deleteMany();
    await Product.deleteMany();
    await User.deleteMany();
    console.log('🗑️  All data destroyed!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
};

if (process.argv[2] === '--destroy') {
  destroyData();
} else {
  importData();
}
