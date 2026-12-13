<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\SiteSetting;
use App\Services\MediaStorageService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SettingController extends Controller
{
    public function __construct(private readonly MediaStorageService $mediaStorage)
    {
    }

    public function index(): JsonResponse
    {
        return response()->json([
            'data' => $this->formattedSettings(),
        ]);
    }

    public function update(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'full_name' => ['nullable', 'string', 'max:150'],
            'short_name' => ['nullable', 'string', 'max:50'],
            'monogram' => ['nullable', 'string', 'max:10'],
            'headline' => ['nullable', 'string', 'max:255'],
            'subheadline' => ['nullable', 'string', 'max:255'],
            'bio' => ['nullable', 'string', 'max:1500'],
            'availability_status' => ['nullable', 'string', 'max:100'],
            'is_available' => ['nullable', 'boolean'],
            'education_institution' => ['nullable', 'string', 'max:150'],
            'education_degree' => ['nullable', 'string', 'max:150'],
            'education_period' => ['nullable', 'string', 'max:100'],
            'education_location' => ['nullable', 'string', 'max:150'],
            'education_badge' => ['nullable', 'string', 'max:100'],
            'education_coursework' => ['nullable', 'string', 'max:1000'],
            'email' => ['nullable', 'email', 'max:150'],
            'github_url' => ['nullable', 'url', 'max:500'],
            'linkedin_url' => ['nullable', 'url', 'max:500'],
            'instagram_url' => ['nullable', 'url', 'max:500'],
            'cv_url' => ['nullable', 'url', 'max:500'],
            'profile_photo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'cv_file' => ['nullable', 'file', 'mimes:pdf', 'max:10240'],
        ]);

        $current = SiteSetting::getAllKeyed();
        $updates = [];

        foreach ($validated as $key => $value) {
            if (in_array($key, ['profile_photo', 'cv_file'], true)) {
                continue;
            }
            $updates[$key] = $value;
        }

        if ($request->hasFile('profile_photo')) {
            $this->mediaStorage->deleteIfLocal($current['profile_photo'] ?? null);
            $updates['profile_photo'] = $this->mediaStorage->storeFile($request->file('profile_photo'), 'profile');
        }

        if ($request->hasFile('cv_file')) {
            $this->mediaStorage->deleteIfLocal($current['cv_file'] ?? null);
            $updates['cv_file'] = $this->mediaStorage->storeFile($request->file('cv_file'), 'profile');
        }

        SiteSetting::setMany($updates);

        return response()->json([
            'data' => $this->formattedSettings(),
        ]);
    }

    private function formattedSettings(): array
    {
        $settings = SiteSetting::getAllKeyed();
        if (! empty($settings['profile_photo'])) {
            $settings['profile_photo_url'] = MediaStorageService::toPublicUrl($settings['profile_photo']);
        }
        if (! empty($settings['cv_file'])) {
            $settings['cv_file_url'] = MediaStorageService::toPublicUrl($settings['cv_file']);
        }

        return $settings;
    }
}
