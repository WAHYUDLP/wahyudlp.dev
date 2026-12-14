<?php

namespace App\Models;

use App\Services\MediaStorageService;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class Writing extends Model
{
    use HasFactory;

    protected $fillable = [
        'title',
        'slug',
        'publication_type',
        'publisher',
        'publication_year',
        'authors',
        'doi_or_issn',
        'description',
        'content',
        'published_date',
        'category',
        'external_url',
        'pdf_path',
        'sort_order',
    ];

    protected $appends = ['pdf_url'];

    protected static function booted(): void
    {
        static::saving(function (Writing $writing) {
            if (empty($writing->slug) && ! empty($writing->title)) {
                $base = Str::slug($writing->title) ?: 'writing';
                $slug = $base;
                $counter = 2;
                while (
                    static::query()
                        ->where('slug', $slug)
                        ->when($writing->exists, fn ($q) => $q->where('id', '!=', $writing->id))
                        ->exists()
                ) {
                    $slug = $base . '-' . $counter;
                    $counter++;
                }
                $writing->slug = $slug;
            }
        });
    }

    public function getPdfUrlAttribute(): ?string
    {
        return MediaStorageService::toPublicUrl($this->pdf_path);
    }

    protected function casts(): array
    {
        return [
            'sort_order' => 'integer',
        ];
    }
}
