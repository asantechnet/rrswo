<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\WebsiteOptions\UpdateWebsiteOptionsRequest;
use App\Http\Resources\WebsiteOptionsResource;
use App\Models\MediaItem;
use App\Models\WebsiteOption;
use Illuminate\Support\Facades\DB;

class WebsiteOptionsController extends Controller
{
    /** Return public website-wide display options without creating a row. */
    public function show(): WebsiteOptionsResource
    {
        return new WebsiteOptionsResource($this->options());
    }

    public function update(UpdateWebsiteOptionsRequest $request): WebsiteOptionsResource
    {
        $options = DB::transaction(function () use ($request): WebsiteOption {
            foreach (['breadcrumb_background_media_id', 'contact_us_media_id'] as $field) {
                if ($request->filled($field)) {
                    MediaItem::query()->lockForUpdate()->findOrFail($request->integer($field));
                }
            }

            $options = WebsiteOption::query()
                ->where('site_key', WebsiteOption::SINGLETON_KEY)
                ->lockForUpdate()
                ->first();
            $options ??= new WebsiteOption(WebsiteOption::defaultAttributes());
            $options->show_donate_button = $request->boolean('show_donate_button');
            $options->breadcrumb_background_media_id = $request->integer('breadcrumb_background_media_id') ?: null;
            $options->contact_us_media_id = $request->integer('contact_us_media_id') ?: null;
            $options->save();

            return $options;
        });

        $options->wasRecentlyCreated = false;

        return new WebsiteOptionsResource($options->load(['breadcrumbBackgroundMedia', 'contactUsMedia']));
    }

    private function options(): WebsiteOption
    {
        return WebsiteOption::query()
            ->with(['breadcrumbBackgroundMedia', 'contactUsMedia'])
            ->where('site_key', WebsiteOption::SINGLETON_KEY)
            ->first()
            ?? new WebsiteOption(WebsiteOption::defaultAttributes());
    }
}
