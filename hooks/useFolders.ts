import z from "zod";
import { Folder, Canvas } from "@/interface";
import { useState, useEffect } from "react";
import { setFolders } from "@/libs/dataslice";
import { useDispatch, useSelector } from "react-redux";
import ErrorToast from "@/components/custom/Toast/ErrorToast";
import { RootState } from "@/libs/store";

const ALL_FOLDER: Folder = {
  id: "all",
  name: "All Canvases",
  color: "#FBBF24",
  userId: "",
  canvases: [],
  createdAt: new Date(),
  updatedAt: new Date(),
};

export const useFolders = () => {
  const dispatch = useDispatch();
  const folders = useSelector(
    (state: RootState) => state.dataSlice.folders ?? [],
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      try {
        const res = await fetch("/api/folders/get-all");
        if (!res.ok) {
          return ErrorToast("Failed to fetch folders");
        }
        const data: Folder[] = await res.json();
        dispatch(setFolders([ALL_FOLDER, ...data]));
      } catch (error) {
        console.error("Load folders error:", error);
      }
      finally{
        setLoading(false)
      }
    };
    load();
  }, [dispatch]);

  const createFolder = async (name: string) => {
    if (!name.trim()) return;

    try {
      const res = await fetch("/api/folders/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      if (!res.ok) {
        return ErrorToast("Failed to create folder");
      }
      const data: Folder = await res.json();
      dispatch(setFolders([...folders, data]));
    } catch (error) {
      console.error("Create folder error:", error);
    } 
  };

  const deleteFolder = async (folderId: string) => {
    try {
      const res = await fetch(`/api/folders/delete?id=${folderId}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        return ErrorToast("Failed to delete folder");
      }
      dispatch(setFolders(folders.filter((f) => f.id !== folderId)));
    } catch (error) {
      console.error("Delete folder error:", error);
    }
  };

  return { folders, loading, createFolder, deleteFolder };
};
