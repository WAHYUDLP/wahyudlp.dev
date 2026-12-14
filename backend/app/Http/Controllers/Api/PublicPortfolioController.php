<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Certification;
use App\Models\Experience;
use App\Models\Project;
use App\Models\SiteSetting;
use App\Models\Skill;
use App\Models\Writing;
use App\Services\MediaStorageService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PublicPortfolioController extends Controller
{
    public function index(): JsonResponse
    {
        $settings = SiteSetting::getAllKeyed();
        if (! empty($settings['profile_photo'])) {
            $settings['profile_photo_url'] = MediaStorageService::toPublicUrl($settings['profile_photo']);
        }
        if (! empty($settings['cv_file'])) {
            $settings['cv_file_url'] = MediaStorageService::toPublicUrl($settings['cv_file']);
        }

        $skills = Skill::query()
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();

        $experiences = Experience::query()
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();

        $writings = Writing::query()
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();

        $certifications = Certification::query()
            ->orderBy('sort_order')
            ->orderByDesc('id')
            ->get();

        $projects = Project::query()
            ->published()
            ->with('media')
            ->orderBy('sort_order')
            ->orderByDesc('id')
            ->get();

        return response()->json([
            'settings' => $settings,
            'skills' => $skills,
            'experiences' => $experiences,
            'writings' => $writings,
            'certifications' => $certifications,
            'projects' => $projects,
        ]);
    }

    public function projects(Request $request): JsonResponse
    {
        $query = Project::query()
            ->published()
            ->with('media')
            ->orderBy('sort_order')
            ->orderByDesc('id');

        if ($request->filled('category') && $request->string('category')->toString() !== 'All') {
            $cat = trim($request->string('category')->toString());
            $query->where(function ($q) use ($cat) {
                $q->where('category', $cat)
                    ->orWhere('category', 'like', $cat . ',%')
                    ->orWhere('category', 'like', '%, ' . $cat)
                    ->orWhere('category', 'like', '%, ' . $cat . ',%');
            });
        }

        if ($request->boolean('featured')) {
            $query->where('is_featured', true);
        }

        if ($request->filled('search')) {
            $term = '%' . trim($request->string('search')->toString()) . '%';
            $query->where(function ($q) use ($term) {
                $q->where('title', 'like', $term)
                    ->orWhere('summary', 'like', $term)
                    ->orWhere('category', 'like', $term);
            });
        }

        return response()->json([
            'data' => $query->get(),
        ]);
    }

    public function showProject(string $slug): JsonResponse
    {
        $project = Project::query()
            ->published()
            ->with('media')
            ->where('slug', $slug)
            ->firstOrFail();

        return response()->json([
            'data' => $project,
        ]);
    }

    public function showWriting(string $slug): JsonResponse
    {
        $writing = Writing::query()
            ->where('slug', $slug)
            ->firstOrFail();

        return response()->json([
            'data' => $writing,
        ]);
    }
}
