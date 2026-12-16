import { useTranslation } from 'react-i18next';
import PageLayout from '@/components/PageLayout';
import IsoItCalculator from '@/components/IsoItCalculator';

const IsoItPage = () => {
  const { t } = useTranslation('isoIt');
  return (
    <PageLayout title={t('shortTitle')} compactBottom wideDesktop>
      <IsoItCalculator />
    </PageLayout>
  );
};

export default IsoItPage;
