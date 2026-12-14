export type Product = {
  id: string;
  categoryId: string; // refers to Category.id
  name: string;
  price: number; // rupees, stored as a number; the UI adds the ₹ symbol
  quantity: string; // pack size, not stock
  image: string;
};

export const products: Product[] = [
  // Stationery (categoryId '1')
  {
    id: 'p1',
    categoryId: '1',
    name: 'Spiral Notebook A5, Ruled',
    price: 60,
    quantity: '200 pages',
    image: 'https://images.unsplash.com/photo-1531346878377-a5be20888e57?w=400',
  },
  {
    id: 'p2',
    categoryId: '1',
    name: 'Black Gel Pens',
    price: 50,
    quantity: 'Pack of 5',
    image: 'https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?w=400',
  },
  {
    id: 'p3',
    categoryId: '1',
    name: 'Colour Pencil Set',
    price: 120,
    quantity: '12 shades',
    image: 'https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?w=400',
  },

  // Snacks (categoryId '2')
  {
    id: 'p4',
    categoryId: '2',
    name: 'Classic Salted Potato Chips',
    price: 20,
    quantity: '52 g',
    image: 'https://images.unsplash.com/photo-1599490659213-e2b9527bd087?w=400',
  },
  {
    id: 'p5',
    categoryId: '2',
    name: 'Choco Chip Cookies',
    price: 40,
    quantity: '150 g',
    image: 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=400',
  },
  {
    id: 'p6',
    categoryId: '2',
    name: 'Dark Chocolate Bar',
    price: 80,
    quantity: '100 g',
    image: 'https://images.unsplash.com/photo-1511381939415-e44015466834?w=400',
  },

  // Study Gear (categoryId '3')
  {
    id: 'p7',
    categoryId: '3',
    name: 'Laptop Backpack',
    price: 1299,
    quantity: '25 L',
    image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400',
  },
  {
    id: 'p8',
    categoryId: '3',
    name: 'Over-Ear Headphones',
    price: 699,
    quantity: '1 piece',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400',
  },
  {
    id: 'p9',
    categoryId: '3',
    name: 'Compact Wireless Keyboard',
    price: 899,
    quantity: '1 piece',
    image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=400',
  },

  // Bottles (categoryId '4')
  {
    id: 'p10',
    categoryId: '4',
    name: 'Insulated Steel Bottle',
    price: 549,
    quantity: '750 ml',
    image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=400',
  },
  {
    id: 'p11',
    categoryId: '4',
    name: 'Gym Shaker Bottle',
    price: 299,
    quantity: '600 ml',
    image: 'https://images.unsplash.com/photo-1610824352934-c10d87b700cc?w=400',
  },
  {
    id: 'p12',
    categoryId: '4',
    name: 'Packaged Drinking Water',
    price: 20,
    quantity: '1 L',
    image: 'https://images.unsplash.com/photo-1523362628745-0c100150b504?w=400',
  },

  // Room Essentials (categoryId '5')
  {
    id: 'p13',
    categoryId: '5',
    name: 'LED Desk Lamp',
    price: 749,
    quantity: '1 piece',
    image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=400',
  },
  {
    id: 'p14',
    categoryId: '5',
    name: 'Soft Hostel Pillow',
    price: 399,
    quantity: '1 piece',
    image: 'https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?w=400',
  },
  {
    id: 'p15',
    categoryId: '5',
    name: 'Canvas Tote Bag',
    price: 199,
    quantity: '1 piece',
    image: 'https://images.unsplash.com/photo-1544816155-12df9643f363?w=400',
  },
];
