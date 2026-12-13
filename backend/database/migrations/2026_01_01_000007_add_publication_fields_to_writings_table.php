<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('writings', function (Blueprint $table) {
            $table->string('publication_type')->default('research')->after('title');
            $table->string('publisher')->nullable()->after('publication_type');
            $table->string('publication_year', 10)->nullable()->after('publisher');
            $table->string('authors')->nullable()->after('publication_year');
            $table->string('doi_or_issn')->nullable()->after('authors');
        });
    }

    public function down(): void
    {
        Schema::table('writings', function (Blueprint $table) {
            $table->dropColumn([
                'publication_type',
                'publisher',
                'publication_year',
                'authors',
                'doi_or_issn',
            ]);
        });
    }
};
