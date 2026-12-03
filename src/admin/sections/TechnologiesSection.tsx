import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useAdminData, TechnologiesData } from '../../contexts/AdminDataContext';
import { FormField, SectionCard, SaveButton } from '../AdminComponents';
import { SortableItem, DragSortContext, DragEndEvent, arrayMove } from '../SortableItem';

type Item = TechnologiesData['items'][number];

const TechnologiesSection: React.FC = () => {
  const { technologiesData, updateTechnologiesData } = useAdminData();
  const [local, setLocal] = useState<TechnologiesData>(() => JSON.parse(JSON.stringify(technologiesData)));
  const [saved, setSaved] = useState(false);

  const updateItem = (index: number, patch: Partial<Item>) =>
    setLocal(prev => ({ ...prev, items: prev.items.map((it, i) => (i === index ? { ...it, ...patch } : it)) }));

  // Les éléments n'ont pas d'id : l'index sert d'identifiant de glisser-déposer
  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    setLocal(prev => ({ ...prev, items: arrayMove(prev.items, Number(active.id), Number(over.id)) }));
  };

  const handleSave = () => {
    updateTechnologiesData(local);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-4">
      <SectionCard title="Section Technologies (en-tête)" published={local.published}
        onTogglePublish={() => setLocal(prev => ({ ...prev, published: prev.published === false }))}>
        <p className="text-xs text-gray-400 mb-3">Le dernier mot du titre est affiché en orange.</p>
        <div className="space-y-4">
          <FormField label="Titre" value={local.title} onChange={(v) => setLocal(prev => ({ ...prev, title: v }))} />
          <FormField label="Sous-titre" value={local.subtitle} onChange={(v) => setLocal(prev => ({ ...prev, subtitle: v }))} />
        </div>
      </SectionCard>

      <DragSortContext onDragEnd={handleDragEnd}>
      {local.items.map((item, index) => (
        <SortableItem key={index} id={String(index)}>
          {(dragHandle) => (
        <SectionCard title={`${index + 1} — ${item.name}`} defaultOpen={index === 0} dragHandle={dragHandle}
          published={item.published} onTogglePublish={() => updateItem(index, { published: item.published === false })}>
          <div className="space-y-4">
            <div className="flex justify-end">
              <button type="button" onClick={() => setLocal(prev => ({ ...prev, items: prev.items.filter((_, i) => i !== index) }))}
                className="flex items-center gap-1 text-xs text-red-400 hover:text-red-600">
                <Trash2 size={14} /> Supprimer
              </button>
            </div>
            <FormField label="Nom" value={item.name} onChange={(v) => updateItem(index, { name: v })} />
            <div className="flex items-end gap-3">
              <div className="flex-1">
                <FormField label="URL du logo (SVG/PNG)" value={item.logo} onChange={(v) => updateItem(index, { logo: v })} placeholder="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/..." />
              </div>
              {item.logo && <img src={item.logo} alt="" className="h-10 w-10 object-contain mb-1" />}
            </div>
            <FormField label="Texte alternatif" value={item.alt} onChange={(v) => updateItem(index, { alt: v })} />
          </div>
        </SectionCard>
          )}
        </SortableItem>
      ))}
      </DragSortContext>

      <button type="button" onClick={() => setLocal(prev => ({ ...prev, items: [...prev.items, { name: 'Nouvelle technologie', logo: '', alt: '' }] }))}
        className="w-full flex items-center justify-center gap-2 py-3 border-2 border-dashed border-gray-300 rounded-xl text-sm text-gray-500 hover:border-[#DC582A] hover:text-[#DC582A] transition-colors">
        <Plus size={18} /> Ajouter une technologie
      </button>

      <div className="flex justify-end pt-2">
        <SaveButton onSave={handleSave} saved={saved} />
      </div>
    </div>
  );
};

export default TechnologiesSection;
