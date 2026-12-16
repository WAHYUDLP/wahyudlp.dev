<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Experience;
use Carbon\Carbon;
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
        $validated = $this->validatePayload($request);
        $experience = Experience::query()->create($validated);

        return response()->json(['data' => $experience], 201);
    }

    public function update(Request $request, Experience $experience): JsonResponse
    {
        $validated = $this->validatePayload($request);
        $experience->update($validated);

        return response()->json(['data' => $experience->fresh()]);
    }

    public function destroy(Experience $experience): JsonResponse
    {
        $experience->delete();

        return response()->json(['message' => 'Experience deleted successfully.']);
    }

    private function validatePayload(Request $request): array
    {
        $validated = $request->validate([
            'role' => ['required', 'string', 'max:200'],
            'organization' => ['required', 'string', 'max:200'],
            'employment_type' => ['nullable', 'string', 'max:60'],
            'period' => ['nullable', 'string', 'max:100'],
            'start_date' => ['nullable', 'date'],
            'end_date' => ['nullable', 'date'],
            'is_current' => ['sometimes', 'boolean'],
            'description' => ['required', 'string'],
            'sort_order' => ['sometimes', 'integer', 'min:0'],
        ]);

        $isCurrent = (bool) ($validated['is_current'] ?? false);
        if ($isCurrent) {
            $validated['end_date'] = null;
        }

        if (! empty($validated['start_date'])) {
            $startFormatted = Carbon::parse($validated['start_date'])->format('M Y');
            if ($isCurrent) {
                $validated['period'] = "{$startFormatted} - Present";
            } elseif (! empty($validated['end_date'])) {
                $endFormatted = Carbon::parse($validated['end_date'])->format('M Y');
                $validated['period'] = $startFormatted === $endFormatted
                    ? $startFormatted
                    : "{$startFormatted} - {$endFormatted}";
            } else {
                $validated['period'] = $startFormatted;
            }
        } elseif (empty($validated['period'])) {
            $validated['period'] = 'Present';
        }

        return $validated;
    }
}
