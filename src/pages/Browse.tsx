import { useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { AppLayout } from "../components/AppLayout";
import { ContentRow } from "../components/ContentRow";
import { HeroBillboard } from "../components/HeroBillboard";
import { TitleModal } from "../components/TitleModal";
import { useFindTitle, useHomeRows } from "../lib/catalog";
import type { Row, Title } from "../types";
import { useApp } from "../context/AppContext";

type Category = "all" | "series" | "movies" | "new";

export default function Browse() {
  const { category } = useParams<{ category?: string }>();
  const cat: Category =
    category === "series"
      ? "series"
      : category === "movies"
      ? "movies"
      : category === "new"
      ? "new"
      : "all";
  const [active, setActive] = useState<Title | null>(null);
  const { profile } = useApp();
  const findTitle = useFindTitle();
  const homeRows = useHomeRows({ kids: !!profile?.isKid });

  const rows = useMemo<Row[]>(() => {
    if (profile?.isKid) return homeRows;
    if (cat === "all") return homeRows;
    const predicate =
      cat === "series"
        ? (id: string) => findTitle(id)?.type === "series"
        : cat === "movies"
        ? (id: string) => findTitle(id)?.type === "movie"
        : (id: string) => !!findTitle(id)?.isNew;
    return homeRows
      .map((r) => ({ ...r, titleIds: r.titleIds.filter(predicate) }))
      .filter((r) => r.titleIds.length);
  }, [cat, profile?.isKid, homeRows, findTitle]);

  const featured = useMemo<Title[]>(() => {
    const ids = profile?.isKid
      ? ["t11", "t30", "t13"]
      : ["t1", "t16", "t21", "t26", "t10"];
    return ids
      .map((id) => findTitle(id))
      .filter((x): x is Title => !!x);
  }, [profile?.isKid, findTitle]);

  return (
    <AppLayout>
      <HeroBillboard titles={featured} onOpen={setActive} />
      <div className="relative -mt-24 md:-mt-32 pt-4 md:pt-6 z-10">
        {rows.map((r) => (
          <ContentRow key={r.id} row={r} onOpen={setActive} />
        ))}
      </div>
      <TitleModal title={active} onClose={() => setActive(null)} onOpen={setActive} />
    </AppLayout>
  );
}
