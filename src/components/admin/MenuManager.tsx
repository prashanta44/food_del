import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { CATEGORIES } from "../../data/seed";
import { money } from "../../lib/format";
import { ease } from "../../lib/motion";
import { useStore } from "../../store/store";
import { useUI } from "../../store/ui";
import type { CategoryId, MenuItem } from "../../types";
import { ConfirmDialog } from "../ui/ConfirmDialog";
import { DishArt } from "../ui/DishArt";
import { EditIcon, PlusIcon, TrashIcon } from "../ui/Icons";
import { Switch } from "../ui/Switch";
import { TagPill } from "../ui/Tags";
import { ProductForm } from "./ProductForm";

export function MenuManager() {
  const { state, toggleAvailability, deleteItem } = useStore();
  const { notify } = useUI();
  const [editing, setEditing] = useState<MenuItem | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [toDelete, setToDelete] = useState<MenuItem | null>(null);
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState<CategoryId | "all">("all");

  const items = state.menu
    .filter((m) => cat === "all" || m.category === cat)
    .filter((m) => m.name.toLowerCase().includes(query.trim().toLowerCase()));

  const openForm = (item: MenuItem | null) => {
    setEditing(item);
    setFormOpen(true);
  };

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <label htmlFor="menu-search" className="sr-only">
          Search dishes
        </label>
        <input id="menu-search" className="field !w-64 !rounded-full !py-2" placeholder="Search dishes…" value={query} onChange={(e) => setQuery(e.target.value)} />
        <label htmlFor="menu-cat" className="sr-only">
          Filter by category
        </label>
        <select id="menu-cat" className="field !w-auto !rounded-full !py-2" value={cat} onChange={(e) => setCat(e.target.value as CategoryId | "all")}>
          <option value="all">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
        </select>
        <button type="button" className="btn btn-primary ml-auto" onClick={() => openForm(null)}>
          <PlusIcon width={16} height={16} /> Add product
        </button>
      </div>

      <div className="mt-6 overflow-hidden rounded-[22px] border border-line bg-cream/60">
        <div className="hidden grid-cols-[minmax(0,1fr)_150px_90px_150px_96px] gap-4 border-b border-line px-5 py-3 text-[11.5px] font-semibold uppercase tracking-[0.14em] text-ink-faint md:grid" aria-hidden>
          <span>Dish</span>
          <span>Category</span>
          <span className="text-right">Price</span>
          <span>Availability</span>
          <span className="text-right">Actions</span>
        </div>
        {items.length === 0 ? (
          <p className="px-5 py-14 text-center text-ink-soft">No dishes match. Add one, or clear the search.</p>
        ) : (
          <ul className="divide-y divide-line">
            <AnimatePresence initial={false}>
              {items.map((m) => (
                <motion.li
                  key={m.id}
                  layout
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.4, ease: ease.out }}
                  className="overflow-hidden"
                >
                  <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-3 px-5 py-4 md:grid-cols-[minmax(0,1fr)_150px_90px_150px_96px]">
                    <div className="flex min-w-0 items-center gap-3.5">
                      <div className={`h-14 w-14 shrink-0 overflow-hidden rounded-xl ${m.available ? "" : "opacity-55 grayscale"}`}>
                        <DishArt image={m.image} />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-display text-[17px]">
                          {m.name}
                          {m.featured && <span className="ml-2 align-middle font-sans text-[10px] font-semibold uppercase tracking-[0.14em] text-accent">Featured</span>}
                        </p>
                        <p className="truncate text-[12.5px] italic text-ink-faint">{m.note}</p>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5">
                          {m.tags.map((t) => (
                            <TagPill key={t} tag={t} compact />
                          ))}
                          <span className="text-[12px] text-ink-faint tnum">{m.prepMinutes} min</span>
                        </div>
                      </div>
                    </div>
                    <span className="hidden text-[14px] text-ink-soft md:block">{CATEGORIES.find((c) => c.id === m.category)?.label}</span>
                    <span className="text-right font-display text-[17px] tnum">{money(m.price)}</span>
                    <div className="col-span-2 flex items-center justify-between gap-3 md:col-span-1 md:justify-start">
                      <Switch
                        checked={m.available}
                        onChange={() => {
                          toggleAvailability(m.id);
                          notify(m.available ? `${m.name} marked sold out` : `${m.name} is back on`);
                        }}
                        label={m.available ? "Available" : "Sold out"}
                      />
                      <div className="flex gap-1 md:hidden">
                        <RowActions onEdit={() => openForm(m)} onDelete={() => setToDelete(m)} name={m.name} />
                      </div>
                    </div>
                    <div className="hidden justify-end gap-1 md:flex">
                      <RowActions onEdit={() => openForm(m)} onDelete={() => setToDelete(m)} name={m.name} />
                    </div>
                  </div>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        )}
      </div>
      <p className="mt-3 text-[12.5px] text-ink-faint">Changes sync to the storefront instantly — and to other open tabs.</p>

      <ProductForm open={formOpen} item={editing} onClose={() => setFormOpen(false)} />
      <ConfirmDialog
        open={!!toDelete}
        title="Delete this dish?"
        body={toDelete ? `“${toDelete.name}” will be removed from the menu and from any bags. Past orders keep their record.` : ""}
        confirmLabel="Delete dish"
        onClose={() => setToDelete(null)}
        onConfirm={() => {
          if (!toDelete) return;
          deleteItem(toDelete.id);
          notify(`Deleted “${toDelete.name}”`);
        }}
      />
    </div>
  );
}

function RowActions({ onEdit, onDelete, name }: { onEdit: () => void; onDelete: () => void; name: string }) {
  return (
    <>
      <button type="button" className="icon-btn" onClick={onEdit} aria-label={`Edit ${name}`}>
        <EditIcon width={17} height={17} />
      </button>
      <button type="button" className="icon-btn hover:!bg-accent-soft hover:text-accent-deep" onClick={onDelete} aria-label={`Delete ${name}`}>
        <TrashIcon width={17} height={17} />
      </button>
    </>
  );
}
