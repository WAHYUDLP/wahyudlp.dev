<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Project;
use App\Services\MediaStorageService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class ProjectController extends Controller
{
    public function __construct(private readonly MediaStorageService $mediaStorage)
    {
    }

    public function index(Request $request): JsonResponse
    {
        $query = Project::query()
            ->with('media')
            ->orderBy('sort_order')
            ->orderByDesc('id');

        if ($request->filled('status') && in_array($request->string('status')->toString(), ['draft', 'published'], true)) {
            $query->where('status', $request->string('status')->toString());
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

    public function show(Project $project): JsonResponse
    {
        return response()->json([
            'data' => $project->load('media'),
        ]);
    }

    public function reorder(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['integer', 'exists:projects,id'],
        ]);

        DB::transaction(function () use ($validated): void {
            foreach (array_values($validated['ids']) as $index => $projectId) {
                Project::query()
                    ->where('id', $projectId)
                    ->update(['sort_order' => $index]);
            }
        });

        return response()->json([
            'message' => 'Project order updated.',
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $this->validatePayload($request);
        $data['slug'] = $this->generateUniqueSlug($data['slug'] ?? $data['title']);
        $data['tech_stack'] = $this->normalizeTechStack($request->input('tech_stack'));

        if ($request->hasFile('cover_image')) {
            $data['cover_image'] = $this->mediaStorage->storeFile($request->file('cover_image'), 'projects/covers');
        }

        if (($data['video_type'] ?? 'none') === 'upload' && $request->hasFile('video_file')) {
            $data['video_path'] = $this->mediaStorage->storeFile($request->file('video_file'), 'projects/videos');
            $data['video_embed_url'] = null;
        } elseif (($data['video_type'] ?? 'none') === 'embed') {
            $data['video_path'] = null;
        } else {
            $data['video_type'] = 'none';
            $data['video_path'] = null;
            $data['video_embed_url'] = null;
        }

        unset($data['video_file']);

        $project = Project::query()->create($data);

        return response()->json([
            'data' => $project->load('media'),
        ], 201);
    }

    public function update(Request $request, Project $project): JsonResponse
    {
        $data = $this->validatePayload($request, $project->id);
        if (! empty($data['slug'])) {
            $data['slug'] = $this->generateUniqueSlug($data['slug'], $project->id);
        } else {
            $data['slug'] = $project->slug;
        }

        if ($request->has('tech_stack')) {
            $data['tech_stack'] = $this->normalizeTechStack($request->input('tech_stack'));
        }

        if ($request->boolean('remove_cover_image')) {
            $this->mediaStorage->deleteIfLocal($project->cover_image);
            $data['cover_image'] = null;
        }

        if ($request->hasFile('cover_image')) {
            $this->mediaStorage->deleteIfLocal($project->cover_image);
            $data['cover_image'] = $this->mediaStorage->storeFile($request->file('cover_image'), 'projects/covers');
        }

        $videoType = $data['video_type'] ?? $project->video_type ?? 'none';
        $data['video_type'] = $videoType;

        if ($videoType === 'upload') {
            if ($request->hasFile('video_file')) {
                $this->mediaStorage->deleteIfLocal($project->video_path);
                $data['video_path'] = $this->mediaStorage->storeFile($request->file('video_file'), 'projects/videos');
            }
            $data['video_embed_url'] = null;
        } elseif ($videoType === 'embed') {
            if ($project->video_path) {
                $this->mediaStorage->deleteIfLocal($project->video_path);
            }
            $data['video_path'] = null;
        } else {
            if ($project->video_path) {
                $this->mediaStorage->deleteIfLocal($project->video_path);
            }
            $data['video_path'] = null;
            $data['video_embed_url'] = null;
        }

        unset($data['video_file'], $data['remove_cover_image']);

        $project->update($data);

        return response()->json([
            'data' => $project->fresh()->load('media'),
        ]);
    }

    public function toggle(Request $request, Project $project): JsonResponse
    {
        $validated = $request->validate([
            'is_featured' => ['sometimes', 'boolean'],
            'status' => ['sometimes', Rule::in(['draft', 'published'])],
            'sort_order' => ['sometimes', 'integer', 'min:0'],
        ]);

        $project->update($validated);

        return response()->json([
            'data' => $project->fresh()->load('media'),
        ]);
    }

    public function destroy(Project $project): JsonResponse
    {
        $this->mediaStorage->deleteIfLocal($project->cover_image);
        $this->mediaStorage->deleteIfLocal($project->video_path);

        foreach ($project->media as $media) {
            $this->mediaStorage->deleteIfLocal($media->file_path);
        }

        $project->delete();

        return response()->json([
            'message' => 'Proyek berhasil dihapus.',
        ]);
    }

    private function validatePayload(Request $request, ?int $ignoreId = null): array
    {
        $maxVideoKb = (int) env('MAX_VIDEO_UPLOAD_KB', 102400);

        return $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'slug' => [
                'nullable',
                'string',
                'max:255',
                Rule::unique('projects', 'slug')->ignore($ignoreId),
            ],
            'summary' => ['required', 'string', 'max:1000'],
            'description' => ['nullable', 'string'],
            'category' => ['required', 'string', 'max:100'],
            'demo_type' => ['required', Rule::in(['live', 'video', 'paper', 'prototype', 'apk', 'research', 'local', 'inactive'])],
            'demo_url' => ['nullable', 'url', 'max:500'],
            'github_url' => ['nullable', 'url', 'max:500'],
            'video_type' => ['nullable', Rule::in(['none', 'upload', 'embed'])],
            'video_embed_url' => ['nullable', 'url', 'max:500'],
            'cover_image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'video_file' => ['nullable', 'file', 'mimetypes:video/mp4,video/webm', 'max:' . $maxVideoKb],
            'is_featured' => ['sometimes', 'boolean'],
            'status' => ['required', Rule::in(['draft', 'published'])],
            'sort_order' => ['sometimes', 'integer', 'min:0'],
        ]);
    }

    private function normalizeTechStack(mixed $raw): array
    {
        if (is_array($raw)) {
            return array_values(array_filter(array_map('trim', $raw)));
        }

        if (is_string($raw) && trim($raw) !== '') {
            $decoded = json_decode($raw, true);
            if (is_array($decoded)) {
                return array_values(array_filter(array_map('trim', $decoded)));
            }

            return array_values(array_filter(array_map('trim', explode(',', $raw))));
        }

        return [];
    }

    private function generateUniqueSlug(string $source, ?int $ignoreId = null): string
    {
        $base = Str::slug($source) ?: 'project';
        $slug = $base;
        $counter = 2;

        while (
            Project::query()
                ->where('slug', $slug)
                ->when($ignoreId, fn ($q) => $q->where('id', '!=', $ignoreId))
                ->exists()
        ) {
            $slug = $base . '-' . $counter;
            $counter++;
        }

        return $slug;
    }
}
