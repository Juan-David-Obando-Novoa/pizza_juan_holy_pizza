
export type Category = 'pizzas' | 'bebidas' | 'tortas';

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: Category;
  imageUrl: string;
  isAvailable: boolean;
}

export interface CartItem extends Product {
  quantity: number;
}
