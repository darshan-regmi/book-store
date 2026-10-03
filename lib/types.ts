export interface Book {
  id: string;
  title: string;
  author: string;
  price: number;
  description: string;
  coverImage: string;
  downloadUrl?: string;
  featured?: boolean;
  rating?: number;
  reviews?: number;
  createdAt?: Date;
}
