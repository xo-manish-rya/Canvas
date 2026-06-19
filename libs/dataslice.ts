import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { Canvas, Folder, CanvasVersion } from "@/interface";

const initialState = {
  canvas: null as Canvas | null,
  canvases: [] as Canvas[],
  folders: [] as Folder[],
  canvasVersions: [] as CanvasVersion[],
};

const dataSlice = createSlice({
  name: "dataSlice",
  initialState,
  reducers: {
    setCanvas: (state, action: PayloadAction<Canvas>) => {
      state.canvas = action.payload;
    },
    setCanvases: (state, action: PayloadAction<Canvas[]>) => {
      state.canvases = action.payload;
    },
    updateCanvasInList: (state, action: PayloadAction<Canvas>) => {
      const index = state.canvases.findIndex((c) => c.id === action.payload.id);
      if (index !== -1) {
        state.canvases[index] = action.payload;
      }
    },
    setFolders: (state, action: PayloadAction<Folder[]>) => {
      state.folders = action.payload;
    },
    setCanvasVersions: (state, action: PayloadAction<CanvasVersion[]>) => {
      state.canvasVersions = action.payload;
    },
  },
});

export const {
  setCanvas,
  setCanvases,
  setFolders,
  setCanvasVersions,
  updateCanvasInList,
} = dataSlice.actions;
export default dataSlice.reducer;
