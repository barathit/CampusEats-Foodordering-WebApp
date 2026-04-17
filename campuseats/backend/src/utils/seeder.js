const User = require('../models/User');
const Vendor = require('../models/Vendor');
const Product = require('../models/Product');
const { Category, Coupon, Banner } = require('../models/index');

const FOOD_IMAGES = {
  'Masala Dosa': 'https://images.unsplash.com/photo-1630383249896-424e482df921?w=400',
  'Idli Sambar': 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=400',
  'Vada': 'https://images.unsplash.com/photo-1630383249896-424e482df921?w=400',
  'Pongal': 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=400',
  'Fried Rice': 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=400',
  'Noodles': 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=400',
  'Burger': 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400',
  'Pizza': 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400',
  'Sandwich': 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=400',
  'Biryani': 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400',
  'Paneer Butter Masala': 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=400',
  'Dal Tadka': 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=400',
  'Mango Juice': 'https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=400',
  'Lemon Soda': 'https://images.unsplash.com/photo-1544145945-f90425340c7e?w=400',
  'Sugarcane Juice': 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400',
  'Chai': 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=400',
  'Coffee': 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=400',
  'Samosa': 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=400',
  'Pav Bhaji': 'https://images.unsplash.com/photo-1606491956689-2ea866880c84?w=400',
  'Chole Bhature': 'https://images.unsplash.com/photo-1626132647523-66c97bd5a1df?w=400',
  'default': 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400'
};

const getImage = (name) => FOOD_IMAGES[name] || FOOD_IMAGES['default'];

const seedDatabase = async () => {
  try {
    const adminExists = await User.findOne({ role: 'admin' });
    if (adminExists) return;

    console.log('🌱 Seeding database...');

    // Categories
    const categories = await Category.insertMany([
      { name: 'South Indian', icon: '🍛', order: 1 },
      { name: 'North Indian', icon: '🫓', order: 2 },
      { name: 'Chinese', icon: '🍜', order: 3 },
      { name: 'Fast Food', icon: '🍔', order: 4 },
      { name: 'Beverages', icon: '🥤', order: 5 },
      { name: 'Snacks', icon: '🍿', order: 6 },
      { name: 'Desserts', icon: '🍰', order: 7 },
      { name: 'Healthy', icon: '🥗', order: 8 }
    ]);

    // Admin user
    const admin = await User.create({
      name: 'Super Admin',
      email: 'admin@campuseats.com',
      password: 'Admin@123',
      role: 'admin',
      isVerified: true,
      phone: '9999999999'
    });

    // Vendor users
    const vendorData = [
      { name: 'Raj Canteen', email: 'raj@campuseats.com', shopName: "Raj's South Indian Kitchen", category: 'South Indian', description: 'Authentic South Indian breakfast & meals', deliveryTime: '10-15 mins', logo: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=200', coverImage: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=800' },
      { name: 'Biryani House', email: 'biryani@campuseats.com', shopName: 'Biryani House', category: 'North Indian', description: 'Famous for Hyderabadi biryani & curries', deliveryTime: '15-20 mins', logo: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=200', coverImage: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=800' },
      { name: 'Dragon Wok', email: 'dragon@campuseats.com', shopName: 'Dragon Wok', category: 'Chinese', description: 'Indo-Chinese street food specialists', deliveryTime: '10-15 mins', logo: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=200', coverImage: 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=800' },
      { name: 'Juice Corner', email: 'juice@campuseats.com', shopName: 'Fresh Juice Corner', category: 'Beverages', description: 'Fresh fruit juices & healthy drinks', deliveryTime: '5-8 mins', logo: 'https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=200', coverImage: 'https://images.unsplash.com/photo-1544145945-f90425340c7e?w=800' },
      { name: 'Snack Bar', email: 'snack@campuseats.com', shopName: 'Campus Snack Bar', category: 'Snacks', description: 'Quick bites & evening snacks', deliveryTime: '5-10 mins', logo: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=200', coverImage: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=800' }
    ];

    const menus = {
      "Raj's South Indian Kitchen": [
        { name: 'Masala Dosa', price: 45, category: 'South Indian', isVeg: true, description: 'Crispy golden dosa with spiced potato filling, served with sambar & chutneys', preparationTime: 10 },
        { name: 'Idli Sambar', price: 35, category: 'South Indian', isVeg: true, description: 'Soft steamed rice cakes with aromatic sambar & coconut chutney', preparationTime: 5 },
        { name: 'Vada', price: 30, category: 'South Indian', isVeg: true, description: 'Crispy medu vada served with sambar and coconut chutney', preparationTime: 8 },
        { name: 'Pongal', price: 40, category: 'South Indian', isVeg: true, description: 'Creamy rice and lentil dish tempered with ghee, cumin & pepper', preparationTime: 5 },
        { name: 'Chai', price: 15, category: 'Beverages', isVeg: true, description: 'Hot masala chai brewed with ginger and cardamom', preparationTime: 3 },
        { name: 'Coffee', price: 20, category: 'Beverages', isVeg: true, description: 'Filter coffee with frothy milk', preparationTime: 3 }
      ],
      'Biryani House': [
        { name: 'Biryani', price: 120, category: 'North Indian', isVeg: false, description: 'Fragrant Hyderabadi dum biryani with raita & salan', preparationTime: 20 },
        { name: 'Paneer Butter Masala', price: 110, category: 'North Indian', isVeg: true, description: 'Rich creamy paneer curry in tomato-cashew gravy', preparationTime: 15 },
        { name: 'Dal Tadka', price: 80, category: 'North Indian', isVeg: true, description: 'Yellow dal tempered with cumin, garlic & whole spices', preparationTime: 10 },
        { name: 'Chole Bhature', price: 90, category: 'North Indian', isVeg: true, description: 'Spicy chickpea curry with fluffy fried bread', preparationTime: 15 },
        { name: 'Pav Bhaji', price: 70, category: 'North Indian', isVeg: true, description: 'Mumbai-style mashed vegetable curry with buttered pav rolls', preparationTime: 10 }
      ],
      'Dragon Wok': [
        { name: 'Fried Rice', price: 80, category: 'Chinese', isVeg: false, description: 'Wok-tossed rice with vegetables, eggs & soy sauce', preparationTime: 10 },
        { name: 'Noodles', price: 75, category: 'Chinese', isVeg: false, description: 'Hakka noodles stir-fried with vegetables & sauces', preparationTime: 10 },
        { name: 'Manchurian', price: 90, category: 'Chinese', isVeg: true, description: 'Crispy veg balls in tangy Manchurian sauce', preparationTime: 12 },
        { name: 'Spring Rolls', price: 60, category: 'Chinese', isVeg: true, description: 'Crispy rolls filled with seasoned vegetables', preparationTime: 10 }
      ],
      'Fresh Juice Corner': [
        { name: 'Mango Juice', price: 50, category: 'Beverages', isVeg: true, description: 'Fresh Alphonso mango blended with chilled milk', preparationTime: 5 },
        { name: 'Lemon Soda', price: 30, category: 'Beverages', isVeg: true, description: 'Refreshing lemon with soda, salt & masala', preparationTime: 3 },
        { name: 'Sugarcane Juice', price: 25, category: 'Beverages', isVeg: true, description: 'Freshly pressed sugarcane juice with ginger & lemon', preparationTime: 3 },
        { name: 'Mixed Fruit Juice', price: 60, category: 'Beverages', isVeg: true, description: 'Blend of seasonal fresh fruits', preparationTime: 5 }
      ],
      'Campus Snack Bar': [
        { name: 'Samosa', price: 20, category: 'Snacks', isVeg: true, description: 'Crispy pastry filled with spiced potatoes & peas', preparationTime: 5 },
        { name: 'Sandwich', price: 55, category: 'Snacks', isVeg: true, description: 'Grilled sandwich with cheese, veggies & spreads', preparationTime: 7 },
        { name: 'Burger', price: 70, category: 'Fast Food', isVeg: true, description: 'Aloo tikki burger with lettuce, tomato & sauces', preparationTime: 10 },
        { name: 'French Fries', price: 50, category: 'Snacks', isVeg: true, description: 'Golden crispy fries served with ketchup & dips', preparationTime: 8 }
      ]
    };

    for (const vData of vendorData) {
      const vendorUser = await User.create({
        name: vData.name,
        email: vData.email,
        password: 'Vendor@123',
        role: 'vendor',
        isVerified: true,
        phone: `98765${Math.floor(10000 + Math.random() * 90000)}`
      });

      const vendor = await Vendor.create({
        userId: vendorUser._id,
        shopName: vData.shopName,
        description: vData.description,
        category: vData.category,
        logo: vData.logo,
        coverImage: vData.coverImage,
        isApproved: true,
        isOpen: true,
        deliveryTime: vData.deliveryTime,
        avgRating: (3.8 + Math.random() * 1.2).toFixed(1),
        ratingCount: Math.floor(50 + Math.random() * 200),
        totalOrders: Math.floor(100 + Math.random() * 500),
        college: 'Demo University'
      });

      const productList = menus[vData.shopName] || [];
      for (const p of productList) {
        await Product.create({
          vendorId: vendor._id,
          name: p.name,
          description: p.description,
          price: p.price,
          category: p.category,
          isVeg: p.isVeg,
          isAvailable: true,
          image: getImage(p.name),
          preparationTime: p.preparationTime,
          avgRating: (3.5 + Math.random() * 1.5).toFixed(1),
          ratingCount: Math.floor(20 + Math.random() * 100),
          totalOrders: Math.floor(50 + Math.random() * 300)
        });
      }
    }

    // Demo student
    await User.create({
      name: 'Demo Student',
      email: 'student@campuseats.com',
      password: 'Student@123',
      role: 'student',
      isVerified: true,
      phone: '9876543210',
      walletBalance: 200,
      collegeId: 'CS2021001',
      referralCode: 'CEDEMOSTUDENT'
    });

    // Coupons
    await Coupon.insertMany([
      { code: 'WELCOME50', description: 'Welcome offer - 50% off', discountType: 'percentage', discountValue: 50, maxDiscount: 60, minOrderAmount: 100, expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), usageLimit: 1000 },
      { code: 'FLAT30', description: 'Flat ₹30 off', discountType: 'fixed', discountValue: 30, minOrderAmount: 80, expiryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), usageLimit: 500 },
      { code: 'STUDENT20', description: 'Student special - 20% off', discountType: 'percentage', discountValue: 20, maxDiscount: 50, minOrderAmount: 60, expiryDate: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000), usageLimit: 2000 }
    ]);

    // Banners
    await Banner.insertMany([
      { title: 'Welcome to CampusEats', image: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=1200', isActive: true, order: 1 },
      { title: 'Fresh Meals Daily', image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1200', isActive: true, order: 2 },
      { title: 'Quick Bites & More', image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=1200', isActive: true, order: 3 }
    ]);

    console.log('✅ Database seeded successfully!');
    console.log('📧 Admin: admin@campuseats.com / Admin@123');
    console.log('📧 Student: student@campuseats.com / Student@123');
    console.log('📧 Vendor: raj@campuseats.com / Vendor@123');
  } catch (err) {
    console.error('Seeding error:', err.message);
  }
};

module.exports = { seedDatabase };
