<?php

namespace App\Models;

use App\Services\MediaStorageService;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Project extends Model
{
    use HasFactory;

    protected $fillable = [
        'title',
        'slug',
        'summary',
        'description',
        'category',
        'tech_stack',
        'demo_type',
        'demo_url',
        'github_url',
        'video_type',
        'video_path',
        'video_embed_url',
        'cover_image',
        'is_featured',
        'status',
        'sort_order',
    ];

    protected function casts(): array
    {
        return [
            'tech_stack' => 'array',
            'is_featured' => 'boolean',
            'sort_order' => 'integer',
        ];
    }

    protected $appends = [
        'cover_image_url',
        'video_url',
    ];

    public function media(): HasMany
    {
        return $this->hasMany(ProjectMedia::class)->orderBy('sort_order')->orderBy('id');
    }

    public function getCoverImageUrlAttribute(): ?string
    {
        return MediaStorageService::toPublicUrl($this->cover_image);
    }

    public function getVideoUrlAttribute(): ?string
    {
        if ($this->video_type === 'upload' && $this->video_path) {
            return MediaStorageService::toPublicUrl($this->video_path);
        }

        return null;
    }

    public function scopePublished($query)
    {
        return $query->where('status', 'published');
    }
}
