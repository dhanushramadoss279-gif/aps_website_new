import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import PageHero from '../components/ui/PageHero';
import ProjectGrid from '../components/ui/ProjectGrid';
import { useSite } from '../context/SiteContext';
import { useSeo } from '../lib/useSeo';

export default function Gallery() {
  const { projects } = useSite();
  const [params, setParams] = useSearchParams();
  const category = params.get('category') ?? 'all';
  // Products (furniture & decor) first, then all project photographs
  const items = useMemo(() => [...projects.filter((p) => p.kind === 'product'), ...projects.filter((p) => p.kind !== 'product')], [projects]);
  useSeo('Product Gallery', 'Designer tables, chairs, swing chairs, sculptures and metal products fabricated by APS Fabrication.');
  return (
    <>
      <PageHero crumb="Product Gallery" title="Product Gallery" sub="Designer furniture, decor and fabricated products – browse by category and tap any image to preview." image="/images/furniture/17.webp" />
      <section className="py-10 sm:py-14">
        <div className="container-site">
          <ProjectGrid items={items} category={category} onCategory={(c) => setParams(c === 'all' ? {} : { category: c }, { replace: true })} />
        </div>
      </section>
    </>
  );
}
