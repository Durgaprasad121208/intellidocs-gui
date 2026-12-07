import { ProjectDetailPage } from '@/features/projects/ProjectDetailPage';

export default async function ProjectCodePage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  return <ProjectDetailPage projectCode={code} />;
}
