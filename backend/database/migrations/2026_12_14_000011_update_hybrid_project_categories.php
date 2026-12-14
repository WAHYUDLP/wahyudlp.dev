<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        $updates = [
            'nutrinusa-ai-nutrition-platform' => 'AI & ML, Web App',
            'cv-ohs-monitoring-epson' => 'AI & ML, Web App',
            'plantify-plant-care-app' => 'Mobile App, AI & ML',
        ];

        foreach ($updates as $slug => $category) {
            DB::table('projects')
                ->where('slug', $slug)
                ->where('category', 'not like', '%,%')
                ->update(['category' => $category]);
        }
    }

    public function down(): void
    {
        // Non-destructive data update
    }
};
