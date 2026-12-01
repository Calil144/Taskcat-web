export interface Board {
  id: string;
  name: string;
  colorHex: string;
  isArchived: boolean;
}

export interface TaskGroup {
  id: string;
  boardId: string;
  name: string;
  position: number;
  isArchived: boolean;
}
