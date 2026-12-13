<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Project;
use App\Models\ProjectMedia;
use App\Services\MediaStorageService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProjectMediaController extends Controller
{
    public function __construct(private readonly MediaStorageService $mediaStorage)
    {
    }

    public function store(Request $request, Project $project): JsonResponse
    {
        $request->validate([
            'files' => ['required', 'array', 'min:1', 'max:20'],
            'files.*' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'captions' => ['nullable', 'array'],
            'captions.*' => ['nullable', 'string', 'max:255'],
        ]);

        $maxOrder = (int) ($project->media()->max('sort_order') ?? -1);
        $captions = $request->input('captions', []);
        $created = [];

        foreach ($request->file('files', []) as $index => $file) {
            $path = $this->mediaStorage->storeFile($file, 'projects/gallery');
            $maxOrder++;

            $created[] = $project->media()->create([
                'type' => 'image',
                'file_path' => $path,
                'caption' => $captions[$index] ?? null,
                'sort_order' => $maxOrder,
            ]);
        }

        return response()->json([
            'data' => $created,
            'media' => $project->media()->get(),
        ], 201);
    }

    public function reorder(Request $request, Project $project): JsonResponse
    {
        $validated = $request->validate([
            'order' => ['required', 'array', 'min:1'],
            'order.*' => ['required', 'integer'],
        ]);

        foreach ($validated['order'] as $index => $mediaId) {
            $project->media()
                ->where('id', $mediaId)
                ->update(['sort_order' => $index]);
        }

        return response()->json([
            'media' => $project->media()->get(),
        ]);
    }

    public function destroy(Project $project, ProjectMedia $media): JsonResponse
    {
        if ($media->project_id !== $project->id) {
            abort(404);
        }

        $this->mediaStorage->deleteIfLocal($media->file_path);
        $media->delete();

        return response()->json([
            'message' => 'Media berhasil dihapus.',
            'media' => $project->media()->get(),
        ]);
    }
}
