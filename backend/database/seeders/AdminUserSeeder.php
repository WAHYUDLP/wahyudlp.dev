<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class AdminUserSeeder extends Seeder
{
    public function run(): void
    {
        $email = env('ADMIN_EMAIL', 'admin@wahyudlp.dev');
        $username = env('ADMIN_USERNAME', 'Wahyu Cantik');
        $name = env('ADMIN_NAME', 'Wahyu Dwi Laksana Putri');
        $password = env('ADMIN_PASSWORD', 'Wahyucantek_422');

        User::query()->updateOrCreate(
            ['email' => $email],
            [
                'name' => $name,
                'username' => $username,
                'password' => Hash::make($password),
            ]
        );
    }
}
