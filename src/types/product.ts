// A product as the app uses it. ids are normalized to strings (route params),
// price to a number (the database numeric can arrive as a number or string).
export type Product = {
  id: string;
  name: string;
  image: string;
  category_id: string; // refers to Category.id (database column name)
  quantity: string; // pack size, e.g. "750 ml", not stock
  price: number; // rupees; the UI adds the ₹ symbol
};
