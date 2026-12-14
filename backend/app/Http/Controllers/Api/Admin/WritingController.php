<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Writing;
use App\Services\MediaStorageService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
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

    public function __construct(private readonly MediaStorageService $mediaStorage)
    {
    }

    public function index(): JsonResponse
    {
        return response()->json([
            'data' => Writing::query()->orderBy('sort_order')->orderByDesc('publication_year')->orderBy('id')->get(),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $this->validatePayload($request);
        $validated['slug'] = $this->generateUniqueSlug($validated['slug'] ?? $validated['title']);

        if ($request->hasFile('pdf_file')) {
            $validated['pdf_path'] = $this->mediaStorage->storeFile($request->file('pdf_file'), 'writings');
        }
        unset($validated['pdf_file'], $validated['remove_pdf']);

        $writing = Writing::query()->create($validated);

        return response()->json(['data' => $writing], 201);
    }

    public function update(Request $request, Writing $writing): JsonResponse
    {
        $validated = $this->validatePayload($request, $writing);

        if (! empty($validated['slug'])) {
            $validated['slug'] = $this->generateUniqueSlug($validated['slug'], $writing->id);
        } elseif (empty($writing->slug)) {
            $validated['slug'] = $this->generateUniqueSlug($validated['title'], $writing->id);
        } else {
            unset($validated['slug']);
        }

        if ($request->boolean('remove_pdf')) {
            $this->mediaStorage->deleteIfLocal($writing->pdf_path);
            $validated['pdf_path'] = null;
        }

        if ($request->hasFile('pdf_file')) {
            $this->mediaStorage->deleteIfLocal($writing->pdf_path);
            $validated['pdf_path'] = $this->mediaStorage->storeFile($request->file('pdf_file'), 'writings');
        }
        unset($validated['pdf_file'], $validated['remove_pdf']);

        $writing->update($validated);

        return response()->json(['data' => $writing->fresh()]);
    }

    public function destroy(Writing $writing): JsonResponse
    {
        $this->mediaStorage->deleteIfLocal($writing->pdf_path);
        $writing->delete();

        return response()->json(['message' => 'Publication deleted successfully.']);
    }

    private function validatePayload(Request $request, ?Writing $writing = null): array
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'slug' => [
                'nullable',
                'string',
                'max:255',
                Rule::unique('writings', 'slug')->ignore($writing?->id),
            ],
            'publication_type' => ['required', Rule::in(self::PUBLICATION_TYPES)],
            'publisher' => ['nullable', 'string', 'max:200'],
            'publication_year' => ['required', 'string', 'max:10'],
            'authors' => ['nullable', 'string', 'max:255'],
            'doi_or_issn' => ['nullable', 'string', 'max:120'],
            'description' => ['required', 'string'],
            'content' => ['nullable', 'string'],
            'published_date' => ['nullable', 'string', 'max:100'],
            'category' => ['required', 'string', 'max:100'],
            'external_url' => ['nullable', 'url', 'max:500'],
            'pdf_file' => ['nullable', 'file', 'mimes:pdf', 'max:20480'],
            'remove_pdf' => ['nullable', 'boolean'],
            'sort_order' => ['sometimes', 'integer', 'min:0'],
        ]);

        if (empty($validated['published_date'])) {
            $validated['published_date'] = $validated['publication_year'];
        }

        if (array_key_exists('external_url', $validated) && $validated['external_url'] === '') {
            $validated['external_url'] = null;
        }

        return $validated;
    }

    private function generateUniqueSlug(string $source, ?int $ignoreId = null): string
    {
        $base = Str::slug($source) ?: 'writing';
        $slug = $base;
        $counter = 2;

        while (
            Writing::query()
                ->where('slug', $slug)
                ->when($ignoreId !== null, fn ($q) => $q->where('id', '!=', $ignoreId))
                ->exists()
        ) {
            $slug = $base . '-' . $counter;
            $counter++;
        }

        return $slug;
    }
}
