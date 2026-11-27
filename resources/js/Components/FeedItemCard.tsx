// biome-ignore-all lint/a11y/noNoninteractiveTabindex: we know what we're doing here

import { type RefObject, useState } from 'react';
import clsx from 'clsx';
import { useLaravelReactI18n } from 'laravel-react-internationalization';
import { Button } from '@/Components/Button';
import type { RouteParams } from 'ziggy-js';
import {
	ArrowTopRightOnSquareIcon,
	CalendarDaysIcon,
	EyeIcon,
	EyeSlashIcon,
	RssIcon,
} from '@heroicons/react/20/solid';
import { ImagePlaceholder, ImageWithBlurHash } from '@/Components/Image';
import type { FeedItem } from '@/types/generated/models';
import { Heading } from '@/Components/Heading';
import { useSetAtom } from 'jotai';
import {
	unreadFeedsAtom,
	updateUnreadFeedByFeedItem,
} from '@/Stores/unreadFeedsAtom';
import { useDateFormatter } from '@/Hooks/useDateFormatter';
import ky from '@/Utils/ky';
import LoadingIcon from '@/Components/Icons/LoadingIcon';
import { useKy } from '@/Hooks/useKy';

type FeedItemCardImageProps = {
	feedItem: FeedItem;
};

function FeedItemCardImage({ feedItem }: FeedItemCardImageProps) {
	const classes = 'w-full @md:w-40 @max-md:h-32 aspect-16/9 rounded-lg';

	return (
		<div>
			{feedItem.has_image && feedItem.image_url ? (
				<ImageWithBlurHash
					src={feedItem.image_url}
					alt=""
					blurHash={feedItem.blur_hash}
					className={classes}
				/>
			) : (
				<ImagePlaceholder className={classes} />
			)}
		</div>
	);
}

type FeedItemCardPostedAtProps = {
	feedItem: FeedItem;
};

function FeedItemCardPostedAt({ feedItem }: FeedItemCardPostedAtProps) {
	const { formatDateTime } = useDateFormatter();

	return (
		<div className="flex space-x-2 pb-0.5">
			<CalendarDaysIcon className="size-4" />
			<div>{formatDateTime(feedItem.posted_at)}</div>
		</div>
	);
}

type FeedItemCardFeedNameProps = {
	feedItem: FeedItem;
};

function FeedItemCardFeedName({ feedItem }: FeedItemCardFeedNameProps) {
	return (
		<div className="flex space-x-2 text-sm text-muted">
			{feedItem.feed.favicon_url ? (
				<img
					loading="lazy"
					src={feedItem.feed.favicon_url}
					alt={feedItem.feed.name}
					className="size-4 rounded-full"
				/>
			) : (
				<RssIcon className="size-5" />
			)}

			<div>{feedItem.feed.name}</div>
		</div>
	);
}

type FeedItemCardDescriptionProps = {
	feedItem: FeedItem;
};

function FeedItemCardDescription({ feedItem }: FeedItemCardDescriptionProps) {
	if (!feedItem.description) {
		return null;
	}

	return (
		<div className="grow">
			<div
				className="text-muted overflow-hidden line-clamp-4 @xl:line-clamp-3 hyphens-auto break-words @max-md:text-sm"
				lang={feedItem.feed.language}
			>
				{feedItem.description}
			</div>
		</div>
	);
}

type FeedItemCardActionsProps = {
	feedItem: FeedItem;
	processing: boolean;
	toggleRead: () => Promise<void>;
};

function FeedItemCardActions({
	feedItem,
	processing,
	toggleRead,
}: FeedItemCardActionsProps) {
	const { t } = useLaravelReactI18n();

	return (
		<div className="grow @xs:flex items-end lg:justify-end gap-2 pt-4">
			<Button
				onClick={toggleRead}
				disabled={processing}
				className="w-full lg:w-auto"
				plain
			>
				{processing ? (
					<LoadingIcon />
				) : feedItem.read_at ? (
					<EyeSlashIcon />
				) : (
					<EyeIcon />
				)}

				{feedItem.read_at ? t('Read') : t('Unread')}
			</Button>

			<Button href={feedItem.url} className="w-full lg:w-auto" plain external>
				<ArrowTopRightOnSquareIcon />

				{t('Show article')}
			</Button>
		</div>
	);
}

type FeedItemCardProps = {
	feedItem: FeedItem;
	ref: RefObject<HTMLDivElement> | ((el: HTMLDivElement) => void);
};

export default function FeedItemCard({ feedItem, ref }: FeedItemCardProps) {
	const [internalFeedItem, setInternalFeedItem] = useState(feedItem);

	const { processing, fetchJson } = useKy();

	const setUnreadFeedsAtomValue = useSetAtom(unreadFeedsAtom);

	const toggleRead = async () => {
		const url = internalFeedItem.read_at
			? route(
					'mark-feed-item-as-unread',
					internalFeedItem as unknown as RouteParams<'mark-feed-item-as-unread'>,
				)
			: route(
					'mark-feed-item-as-read',
					internalFeedItem as unknown as RouteParams<'mark-feed-item-as-read'>,
				);

		const updatedFeedItem = await fetchJson<FeedItem>(ky.put(url));

		setUnreadFeedsAtomValue(updateUnreadFeedByFeedItem(updatedFeedItem));
		setInternalFeedItem(updatedFeedItem);
	};

	return (
		<div
			ref={ref}
			tabIndex={0}
			key={internalFeedItem.id}
			className={clsx(
				'@container p-4 ring-1 ring-zinc-950/10 dark:ring-zinc-50/10 hover:ring-zinc-400 dark:hover:ring-zinc-600 rounded-lg transition ease-out duration-300',
				{ 'opacity-50': internalFeedItem.read_at },
			)}
		>
			<div className="flex flex-col @md:flex-row h-full">
				<div className="flex flex-col gap-2 @lg:gap-4 grow-0 @md:mb-0 @md:mr-4">
					<FeedItemCardImage feedItem={internalFeedItem} />

					<Heading level={2} className="@md:hidden">
						{internalFeedItem.title}
					</Heading>

					<div className="text-sm text-muted">
						<FeedItemCardPostedAt feedItem={internalFeedItem} />
						<FeedItemCardFeedName feedItem={internalFeedItem} />
					</div>
				</div>

				<div className="grow flex flex-col min-w-0 @max-md:pt-2">
					<Heading level={2} className="@max-md:hidden">
						{internalFeedItem.title}
					</Heading>

					<FeedItemCardDescription feedItem={internalFeedItem} />

					<FeedItemCardActions
						feedItem={internalFeedItem}
						processing={processing}
						toggleRead={toggleRead}
					/>
				</div>
			</div>
		</div>
	);
}
