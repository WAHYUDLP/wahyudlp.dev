<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Certification;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CertificationController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json([
            'data' => Certification::query()->orderBy('sort_order')->orderByDesc('id')->get(),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $this->validatePayload($request);
        $cert = Certification::query()->create($validated);

        return response()->json(['data' => $cert], 201);
    }

    public function update(Request $request, Certification $certification): JsonResponse
    {
        $validated = $this->validatePayload($request);
        $certification->update($validated);

        return response()->json(['data' => $certification->fresh()]);
    }

    public function destroy(Certification $certification): JsonResponse
    {
        $certification->delete();

        return response()->json(['message' => 'Certification deleted successfully.']);
    }

    private function validatePayload(Request $request): array
    {
        return $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'issuer' => ['required', 'string', 'max:200'],
            'issued_date' => ['required', 'string', 'max:100'],
            'credential_id' => ['nullable', 'string', 'max:150'],
            'credential_url' => ['nullable', 'url', 'max:500'],
            'sort_order' => ['sometimes', 'integer', 'min:0'],
        ]);
    }
}
