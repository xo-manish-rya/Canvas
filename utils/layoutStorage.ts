export interface LayoutData {
  id: string;
  title: string;
  content: string; //Will store tldraw snapshot as JSON string
  thumbnail?: string;
  updateAt: number;
}

export const saveLayout = (
  id: string,
  title: string,
  content: string,
  thumbnail?: string,
) => {
  const layout: LayoutData = {
    id,
    title,
    content,
    thumbnail,
    updateAt: Date.now(),
  };
  localStorage.setItem(`active-layout-${id}`, JSON.stringify(layout));
  window.dispatchEvent(new Event("layout-updated"));
};

export const getLayout = (id: string): LayoutData | null => {
  if (typeof window === "undefined") return null;

  const data = localStorage.getItem(`active-layout-${id}`);
  return data ? JSON.parse(data) : null;
};

export const deleteLayout = (id: string) => {
  localStorage.removeItem(`active-layout-${id}`);
  window.dispatchEvent(new Event("layout-updated"));
};

export const getAllLayouts = (): LayoutData[] => {
  const layouts: LayoutData[] = [];

  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key?.startsWith("active-layout-")) {
      layouts.push(JSON.parse(localStorage.getItem(key)!));
    }
  }

  return layouts.sort((a, b) => b.updateAt - a.updateAt);
};

export const blobToDataUrl = (blob: Blob): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
};
