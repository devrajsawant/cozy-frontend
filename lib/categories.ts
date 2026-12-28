export type Category = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  sortOrder: number;
  children: Category[];
};

export type CategoriesResponse = {
  success: boolean;
  message: string;
  data: Category[];
};
