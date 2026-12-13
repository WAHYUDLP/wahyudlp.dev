<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\File;

class SpaController extends Controller
{
    public function __invoke(Request $request): Response|JsonResponse
    {
        if ($request->is('api') || $request->is('api/*')) {
            return response()->json(['message' => 'Not Found'], 404);
        }

        $spaIndex = public_path('index.html');

        if (File::exists($spaIndex)) {
            return response(File::get($spaIndex), 200)
                ->header('Content-Type', 'text/html; charset=UTF-8');
        }

        return response(view('welcome'));
    }
}
