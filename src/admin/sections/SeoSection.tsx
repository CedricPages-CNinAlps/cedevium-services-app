import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useAdminData, SeoConfig } from '../../contexts/AdminDataContext';
import { FormField, FormTextarea, SectionCard, SaveButton, ToggleField, StringListEditor } from '../AdminComponents';
import { SortableItem, DragSortContext, DragEndEvent, arrayMove } from '../SortableItem';

type Faq = SeoConfig['faq'][number];

const SeoSection: React.FC = () => {
  const { seoConfig, updateSeoConfig } = useAdminData();
  const [local, setLocal] = useState<SeoConfig>(() => JSON.parse(JSON.stringify(seoConfig)));
  const [saved, setSaved] = useState(false);

  const update = <K extends keyof SeoConfig>(field: K, value: SeoConfig[K]) =>
    setLocal(prev => ({ ...prev, [field]: value }));
  const field = (label: string, key: keyof SeoConfig, placeholder?: string) => (
    <FormField label={label} value={local[key] as string} onChange={(v) => update(key, v as never)} placeholder={placeholder} />
  );

  const updateFaq = (index: number, patch: Partial<Faq>) =>
    update('faq', local.faq.map((f, i) => (i === index ? { ...f, ...patch } : f)));

  // Les questions n'ont pas d'id : l'index sert d'identifiant de glisser-déposer
  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    update('faq', arrayMove(local.faq, Number(active.id), Number(over.id)));
  };

  const handleSave = () => {
    updateSeoConfig(local);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-4">
      <div className="bg-blue-50 border border-blue-200 rounded-xl px-5 py-4 text-sm text-blue-800">
        Ces réglages remplacent les balises du <code>&lt;head&gt;</code> au chargement du site (titre, description,
        Open Graph, géolocalisation et données structurées schema.org). Google les lit, mais les réseaux sociaux et
        la plupart des robots IA lisent seulement le <code>index.html</code> statique.
      </div>

      <SectionCard title="Référencement (SEO)">
        <div className="space-y-4">
          {field('URL du site (canonique)', 'siteUrl', 'https://cedevium-services.fr/')}
          {field(`Titre de la page (${local.title.length}/60)`, 'title')}
          <FormTextarea label={`Meta description (${local.description.length}/160)`} value={local.description}
            onChange={(v) => update('description', v)} rows={3} />
          {field('Mots-clés (séparés par des virgules)', 'keywords', 'développement web, SaaS, Meylan, Grenoble...')}
          {field('Image de partage (Open Graph, 1200×630)', 'ogImage', 'https://...')}
          <ToggleField label="Autoriser l'indexation" checked={local.indexable} onChange={(v) => update('indexable', v)}
            description="Désactivé : robots « noindex, nofollow » (le site disparaît des moteurs)." />
        </div>
      </SectionCard>

      <SectionCard title="Entreprise & localisation (GEO local)" defaultOpen={false}>
        <div className="space-y-4">
          {field("Nom de l'entreprise", 'businessName')}
          <FormTextarea label="Description de l'entreprise" value={local.businessDescription}
            onChange={(v) => update('businessDescription', v)} rows={2} />
          {field('Adresse', 'streetAddress')}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {field('Code postal', 'postalCode')}
            {field('Ville', 'locality')}
            {field('Région / département', 'region', 'Isère')}
            {field('Code région ISO (geo.region)', 'regionCode', 'FR-38')}
            {field('Pays (code ISO)', 'country', 'FR')}
            {field("Zone d'intervention", 'areaServed', 'France')}
            {field('Latitude', 'latitude', '45.2096')}
            {field('Longitude', 'longitude', '5.7807')}
            {field('Email', 'email')}
            {field('Téléphone', 'phone', '+33 6 ...')}
            {field('Gamme de prix', 'priceRange', '€€')}
          </div>
          <StringListEditor label="Profils officiels (LinkedIn, Google Business, Malt...)" items={local.sameAs}
            onChange={(v) => update('sameAs', v)} placeholder="https://www.linkedin.com/company/..." />
        </div>
      </SectionCard>

      <SectionCard title="FAQ (GEO — moteurs de réponse IA)" defaultOpen={false}>
        <p className="text-xs text-gray-400 mb-3">
          Publiée en données structurées FAQPage. Des questions/réponses courtes et factuelles aident Google et les IA
          (ChatGPT, Perplexity, Gemini) à citer le site. Les offres sont générées automatiquement depuis les activités.
        </p>
        <DragSortContext onDragEnd={handleDragEnd}>
          {local.faq.map((f, index) => (
            <SortableItem key={index} id={String(index)}>
              {(dragHandle) => (
                <SectionCard title={f.question || `Question ${index + 1}`} defaultOpen={false} dragHandle={dragHandle}
                  published={f.published} onTogglePublish={() => updateFaq(index, { published: f.published === false })}>
                  <div className="space-y-4">
                    <div className="flex justify-end">
                      <button type="button" onClick={() => update('faq', local.faq.filter((_, i) => i !== index))}
                        className="flex items-center gap-1 text-xs text-red-400 hover:text-red-600">
                        <Trash2 size={14} /> Supprimer
                      </button>
                    </div>
                    <FormField label="Question" value={f.question} onChange={(v) => updateFaq(index, { question: v })} />
                    <FormTextarea label="Réponse" value={f.answer} onChange={(v) => updateFaq(index, { answer: v })} rows={3} />
                  </div>
                </SectionCard>
              )}
            </SortableItem>
          ))}
        </DragSortContext>
        <button type="button" onClick={() => update('faq', [...local.faq, { question: '', answer: '' }])}
          className="w-full flex items-center justify-center gap-2 py-3 border-2 border-dashed border-gray-300 rounded-xl text-sm text-gray-500 hover:border-[#DC582A] hover:text-[#DC582A] transition-colors">
          <Plus size={18} /> Ajouter une question
        </button>
      </SectionCard>

      <div className="flex justify-end pt-2">
        <SaveButton onSave={handleSave} saved={saved} />
      </div>
    </div>
  );
};

export default SeoSection;
