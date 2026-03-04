export interface ProductImage {
  src: string;
}

export interface HaravanProduct {
  id: number;
  title: string;
  body_html?: string;
  images: ProductImage[] | string[];
  [key: string]: any;
}

export interface DetectedKeyword {
  word: string;
  count: number;
}
