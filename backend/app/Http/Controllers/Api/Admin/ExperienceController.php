<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Experience;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ExperienceController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json([
            'data' => Experience::query()->orderBy('sort_order')->orderBy('id')->get(),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'role' => ['required', 'string', 'max:200'],
            'organization' => ['required', 'string', 'max:200'],
            'period' => ['required', 'string', 'max:100'],
            'description' => ['required', 'string'],
            'sort_order' => ['sometimes', 'integer', 'min:0'],
        ]);

        $experience = Experience::query()->create($validated);

        return response()->json(['data' => $experience], 201);
    }

    public function update(Request $request, Experience $experience): JsonResponse
    {
        $validated = $request->validate([
            'role' => ['required', 'string', 'max:200'],
            'organization' => ['required', 'string', 'max:200'],
            'period' => ['required', 'string', 'max:100'],
            'description' => ['required', 'string'],
            'sort_order' => ['sometimes', 'integer', 'min:0'],
        ]);

        $experience->update($validated);

        return response()->json(['data' => $experience->fresh()]);
    }

    public function destroy(Experience $experience): JsonResponse
    {
        $experience->delete();

        return response()->json(['message' => 'Experience berhasil dihapus.']);
    }
}
