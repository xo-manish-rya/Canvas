import React from "react";
import { Zap, Search, LogOut, LogIn } from "lucide-react";
import { useSession, signIn, signOut } from "next-auth/react";
import Image from "next/image";

type Folder = {
  id: string;
  name: string;
  createdAt: Date;
};

interface Props {
  onChange: (value: string) => void;
  onClick: () => void;
  value: string;
  searchBar: boolean;
  className?: string;
  currentFolder: Folder | undefined;
}

const Header = ({
  onChange,
  onClick,
  value,
  searchBar = true,
  className,
  currentFolder,
}: Props) => {
  const { data: session } = useSession();

  return (
    <header className="bg-white border-b-4 border-black sticky top-0 z-50">
      <div className="max-w-[1600px] mx-auto px-8 py-6">
        <div className="flex items-center justify-between mb-4">
          {/* LOGO */}
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-black flex items-center justify-center retro-border-thin">
              <Zap className="w-6 h-6 text-yellow-400" />
            </div>

            <div>
              <h1 className="text-4xl font-neueUltraBold uppercase tracking-tight">
                Canvas<span className="text-yellow-500">.</span>Studio
              </h1>
              <p className="text-xs text-neutral-600 font-neueLight uppercase tracking-wider">
                Your Creative Workspace
              </p>
            </div>
          </div>

          {/* SEARCH + AUTH */}

          <div className="flex items-center gap-4">
            {searchBar && (
              <div className="relative w-96">
                <input
                  type="text"
                  placeholder="SEARCH CANVASES..."
                  value={value}
                  onChange={(e) => onChange(e.target.value)}
                  className="w-full px-4 py-3 border-3 border-black bg-white focus:outline-none uppercase text-sm font-neueLight placeholder-neutral-400"
                />
                <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5" />
              </div>
            )}
            {/* AUTH BUTTON */}
            {session ? (
              <div className="flex items-cener gap-3">
                {/* User avatar + name */}
                <div className="flex items-center gap-2 border-2 border-black px-3 py-2 bg-neutral-100">
                  {session.user?.image && (
                    <Image
                      src={session.user.image}
                      alt="avatar"
                      width={28}
                      height={28}
                      className="rounded-full border-2 border-black"
                    />
                  )}
                  <span className="text-xs font-neueRegular uppercase hidden sm:block">
                    {session.user?.name?.split(" ")[0]}
                  </span>
                </div>

                {/* Logout button */}
                <button
                  onClick={() => signOut({ callbackUrl: "/" })}
                  className="retro-button flex items-center gap-2 bg-black text-yellow-400 px-4 py-2 font-neueUltraBold uppercase text-xs hover:bg-neutral-800"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              // Login button
              <button
                onClick={() => signIn("google", { callbackUrl: "/" })}
                className="retro-button flex items-center justify-center cursor-pointer gap-2 bg-yellow-400 px-4 py-2 font-neueUltraBold uppercase text-xs hover:bg-yellow-500"
              >
                <LogIn className="w-4 h-4" />
                <span>Login</span>
              </button>
            )}
          </div>
        </div>

        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm bg-neutral-200 px-4 py-2 border-2 border-black font-bold">
          <span className="text-neutral-600">&gt;&gt;</span>
          <button
            className="hover:text-yellow-600 font-neueRegular transition-colors uppercase"
            onClick={onClick}
          >
            ROOT
          </button>
          {currentFolder && currentFolder.id !== "all" && (
            <>
              <span className="text-neutral-600">/</span>
              <span className="uppercase">{currentFolder.name}</span>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
