<?php

namespace Tests\Feature;

use App\Models\Project;
use App\Models\User;
use Database\Seeders\PortfolioSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class PortfolioApiTest extends TestCase
{
    use RefreshDatabase;

    private function createAdmin(): User
    {
        return User::query()->create([
            'name' => 'Admin Test',
            'username' => 'Wahyu Cantik',
            'email' => 'admin@test.local',
            'password' => Hash::make('Wahyucantek_422'),
        ]);
    }

    public function test_admin_can_login_check_me_and_logout(): void
    {
        $this->createAdmin();

        $this->getJson('/api/admin/me')->assertStatus(401);

        $this->postJson('/api/admin/login', [
            'username' => 'Wahyu Cantik',
            'password' => 'wrong-password',
        ])->assertStatus(422);

        $login = $this->postJson('/api/admin/login', [
            'username' => 'Wahyu Cantik',
            'password' => 'Wahyucantek_422',
        ])->assertOk();

        $token = $login->json('token');
        $this->assertNotEmpty($token);

        $this->withToken($token)
            ->getJson('/api/admin/me')
            ->assertOk()
            ->assertJsonPath('user.username', 'Wahyu Cantik');

        $this->withToken($token)
            ->putJson('/api/admin/account', [
                'username' => 'Wahyu Updated',
                'email' => 'admin@test.local',
                'current_password' => 'Wahyucantek_422',
                'new_password' => 'NewSecret_999',
            ])
            ->assertOk()
            ->assertJsonPath('user.username', 'Wahyu Updated');

        $this->withToken($token)
            ->postJson('/api/admin/logout')
            ->assertOk();
    }

    public function test_public_portfolio_hides_draft_projects_and_shows_published(): void
    {
        Storage::fake('public');
        $this->seed(PortfolioSeeder::class);

        Project::query()->create([
            'title' => 'Secret Draft Project',
            'slug' => 'secret-draft-project',
            'summary' => 'Not ready yet',
            'category' => 'Web App',
            'tech_stack' => ['Laravel'],
            'demo_type' => 'live',
            'video_type' => 'none',
            'is_featured' => false,
            'status' => 'draft',
            'sort_order' => 99,
        ]);

        $response = $this->getJson('/api/portfolio')->assertOk();
        $this->assertCount(12, $response->json('projects'));
        $this->assertCount(34, $response->json('skills'));
        $this->assertCount(9, $response->json('experiences'));
        $this->assertCount(10, $response->json('certifications'));
        $this->assertCount(4, $response->json('writings'));

        $this->getJson('/api/projects/secret-draft-project')->assertNotFound();
        $this->getJson('/api/projects/smart-meal-planner')
            ->assertOk()
            ->assertJsonPath('data.title', 'Smart Meal Planner');

        $this->getJson('/api/writings/navigating-blockchain-security-cryptocurrency-era')
            ->assertOk()
            ->assertJsonPath('data.publication_type', 'essay')
            ->assertJsonPath('data.external_url', null);
    }

    public function test_admin_can_crud_project_with_cover_gallery_and_video_cleanup(): void
    {
        Storage::fake('public');
        $admin = $this->createAdmin();
        $token = $admin->createToken('test')->plainTextToken;

        $cover = UploadedFile::fake()->image('cover.jpg', 1200, 800);
        $video = UploadedFile::fake()->create('demo.mp4', 1024, 'video/mp4');

        $create = $this->withToken($token)->post('/api/admin/projects', [
            'title' => 'Realtime Vision Demo',
            'summary' => 'Computer vision pipeline with live video preview.',
            'description' => "## Architecture\nBuilt with FastAPI and React.",
            'category' => 'AI Research',
            'tech_stack' => json_encode(['Python', 'React', 'Laravel']),
            'demo_type' => 'video',
            'video_type' => 'upload',
            'cover_image' => $cover,
            'video_file' => $video,
            'is_featured' => true,
            'status' => 'published',
            'sort_order' => 1,
        ], ['Accept' => 'application/json'])->assertCreated();

        $projectId = $create->json('data.id');
        $coverPath = $create->json('data.cover_image');
        $videoPath = $create->json('data.video_path');

        Storage::disk('public')->assertExists($coverPath);
        Storage::disk('public')->assertExists($videoPath);

        // Upload gallery images
        $galleryRes = $this->withToken($token)->post("/api/admin/projects/{$projectId}/media", [
            'files' => [
                UploadedFile::fake()->image('shot1.png', 800, 600),
                UploadedFile::fake()->image('shot2.webp', 800, 600),
            ],
        ], ['Accept' => 'application/json'])->assertCreated();

        $mediaItems = $galleryRes->json('media');
        $this->assertCount(2, $mediaItems);
        Storage::disk('public')->assertExists($mediaItems[0]['file_path']);

        // Reorder gallery
        $this->withToken($token)->patchJson("/api/admin/projects/{$projectId}/media/reorder", [
            'order' => [$mediaItems[1]['id'], $mediaItems[0]['id']],
        ])->assertOk();

        // Toggle status to draft
        $this->withToken($token)->patchJson("/api/admin/projects/{$projectId}/toggle", [
            'status' => 'draft',
            'is_featured' => false,
        ])->assertOk()->assertJsonPath('data.status', 'draft');

        // Delete single media item and confirm file removed
        $this->withToken($token)
            ->deleteJson("/api/admin/projects/{$projectId}/media/{$mediaItems[0]['id']}")
            ->assertOk();
        Storage::disk('public')->assertMissing($mediaItems[0]['file_path']);

        // Delete entire project and confirm cover, video, and remaining gallery are removed
        $this->withToken($token)
            ->deleteJson("/api/admin/projects/{$projectId}")
            ->assertOk();

        Storage::disk('public')->assertMissing($coverPath);
        Storage::disk('public')->assertMissing($videoPath);
        Storage::disk('public')->assertMissing($mediaItems[1]['file_path']);
    }

    public function test_admin_can_manage_skills_experiences_writings_and_settings(): void
    {
        Storage::fake('public');
        $admin = $this->createAdmin();
        $token = $admin->createToken('test')->plainTextToken;

        // Skill CRUD
        $skill = $this->withToken($token)->postJson('/api/admin/skills', [
            'name' => 'TypeScript',
            'category' => 'Web',
            'icon_key' => 'typescript',
            'sort_order' => 1,
        ])->assertCreated();
        $this->withToken($token)->deleteJson('/api/admin/skills/' . $skill->json('data.id'))->assertOk();

        // Experience CRUD
        $exp = $this->withToken($token)->postJson('/api/admin/experiences', [
            'role' => 'Backend Engineer Intern',
            'organization' => 'Tech Corp',
            'period' => '2026',
            'description' => 'Built REST APIs with Laravel.',
        ])->assertCreated();
        $this->withToken($token)->deleteJson('/api/admin/experiences/' . $exp->json('data.id'))->assertOk();

        // Writing CRUD
        $writing = $this->withToken($token)->postJson('/api/admin/writings', [
            'title' => 'Scaling Laravel APIs',
            'publication_type' => 'journal',
            'publisher' => 'Journal of Software Systems',
            'publication_year' => '2026',
            'authors' => 'Wahyu Dwi Laksana Putri',
            'doi_or_issn' => '10.1234/jss.2026.01',
            'description' => 'Practical notes on caching and indexing.',
            'published_date' => 'Mar 2026',
            'category' => 'Engineering',
            'external_url' => 'https://example.com/paper',
        ])->assertCreated();
        $this->withToken($token)->deleteJson('/api/admin/writings/' . $writing->json('data.id'))->assertOk();

        // Certification CRUD
        $cert = $this->withToken($token)->postJson('/api/admin/certifications', [
            'name' => 'AWS Certified Cloud Practitioner',
            'issuer' => 'Amazon Web Services',
            'issued_date' => 'Nov 2025',
            'credential_id' => 'AWS-CCP-12345',
            'credential_url' => 'https://aws.amazon.com/verification',
            'sort_order' => 0,
        ])->assertCreated();
        $this->withToken($token)->deleteJson('/api/admin/certifications/' . $cert->json('data.id'))->assertOk();

        // Settings update with profile photo upload
        $photo = UploadedFile::fake()->image('avatar.jpg', 500, 500);
        $settingsRes = $this->withToken($token)->post('/api/admin/settings', [
            'full_name' => 'Wahyu Updated',
            'headline' => 'Systems & AI Engineer',
            'profile_photo' => $photo,
        ], ['Accept' => 'application/json'])->assertOk();

        $this->assertEquals('Wahyu Updated', $settingsRes->json('data.full_name'));
        Storage::disk('public')->assertExists($settingsRes->json('data.profile_photo'));
    }
}
