import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AppLayout } from "../components/AppLayout";
import { TitleCard } from "../components/TitleCard";
import { TitleModal } from "../components/TitleModal";
import { useFindTitle } from "../lib/catalog";
import { useApp } from "../context/AppContext";
import type { Title } from "../types";

export default function MyList() {
  const { myList } = useApp();
  const [active, setActive] = useState<Title | null>(null);
  const navigate = useNavigate();
  const findTitle = useFindTitle();
  const items = myList.map(findTitle).filter((x): x is Title => !!x);

  return (
    <AppLayout>
      <div className="pt-24 md:pt-28 max-w-[1400px] mx-auto px-4 md:px-8 lg:px-12 pb-10">
        <div className="flex items-end justify-between mb-8 md:mb-10">
          <div>
            <h1 className="font-display text-4xl md:text-6xl">My List</h1>
            <p className="mt-2 text-ink-dim">
              {items.length} {items.length === 1 ? "title" : "titles"} saved for later
            </p>
          </div>
        </div>

        {items.length === 0 ? (
          <div className="text-center py-24 max-w-md mx-auto">
            <div className="text-7xl mb-6">📚</div>
            <h2 className="text-2xl font-semibold mb-2">Your list is empty.</h2>
            <p className="text-ink-dim mb-6">
              Save the things you want to watch — they'll show up here, ready when you are.
            </p>
            <button onClick={() => navigate("/browse")} className="btn-primary">
              Discover titles
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 md:gap-4">
            {items.map((t) => (
              <div key={t.id} className="w-full">
                <TitleCard title={t} onOpen={setActive} />
              </div>
            ))}
          </div>
        )}
      </div>
      <TitleModal title={active} onClose={() => setActive(null)} onOpen={setActive} />
    </AppLayout>
  );
}
