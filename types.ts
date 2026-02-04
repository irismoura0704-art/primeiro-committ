
export enum UserRole {
  ADMIN = 'ADMIN',
  USER = 'USER'
}

export type BookCategory = 'Educação Infantil' | 'Ensino Fundamental Anos Iniciais' | 'Ensino Fundamental Anos Finais';

export interface User {
  id: string;
  email: string;
  password?: string;
  role: UserRole;
  teacherCode: string;
  teachingArea?: BookCategory;
}

export interface Book {
  id: string;
  title: string;
  author: string;
  description: string;
  category: BookCategory;
  pdfBlob: Blob;
  coverBlob?: Blob; // Armazena a capa original enviada pelo gestor
  coverUrl?: string; // URL temporária ou fallback
  createdAt: number;
}
