export interface Canvas {
  id: string;
  title: string;
  content: string;
  thumbnail: string;
  isFavorite: boolean;
  userId: string; //! ← added
  folder: Folder | null;
  folderId: string | null;
  //   versions: CanvasVersion[];
  lastOpened: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface Folder {
  id: string;
  name: string;
  color: string;
  userId: string; //! ← added
  canvases: Canvas[];
  createdAt: Date;
  updatedAt: Date;
}

export interface CanvasVersion {
  id: string;
  canvas: Canvas;
  versionNumber: number;
  content: string;
  lastOpened: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface User {
  id: string;
  name?: string;
  email?: string;
  image?: string;
  avatar?: string;
  createdAt: Date;
  updatedAt: Date;
}
