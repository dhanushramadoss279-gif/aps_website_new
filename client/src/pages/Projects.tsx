import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import PageHero from '../components/ui/PageHero';
import ProjectGrid from '../components/ui/ProjectGrid';
import { useSite } from '../context/SiteContext';
import { useSeo } from '../lib/useSeo';

export default function Projects() {
  const { projects } = useSite();
  const [params, setParams] = useSearchParams();
  const category = params.get('category') ?? 'all';
  const items = useMemo(() => projects.filter((p) => p.kind === 'project'), [projects]);
  useSeo('Our Projects', 'Completed gates, railings, glass railings, laser cutting, corten steel, metal doors, sculptures and architectural metal works by APS Fabrication.');
  return (
    <>
      <PageHero crumb="Our Projects" title="Our Latest Works" sub="Explore our completed projects across residential, commercial and institutional spaces." image="/images/gates/gate6.webp" />
      <section className="py-10 sm:py-14">
        <div className="container-site">
          <ProjectGrid
            items={items}
            category={category}
            onCategory={(c) => setParams(c === 'all' ? {} : { category: c }, { replace: true })}
          />
        </div>
      </section>
    </>
  );
}
