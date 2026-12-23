import { MenuCategory } from './menu/schemas/menu.schema';

export const DEMO_USERS = [
  {
    name: 'Demo Customer',
    email: 'demo@burger.com',
    password: 'password123',
    phone: '5550100',
    role: 'user' as const,
  },
  {
    name: 'Kitchen Admin',
    email: 'admin@burger.com',
    password: 'admin123',
    phone: '5550199',
    role: 'admin' as const,
  },
];

export const DEMO_MENU = [
  {
    title: 'Classic Cheeseburger',
    description: 'Beef patty, American cheese, lettuce, tomato, onion, and pickles.',
    price: 9.99,
    category: MenuCategory.BURGERS,
    featured: true,
  },
  {
    title: 'BBQ Bacon Burger',
    description: 'Smoky BBQ sauce, crispy bacon, cheddar, and onion rings.',
    price: 12.99,
    category: MenuCategory.BURGERS,
    featured: true,
  },
  {
    title: 'Mushroom Swiss Burger',
    description: 'Sauteed mushrooms, Swiss cheese, garlic aioli, and herbs.',
    price: 11.99,
    category: MenuCategory.BURGERS,
  },
  {
    title: 'Spicy Jalapeno Burger',
    description: 'Jalapenos, pepper jack, chipotle mayo, and lettuce.',
    price: 10.99,
    category: MenuCategory.BURGERS,
    spicy: true,
    featured: true,
  },
  {
    title: 'Veggie Burger',
    description: 'Plant-based patty with avocado, sprouts, tomato, and vegan mayo.',
    price: 8.99,
    category: MenuCategory.BURGERS,
    vegetarian: true,
  },
  {
    title: 'French Fries',
    description: 'Crispy golden fries seasoned with sea salt.',
    price: 4.99,
    category: MenuCategory.SIDES,
  },
  {
    title: 'Onion Rings',
    description: 'Beer-battered onion rings with ranch dipping sauce.',
    price: 5.99,
    category: MenuCategory.SIDES,
  },
  {
    title: 'Sweet Potato Fries',
    description: 'Oven-baked sweet potato fries with cinnamon sugar.',
    price: 5.49,
    category: MenuCategory.SIDES,
    vegetarian: true,
  },
  {
    title: 'Coleslaw',
    description: 'Creamy coleslaw with cabbage, carrots, and house dressing.',
    price: 3.99,
    category: MenuCategory.SIDES,
    vegetarian: true,
  },
  {
    title: 'Coca-Cola',
    description: 'Classic Coca-Cola served chilled.',
    price: 2.99,
    category: MenuCategory.DRINKS,
  },
  {
    title: 'Lemonade',
    description: 'Freshly squeezed lemonade with mint.',
    price: 3.49,
    category: MenuCategory.DRINKS,
  },
  {
    title: 'Iced Tea',
    description: 'Sweet or unsweet iced tea.',
    price: 2.99,
    category: MenuCategory.DRINKS,
  },
  {
    title: 'Milkshake',
    description: 'Thick and creamy vanilla milkshake.',
    price: 4.99,
    category: MenuCategory.DRINKS,
  },
  {
    title: 'Chocolate Brownie',
    description: 'Warm brownie with a chocolate crust.',
    price: 4.49,
    category: MenuCategory.DESSERTS,
    vegetarian: true,
  },
];
