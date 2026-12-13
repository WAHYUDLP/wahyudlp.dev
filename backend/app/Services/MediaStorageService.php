<?php

namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class MediaStorageService
{
    public function storeFile(UploadedFile $file, string $directory): string
    {
        $extension = strtolower($file->getClientOriginalExtension() ?: $file->extension() ?: 'bin');
        $filename = Str::uuid()->toString() . '.' . $extension;
        $relativePath = trim($directory, '/') . '/' . $filename;

        if (in_array($extension, ['jpg', 'jpeg', 'png', 'webp'], true) && extension_loaded('gd')) {
            $optimized = $this->optimizeImage($file->getRealPath(), $extension, 1600);
            if ($optimized !== null) {
                Storage::disk('public')->put($relativePath, $optimized);

                return $relativePath;
            }
        }

        return $file->storeAs($directory, $filename, 'public');
    }

    private function optimizeImage(string $sourcePath, string $extension, int $maxWidth): ?string
    {
        $rawSize = @filesize($sourcePath) ?: 0;
        $info = @getimagesize($sourcePath);
        if (! $info || empty($info[0]) || empty($info[1])) {
            return null;
        }

        [$width, $height] = $info;
        $src = match ($extension) {
            'jpg', 'jpeg' => @imagecreatefromjpeg($sourcePath),
            'png' => @imagecreatefrompng($sourcePath),
            'webp' => function_exists('imagecreatefromwebp') ? @imagecreatefromwebp($sourcePath) : false,
            default => false,
        };

        if (! $src) {
            return null;
        }

        $target = $src;
        if ($width > $maxWidth) {
            $newHeight = (int) round($height * ($maxWidth / $width));
            $resized = imagecreatetruecolor($maxWidth, $newHeight);
            if (in_array($extension, ['png', 'webp'], true)) {
                imagealphablending($resized, false);
                imagesavealpha($resized, true);
                $transparent = imagecolorallocatealpha($resized, 0, 0, 0, 127);
                imagefilledrectangle($resized, 0, 0, $maxWidth, $newHeight, $transparent);
            }
            imagecopyresampled($resized, $src, 0, 0, 0, 0, $maxWidth, $newHeight, $width, $height);
            imagedestroy($src);
            $target = $resized;
        } elseif (in_array($extension, ['png', 'webp'], true)) {
            imagesavealpha($target, true);
        }

        ob_start();
        $ok = match ($extension) {
            'jpg', 'jpeg' => imagejpeg($target, null, 86),
            'png' => imagepng($target, null, 8),
            'webp' => function_exists('imagewebp') ? imagewebp($target, null, 86) : false,
            default => false,
        };
        $binary = ob_get_clean();
        imagedestroy($target);

        if (! $ok || ! is_string($binary) || $binary === '') {
            return null;
        }

        if ($width <= $maxWidth && $rawSize > 0 && strlen($binary) >= $rawSize) {
            return null;
        }

        return $binary;
    }

    public function deleteIfLocal(?string $path): void
    {
        if (! $path || Str::startsWith($path, ['http://', 'https://'])) {
            return;
        }

        $cleanPath = ltrim(Str::replaceFirst('/storage/', '', $path), '/');
        if ($cleanPath !== '' && Storage::disk('public')->exists($cleanPath)) {
            Storage::disk('public')->delete($cleanPath);
        }
    }

    public static function toPublicUrl(?string $path): ?string
    {
        if (! $path) {
            return null;
        }

        if (Str::startsWith($path, ['http://', 'https://', '/storage/'])) {
            return $path;
        }

        return '/storage/' . ltrim($path, '/');
    }
}
