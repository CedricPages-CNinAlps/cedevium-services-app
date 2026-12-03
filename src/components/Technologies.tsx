import React from 'react';
import { useAdminData, isPublished } from '../contexts/AdminDataContext';
import SectionTitle from '../animations/SectionTitle';

const Technologies: React.FC = () => {
  const { technologiesData } = useAdminData();
  const items = technologiesData.items.filter(isPublished);
  if (!isPublished(technologiesData) || items.length === 0) return null;

  // Le dernier mot du titre est mis en valeur, comme dans les autres sections
  const words = technologiesData.title.trim().split(' ');
  const highlight = words.pop() || '';

  const renderList = (hidden: boolean) => (
    <ul className="flex shrink-0 gap-6 pr-6" aria-hidden={hidden || undefined}>
      {items.map((tech, i) => (
        <li key={i} className="flex w-36 flex-col items-center gap-3 rounded-2xl bg-white p-5 shadow-md ring-1 ring-black/5 transition-transform duration-300 hover:-translate-y-1">
          <img src={tech.logo} alt={hidden ? '' : tech.alt || tech.name} loading="lazy" className="h-14 w-14 object-contain" />
          <span className="text-sm font-semibold text-blue-night">{tech.name}</span>
        </li>
      ))}
    </ul>
  );

  return (
    <section id="technologies" className="relative py-24 bg-gray-50 overflow-hidden">
      <div className="relative container mx-auto px-4">
        <SectionTitle lead={words.join(' ')} highlight={highlight} subtitle={technologiesData.subtitle} />
      </div>
      <div className="marquee relative [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
        <div className="marquee-track flex w-max py-2">
          {renderList(false)}
          {renderList(true)}
        </div>
      </div>
    </section>
  );
};

export default Technologies;
