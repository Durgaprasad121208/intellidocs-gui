import PublicClientReviewPage from '@/features/client-review/PublicClientReviewPage';

type PageProps = {
  params: Promise<{ token: string }>;
};

export default async function Page({ params }: PageProps) {
  const { token } = await params;
  return <PublicClientReviewPage token={token} />;
}
