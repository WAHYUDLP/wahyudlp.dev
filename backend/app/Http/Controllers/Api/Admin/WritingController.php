<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Writing;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class WritingController extends Controller
{
    private const PUBLICATION_TYPES = [
        'journal',
        'conference',
        'research',
        'essay',
        'article',
        'preprint',
    ];

    public function index(): JsonResponse
    {
        return response()->json([
            'data' => Writing::query()->orderBy('sort_order')->orderByDesc('publication_year')->orderBy('id')->get(),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $this->validatePayload($request);
        $writing = Writing::query()->create($validated);

        return response()->json(['data' => $writing], 201);
    }

    public function update(Request $request, Writing $writing): JsonResponse
    {
        $validated = $this->validatePayload($request);
        $writing->update($validated);

        return response()->json(['data' => $writing->fresh()]);
    }

    public function destroy(Writing $writing): JsonResponse
    {
        $writing->delete();

        return response()->json(['message' => 'Publikasi berhasil dihapus.']);
    }

    private function validatePayload(Request $request): array
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'publication_type' => ['required', Rule::in(self::PUBLICATION_TYPES)],
            'publisher' => ['nullable', 'string', 'max:200'],
            'publication_year' => ['required', 'string', 'max:10'],
            'authors' => ['nullable', 'string', 'max:255'],
            'doi_or_issn' => ['nullable', 'string', 'max:120'],
            'description' => ['required', 'string'],
            'published_date' => ['nullable', 'string', 'max:100'],
            'category' => ['required', 'string', 'max:100'],
            'external_url' => ['required', 'url', 'max:500'],
            'sort_order' => ['sometimes', 'integer', 'min:0'],
        ]);

        if (empty($validated['published_date'])) {
            $validated['published_date'] = $validated['publication_year'];
        }

        return $validated;
    }
}
