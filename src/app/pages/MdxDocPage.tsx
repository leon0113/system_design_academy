import { mdxComponents } from '@/components/lesson/mdx-components';
import type { MdxModule } from '@/content/registry';
import { useAsync } from '@/lib/use-async';
import { ErrorBlock, LoadingBlock } from './common';

/** Renders a problem or project MDX file. */
export function MdxDoc({ id, load }: { id: string; load: (() => Promise<MdxModule>) | undefined }) {
  const state = useAsync(id, async () => {
    if (!load) throw new Error(`No content for ${id}`);
    return (await load()).default;
  });
  if (state.status === 'loading') return <LoadingBlock />;
  if (state.status === 'error') return <ErrorBlock />;
  const Content = state.value;
  return (
    <article className="prose-lesson">
      <Content components={mdxComponents} />
    </article>
  );
}
