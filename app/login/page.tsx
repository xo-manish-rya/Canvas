"use client";
import { signIn, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import Loader from "@/components/custom/Loader/Loader";

const LoginPage = () => {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (session) {
      const openNewCanvas = sessionStorage.getItem("openNewCanvas");
      const folderId = sessionStorage.getItem("newCanvasFolderId") || "all";

      if (openNewCanvas === "true") {
        sessionStorage.removeItem("openNewCanvas");
        sessionStorage.removeItem("newCanvasFolderId");

        fetch("/api/canvases", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: "Untitled Canvas",
            folderId: folderId === "all" ? null : folderId,
          }),
        })
          .then((res) => res.json())
          .then((data) => {
            if (data.id) {
              window.open(`/Editor?id=${data.id}`, "_blank");
              router.push("/");
            } else {
              router.push("/");
            }
          })
          .catch(() => router.push("/"));
      } else {
        router.push("/");
      }
    }
  }, [session, router]);

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-neutral-100">
        <Loader />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-neutral-100">
      <style>{`
        .retro-border { border: 3px solid #000; box-shadow: 6px 6px 0 #000; }
        .retro-button { border: 2px solid #000; box-shadow: 4px 4px 0 #000; transition: all 0.1s; }
        .retro-button:hover { transform: translate(2px, 2px); box-shadow: 2px 2px 0 #000; }
        .retro-button:active { transform: translate(4px, 4px); box-shadow: 0 0 0 #000; }
      `}</style>

      <div className="bg-white retro-border p-10 w-full max-w-md flex flex-col items-center gap-8">
        {/* Header */}
        <div className="flex flex-col items-center gap-3 w-full border-b-2 border-black pb-6">
          <div className="w-16 h-16 bg-yellow-400 border-2 border-black flex items-center justify-center text-3xl">
            🎨
          </div>
          <h1 className="text-2xl font-neueUltraBold uppercase tracking-wide">
            Canvas Editor
          </h1>
          <p className="text-xs text-neutral-500 uppercase font-neueRegular text-center">
            Sign in to create and save your canvases
          </p>
        </div>

        {/* Google Button */}
        <button
          className="retro-button cursor-pointer flex items-center gap-3 w-full justify-center bg-white px-6 py-3 font-neueUltraBold uppercase text-sm"
          onClick={() => signIn("google", { callbackUrl: "/login" })}
        >
          <svg className="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            />
          </svg>
          Continue with Google
        </button>

        <p className="text-xs text-neutral-400 uppercase font-neueRegular text-center">
          First time? Google sign-in automatically creates your account.
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
