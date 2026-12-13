<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Certification;
use App\Models\Experience;
use App\Models\Project;
use App\Models\Skill;
use App\Models\Writing;
use Illuminate\Http\JsonResponse;

class DashboardController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json([
            'stats' => [
                'projects_total' => Project::query()->count(),
                'projects_published' => Project::query()->where('status', 'published')->count(),
                'projects_draft' => Project::query()->where('status', 'draft')->count(),
                'projects_featured' => Project::query()->where('is_featured', true)->count(),
                'skills_total' => Skill::query()->count(),
                'experiences_total' => Experience::query()->count(),
                'writings_total' => Writing::query()->count(),
                'certifications_total' => Certification::query()->count(),
            ],
            'recent_projects' => Project::query()
                ->withCount('media')
                ->latest('updated_at')
                ->limit(5)
                ->get(),
        ]);
    }
}
