import { useEffect } from 'react';
import { useAdminData } from '../contexts/AdminDataContext';
import { applySeo } from '../utils/seo';

// Remplace les balises statiques d'index.html par la configuration du back office
const SeoTags: React.FC = () => {
  const { seoConfig, activitiesData, remoteLoaded } = useAdminData();
  useEffect(() => {
    if (remoteLoaded) applySeo(seoConfig, activitiesData.activities);
  }, [seoConfig, activitiesData, remoteLoaded]);
  return null;
};

export default SeoTags;
