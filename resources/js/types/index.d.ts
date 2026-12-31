import type Breadcrumb from '@/types/Breadcrumb';
import type { User } from '@/types/generated/models';
import ShortFeed from '@/types/models/ShortFeed';

export type BasePageProps = {
	errors: object;
	auth: {
		user: User;
	};
};

export type PageProps<
	T extends Record<string, unknown> = Record<string, unknown>,
> = T &
	BasePageProps & {
		breadcrumbs?: Breadcrumb[];
		monthsAfterPruningFeedItems: number;
		selectedFeedId: number | null;
		unreadFeeds: ShortFeed[];
	};

export type WelcomeProps = PageProps & {
	contactEmail: string | null;
	githubUrl: string | null;
};

export type OtherProps = {
	[x: string]: unknown;
};

export type IconProps = {
	className?: string;
};
