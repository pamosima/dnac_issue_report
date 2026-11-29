export const routes = [
  '/',
  '/insights/',
  '/lab/',
  '/code/',
  '/talks/',
  '/videos/',
  '/about/',
  '/contact/',
  '/subscribe/',
  '/privacy/',
] as const;

export const draftSlugs = [
  { section: 'insights', slug: 'ai-and-deterministic-networks', title: 'AI is probabilistic' },
  {
    section: 'insights',
    slug: 'open-source-network-operations-stack',
    title: 'Building an open-source network operations stack',
  },
  {
    section: 'insights',
    slug: 'what-mcp-means-for-enterprise-infrastructure',
    title: 'What MCP actually means',
  },
  {
    section: 'insights',
    slug: 'source-of-truth-to-zero-touch-deployment',
    title: 'From source of truth to zero-touch deployment',
  },
  {
    section: 'insights',
    slug: 'what-autonomous-networks-require',
    title: 'What autonomous networks actually require',
  },
  { section: 'lab', slug: 'let-ai-break-the-lab', title: 'Let AI break the lab, not your network' },
] as const;
