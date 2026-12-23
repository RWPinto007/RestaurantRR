export type MenuCategory = 'burgers' | 'sides' | 'drinks';

export interface MenuItem {
  slug: string;
  name: string;
  description: string;
  price: number;
  image: string;
  category: MenuCategory;
  available: boolean;
}

export const CATALOG: MenuItem[] = [
  {
    slug: 'classic-cheeseburger',
    name: 'Cheeseburger Clássico',
    description: 'Carne, queijo, alface, tomate, cebola e pickles.',
    price: 9.99,
    image: '/images/burger-classic.jpg',
    category: 'burgers',
    available: true,
  },
  {
    slug: 'double-cheese-burger',
    name: 'Double Cheese Burger',
    description: 'Dois hambúrgueres e queijo duplo.',
    price: 14,
    image: '/images/burger-double.jpg',
    category: 'burgers',
    available: true,
  },
  {
    slug: 'bbq-bacon-burger',
    name: 'BBQ Bacon',
    description: 'Molho BBQ, bacon crocante, cheddar e anéis de cebola.',
    price: 12.99,
    image: '/images/burger-bbq.jpg',
    category: 'burgers',
    available: true,
  },
  {
    slug: 'mushroom-swiss-burger',
    name: 'Burger de Cogumelos',
    description: 'Cogumelos salteados, queijo suíço e molho de alho.',
    price: 11.99,
    image: '/images/burger-mushroom.jpg',
    category: 'burgers',
    available: true,
  },
  {
    slug: 'jalapeno-burger',
    name: 'Burger Picante',
    description: 'Jalapeños, queijo pepper jack e maionese chipotle.',
    price: 10.99,
    image: '/images/burger-jalapeno.jpg',
    category: 'burgers',
    available: true,
  },
  {
    slug: 'veggie-burger',
    name: 'Burger Vegetal',
    description: 'Hambúrguer vegetal, abacate, tomate e folhas.',
    price: 8.99,
    image: '/images/burger-veggie.jpg',
    category: 'burgers',
    available: true,
  },
  {
    slug: 'french-fries',
    name: 'Batatas Fritas',
    description: 'Batatas crocantes com sal.',
    price: 4.99,
    image: '/images/fries.jpg',
    category: 'sides',
    available: true,
  },
  {
    slug: 'onion-rings',
    name: 'Anéis de Cebola',
    description: 'Anéis panados com molho.',
    price: 5.99,
    image: '/images/onion-rings.jpg',
    category: 'sides',
    available: true,
  },
  {
    slug: 'sweet-potato-fries',
    name: 'Batata Doce',
    description: 'Batata doce com canela.',
    price: 5.49,
    image: '/images/sweet-fries.jpg',
    category: 'sides',
    available: true,
  },
  {
    slug: 'coleslaw',
    name: 'Salada de Couve',
    description: 'Couve e cenoura com molho cremoso.',
    price: 3.99,
    image: '/images/coleslaw.jpg',
    category: 'sides',
    available: true,
  },
  {
    slug: 'cola',
    name: 'Cola',
    description: 'Cola gelada com gelo.',
    price: 2.99,
    image: '/images/cola.jpg',
    category: 'drinks',
    available: true,
  },
  {
    slug: 'lemonade',
    name: 'Limonada',
    description: 'Limonada com menta.',
    price: 3.49,
    image: '/images/lemonade.jpg',
    category: 'drinks',
    available: true,
  },
  {
    slug: 'iced-tea',
    name: 'Chá Gelado',
    description: 'Chá gelado com limão.',
    price: 2.99,
    image: '/images/iced-tea.jpg',
    category: 'drinks',
    available: true,
  },
  {
    slug: 'vanilla-milkshake',
    name: 'Batido de Baunilha',
    description: 'Batido cremoso de baunilha.',
    price: 4.99,
    image: '/images/milkshake.jpg',
    category: 'drinks',
    available: true,
  },
];

export const CATEGORIES: { id: MenuCategory; label: string }[] = [
  { id: 'burgers', label: 'Burgers' },
  { id: 'sides', label: 'Acompanhamentos' },
  { id: 'drinks', label: 'Bebidas' },
];

export const SHOP = {
  name: "Tio Waldner's Burger",
  phone: '(555) 014-0198',
  phoneHref: 'tel:+15550140198',
  email: 'hello@tiowaldner.com',
  address: '18 Grill Street',
  hours: 'Aberto todos os dias, 11:00–22:00',
};
