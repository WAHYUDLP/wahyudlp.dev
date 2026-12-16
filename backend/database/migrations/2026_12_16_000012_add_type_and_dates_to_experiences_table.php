<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('experiences', function (Blueprint $table) {
            $table->string('employment_type', 60)->nullable()->after('organization');
            $table->string('start_date', 20)->nullable()->after('period');
            $table->string('end_date', 20)->nullable()->after('start_date');
            $table->boolean('is_current')->default(false)->after('end_date');
        });

        // Backfill existing entries with structured employment_type and dates
        $existingMap = [
            'Full-Stack Web Developer Intern' => [
                'employment_type' => 'Internship',
                'start_date' => '2026-01-01',
                'end_date' => '2026-03-31',
                'is_current' => false,
                'sort_order' => 2,
            ],
            'Teaching Assistant — System Analysis & Design' => [
                'employment_type' => 'Part-time',
                'start_date' => '2025-08-01',
                'end_date' => '2025-12-31',
                'is_current' => false,
                'sort_order' => 3,
            ],
            'Teaching Assistant — Advanced Programming' => [
                'employment_type' => 'Part-time',
                'start_date' => '2025-02-01',
                'end_date' => '2025-06-30',
                'is_current' => false,
                'sort_order' => 4,
            ],
            'Secretary — HOLOGY 8.0 National IT Competition' => [
                'employment_type' => 'Committee',
                'start_date' => '2025-05-01',
                'end_date' => '2025-12-31',
                'is_current' => false,
                'sort_order' => 5,
            ],
            'Ticketing Staff — Try Out SNBT 2025 (TOS 2025)' => [
                'employment_type' => 'Committee',
                'start_date' => '2024-12-01',
                'end_date' => '2025-01-31',
                'is_current' => false,
                'sort_order' => 6,
            ],
            'Secretary — Business Expo For Entrepreneur (BEFORE)' => [
                'employment_type' => 'Committee',
                'start_date' => '2024-03-01',
                'end_date' => '2024-05-31',
                'is_current' => false,
                'sort_order' => 7,
            ],
            'Secretary & Mentor — Webinar Equalogic 2023' => [
                'employment_type' => 'Committee',
                'start_date' => '2023-10-01',
                'end_date' => '2023-12-31',
                'is_current' => false,
                'sort_order' => 8,
            ],
        ];

        foreach ($existingMap as $role => $attrs) {
            DB::table('experiences')->where('role', $role)->update($attrs);
        }

        // Insert latest CV experiences if not present yet
        $now = now();
        $newEntries = [
            [
                'role' => 'Full-Stack Application Developer',
                'organization' => 'PT Surabaya Industrial Estate Rungkut (SIER)',
                'employment_type' => 'Freelance',
                'period' => 'Dec 2026 - Present',
                'start_date' => '2026-12-01',
                'end_date' => null,
                'is_current' => true,
                'description' => 'Re-engaged by PT SIER to develop a full-stack procurement monitoring and reporting application following the prior production delivery of the SIER Internship Program (SIP). In this role, I model end-to-end procurement business processes into structured frontend interfaces, backend APIs, and relational database workflows for real-time status tracking and reporting, while collaborating closely with internal stakeholders to map operational requirements, align reporting outputs, and maintain technical documentation.',
                'sort_order' => 0,
            ],
            [
                'role' => 'AI Research Assistant — Multimodal Food & Nutrition AI Research Team',
                'organization' => 'Faculty of Computer Science (FILKOM), Universitas Brawijaya',
                'employment_type' => 'Part-time',
                'period' => 'Aug 2026 - Present',
                'start_date' => '2026-08-01',
                'end_date' => null,
                'is_current' => true,
                'description' => 'Collaborating in a faculty-led AI research group developing food recognition, portion estimation, and nutritional analytics systems, producing an accepted IEEE SMCS paper (1st Author, AAIML 2027 Tokyo, Paper ID L4122) and 4 DJKI HKI copyrights. Designed and benchmarked a multimodal late-fusion model (ViT-B/16 + XLM-RoBERTa + Optuna) on 28,283 Indonesian image-recipe pairs mapped to TKPI (78.68 kcal MAE / 9.15% PMAE), and co-developed NutriNusa and Kotak Gizi Cerdas Gen 2.',
                'sort_order' => 1,
            ],
        ];

        foreach ($newEntries as $entry) {
            $exists = DB::table('experiences')
                ->where('role', $entry['role'])
                ->where('organization', $entry['organization'])
                ->exists();

            if (! $exists && DB::table('experiences')->count() > 0) {
                DB::table('experiences')->insert(array_merge($entry, [
                    'created_at' => $now,
                    'updated_at' => $now,
                ]));
            }
        }
    }

    public function down(): void
    {
        Schema::table('experiences', function (Blueprint $table) {
            $table->dropColumn(['employment_type', 'start_date', 'end_date', 'is_current']);
        });
    }
};
