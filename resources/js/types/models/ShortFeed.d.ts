import type { Feed } from '@/types/generated/models';

type ShortFeed = Pick<Feed, 'id' | 'name', 'favicon_url'>;

export default ShortFeed;
