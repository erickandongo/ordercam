require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Business = require('../models/Business');
const Meal = require('../models/Meal');

const BUSINESSES = [
  {
    name: 'Chez Mama Ndolé',
    description: 'Authentic Cameroonian cuisine made with love. Specializing in traditional dishes from the Littoral region.',
    category: 'African',
    address: 'Rue de la Joie, Akwa',
    city: 'Douala',
    phone: '+237 699 111 001',
    isApproved: true,
    isOpen: true,
    averageRating: 4.7,
    totalReviews: 142,
    meals: [
      { name: 'Ndolé au poisson', description: 'Ndolé cuit avec du poisson fumé, servi avec du plantain', price: 2500, category: 'Plats' },
      { name: 'Ndolé aux crevettes', description: 'Ndolé aux crevettes fraîches avec du riz blanc', price: 3000, category: 'Plats' },
      { name: 'Poulet DG', description: 'Poulet braisé avec pommes de terre et légumes', price: 3500, category: 'Plats' },
      { name: 'Eru', description: 'Plat traditionnel à base de feuilles d\'eru et de waterleaf', price: 2000, category: 'Plats' },
      { name: 'Jus de gingembre', description: 'Jus de gingembre frais avec citron et miel', price: 500, category: 'Boissons' },
    ],
  },
  {
    name: 'Pizza King Douala',
    description: 'The best pizzas in town — crispy crust, generous toppings, fast delivery.',
    category: 'Pizza',
    address: 'Boulevard de la Liberté, Bonanjo',
    city: 'Douala',
    phone: '+237 699 222 002',
    isApproved: true,
    isOpen: true,
    averageRating: 4.3,
    totalReviews: 89,
    meals: [
      { name: 'Pizza Margherita', description: 'Sauce tomate, mozzarella, basilic frais', price: 4500, category: 'Pizzas' },
      { name: 'Pizza Poulet Épicé', description: 'Poulet, poivrons, oignons, sauce piquante', price: 5500, category: 'Pizzas' },
      { name: 'Pizza 4 Fromages', description: 'Mozzarella, gouda, cheddar, parmesan', price: 5000, category: 'Pizzas' },
      { name: 'Pizza Végétarienne', description: 'Légumes frais, champignons, olives', price: 4500, category: 'Pizzas' },
      { name: 'Coca-Cola 33cl', description: 'Boisson fraîche', price: 500, category: 'Boissons' },
    ],
  },
  {
    name: 'Poulet Braisé Express',
    description: 'Spécialiste du poulet braisé, ailes grillées et sauces maison depuis 2018.',
    category: 'Chicken',
    address: 'Carrefour Bastos',
    city: 'Yaoundé',
    phone: '+237 699 333 003',
    isApproved: true,
    isOpen: true,
    averageRating: 4.5,
    totalReviews: 211,
    meals: [
      { name: 'Poulet entier braisé', description: 'Poulet entier marinée et braisé, servi avec sauce', price: 6000, category: 'Poulet' },
      { name: 'Demi-poulet braisé', description: 'Demi poulet braisé avec sauce piment', price: 3500, category: 'Poulet' },
      { name: '6 Ailes grillées', description: 'Ailes de poulet grillées, sauce BBQ maison', price: 2500, category: 'Poulet' },
      { name: 'Frites maison', description: 'Frites de pomme de terre croustillantes', price: 800, category: 'Accompagnements' },
      { name: 'Malta 33cl', description: 'Boisson maltée', price: 400, category: 'Boissons' },
    ],
  },
  {
    name: 'Chili Burgers',
    description: 'American-style burgers with a Cameroonian twist. Juicy patties, fresh ingredients.',
    category: 'Fast Food',
    address: 'Rue Joss, Bonapriso',
    city: 'Douala',
    phone: '+237 699 444 004',
    isApproved: true,
    isOpen: false,
    averageRating: 4.1,
    totalReviews: 67,
    meals: [
      { name: 'Classic Chili Burger', description: 'Steak haché, cheddar, salade, tomate, sauce chili', price: 3500, category: 'Burgers' },
      { name: 'Double Smash Burger', description: 'Double steak, double cheddar, sauce spéciale', price: 5000, category: 'Burgers' },
      { name: 'Chicken Burger', description: 'Escalope de poulet croustillante, sauce mayo', price: 3000, category: 'Burgers' },
      { name: 'Menu Complet', description: 'Burger au choix + frites + boisson', price: 5500, category: 'Menus' },
    ],
  },
  {
    name: 'Le Bar Tropical',
    description: 'Cocktails frais, jus naturels et snacks. L\'endroit parfait pour se désaltérer.',
    category: 'Drinks',
    address: 'Face Hôtel Akwa Palace',
    city: 'Douala',
    phone: '+237 699 555 005',
    isApproved: true,
    isOpen: true,
    averageRating: 4.6,
    totalReviews: 98,
    meals: [
      { name: 'Jus de bissap', description: 'Jus d\'hibiscus frais avec gingembre', price: 500, category: 'Jus naturels' },
      { name: 'Jus de tamarin', description: 'Jus de tamarin sucré et épicé', price: 500, category: 'Jus naturels' },
      { name: 'Smoothie tropical', description: 'Mangue, ananas, papaye, lait de coco', price: 1200, category: 'Smoothies' },
      { name: 'Cocktail sans alcool', description: 'Grenadine, citron vert, ginger beer, menthe', price: 1500, category: 'Cocktails' },
      { name: 'Plateau de fruits', description: 'Assortiment de fruits frais de saison', price: 2000, category: 'Snacks' },
    ],
  },
];

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to MongoDB');

  // Remove previous seed data
  await Business.deleteMany({});
  await Meal.deleteMany({});
  console.log('Cleared existing businesses and meals');

  // Find or create a seed owner user
  let owner = await User.findOne({ email: 'seed@ordercam.test' });
  if (!owner) {
    owner = await User.create({
      firebaseUid: 'seed-owner-001',
      email: 'seed@ordercam.test',
      firstName: 'Seed',
      lastName: 'Owner',
      role: 'business',
    });
    console.log('Created seed owner user');
  }

  for (const data of BUSINESSES) {
    const { meals, ...businessData } = data;
    const business = await Business.create({ ...businessData, owner: owner._id });
    console.log(`Created business: ${business.name}`);

    for (const mealData of meals) {
      await Meal.create({ ...mealData, business: business._id });
    }
    console.log(`  → Added ${meals.length} meals`);
  }

  console.log('\nSeed complete.');
  await mongoose.disconnect();
}

seed().catch(err => {
  console.error('Seed failed:', err);
  process.exit(1);
});
