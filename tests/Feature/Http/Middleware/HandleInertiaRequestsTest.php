<?php

use App\Http\Middleware\HandleInertiaRequests;
use App\Models\Feed;
use App\Models\FeedItem;
use App\Models\User;
use Illuminate\Contracts\Session\Session;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\ViewErrorBag;
use Mockery\MockInterface;

use function Pest\Laravel\actingAs;

uses(RefreshDatabase::class);

it('should share data', function (Closure $init, Closure $expectedFn) {
    [$user, $unreadFeed] = $init();

    $session = mock(Session::class, function (MockInterface $mock) {
        $mock
            ->shouldReceive('has')
            ->once()
            ->andReturn(true);

        $mock
            ->shouldReceive('get')
            ->with('errors')
            ->once()
            ->andReturn(new ViewErrorBag);
    });

    $request = mock(Request::class, function (MockInterface $mock) use ($session, $user) {
        $mock
            ->shouldReceive('user')
            ->andReturn($user);

        $mock
            ->shouldReceive('getLocale')
            ->once()
            ->andReturn('de');

        $mock
            ->shouldReceive('url')
            ->once()
            ->andReturn('http://localhost');

        $mock
            ->shouldReceive('integer')
            ->with('feed_id')
            ->andReturn(1);

        $mock
            ->shouldReceive('hasSession')
            ->once()
            ->andReturn(true);

        $mock
            ->shouldReceive('session')
            ->andReturn($session);
    });

    $actual = Arr::map(
        (new HandleInertiaRequests)->share($request),
        fn (mixed $item) => is_callable($item) ? $item() : $item
    );

    $expected = $expectedFn($user, $unreadFeed);

    expect($actual)->toHaveKey('ziggy')
        ->and(Arr::get($actual, 'unreadFeeds')?->toArray())->toEqual(Arr::get($expected, 'unreadFeeds'))
        ->and(Arr::except($actual, ['ziggy', 'unreadFeeds']))->toEqual(Arr::except($expected,
            ['ziggy', 'unreadFeeds']));
})->with([
    'guest' => [
        'init' => fn () => [null, null],
        'expectedFn' => fn () => [
            'errors' => new stdClass,
            'auth' => [
                'user' => null,
            ],
            'locale' => 'de',
            'localeValues' => collect([
                [
                    'label' => 'common.locale.en',
                    'value' => 'en',
                ],
                [
                    'label' => 'common.locale.de',
                    'value' => 'de',
                ],
            ]),
            'monthsAfterPruningFeedItems' => null,
            'selectedFeedId' => null,
            'unreadFeeds' => null,
        ],
    ],
    'authenticated' => [
        'init' => function () {
            actingAs($user = User::factory()->create());

            $unreadFeed = Feed::factory()
                ->for($user)
                ->has(FeedItem::factory()->unread())
                ->has(FeedItem::factory()->read())
                ->create();

            Feed::factory()
                ->for($user)
                ->has(FeedItem::factory()->read())
                ->create();

            return [$user, $unreadFeed];
        },
        'expectedFn' => fn (User $user, Feed $unreadFeed) => [
            'errors' => new stdClass,
            'auth' => [
                'user' => $user,
            ],
            'locale' => 'de',
            'localeValues' => collect([
                [
                    'label' => 'common.locale.en',
                    'value' => 'en',
                ],
                [
                    'label' => 'common.locale.de',
                    'value' => 'de',
                ],
            ]),
            'monthsAfterPruningFeedItems' => 2,
            'selectedFeedId' => 1,
            'unreadFeeds' => [[
                'id' => $unreadFeed->id,
                'name' => $unreadFeed->name,
                'favicon_url' => $unreadFeed->favicon_url,
            ]],
        ],
    ],
]);
