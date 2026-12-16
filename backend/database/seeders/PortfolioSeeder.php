<?php

namespace Database\Seeders;

use App\Models\Certification;
use App\Models\Experience;
use App\Models\Project;
use App\Models\SiteSetting;
use App\Models\Skill;
use App\Models\Writing;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class PortfolioSeeder extends Seeder
{
    public function run(): void
    {
        $this->seedSettings();
        $this->seedSkills();
        $this->seedExperiences();
        $this->seedCertifications();
        $this->seedWritings();
        $this->seedProjects();
    }

    private function copyLegacyAsset(?string $relativePublicPath): ?string
    {
        if (! $relativePublicPath) {
            return null;
        }

        if (Str::startsWith($relativePublicPath, ['http://', 'https://'])) {
            return $relativePublicPath;
        }

        $cleanRel = ltrim(Str::replaceFirst('/public/', '/', $relativePublicPath), '/');
        $sourcePath = base_path('../frontend/public/' . $cleanRel);
        $targetPath = 'portfolio/' . $cleanRel;

        if (File::exists($sourcePath)) {
            Storage::disk('public')->put($targetPath, File::get($sourcePath));
            return $targetPath;
        }

        return '/' . $cleanRel;
    }

    private function seedSettings(): void
    {
        $profilePhoto = $this->copyLegacyAsset('Profil.JPG');
        $cvFile = File::exists(base_path('../frontend/public/CV_Wahyu_Dwi_Laksana_Putri.pdf'))
            ? $this->copyLegacyAsset('CV_Wahyu_Dwi_Laksana_Putri.pdf')
            : null;

        $data = [
            'full_name' => 'Wahyu Dwi Laksana Putri',
            'short_name' => 'Wahyu',
            'monogram' => 'WD.',
            'headline' => 'Building full-stack web systems & applied AI solutions.',
            'subheadline' => 'Software Engineering · Applied AI',
            'bio' => 'Informatics Engineering student at Universitas Brawijaya building production web platforms and applied AI systems—from enterprise internship portals at PT SIER to real-time computer vision deployed with PT Epson Indonesia.',
            'availability_status' => 'Available for Work & Collaboration',
            'is_available' => '1',
            'education_institution' => 'Universitas Brawijaya',
            'education_degree' => 'Bachelor of Informatics Engineering',
            'education_period' => 'Aug 2023 - Present',
            'education_location' => 'Malang, East Java, Indonesia',
            'education_badge' => '7th Semester · GPA 3.96/4.00',
            'education_coursework' => 'Artificial Intelligence, Deep Learning, Computer Vision, Software Engineering, Web Development, Cloud Computing, System Analysis & Design, Data Structures',
            'email' => 'wahyudwilaksanaputri@gmail.com',
            'github_url' => 'https://github.com/WAHYUDLP',
            'linkedin_url' => 'https://www.linkedin.com/in/wahyudwilaksanaputri/',
            'instagram_url' => 'https://instagram.com/wahyu.ptri',
            'profile_photo' => $profilePhoto,
        ];

        if ($cvFile) {
            $data['cv_file'] = $cvFile;
        }

        SiteSetting::setMany($data);
    }

    private function seedSkills(): void
    {
        $skills = [
            // Web
            ['name' => 'React JS', 'category' => 'Web', 'icon_key' => 'react'],
            ['name' => 'Laravel', 'category' => 'Web', 'icon_key' => 'laravel'],
            ['name' => 'FastAPI', 'category' => 'Web', 'icon_key' => 'fastapi'],
            ['name' => 'Tailwind CSS', 'category' => 'Web', 'icon_key' => 'tailwind'],
            ['name' => 'PHP', 'category' => 'Web', 'icon_key' => 'php'],
            ['name' => 'JavaScript', 'category' => 'Web', 'icon_key' => 'javascript'],
            ['name' => 'HTML5', 'category' => 'Web', 'icon_key' => 'html5'],
            ['name' => 'CSS3', 'category' => 'Web', 'icon_key' => 'css3'],
            // AI & Data
            ['name' => 'Python', 'category' => 'AI', 'icon_key' => 'python'],
            ['name' => 'PyTorch', 'category' => 'AI', 'icon_key' => 'pytorch'],
            ['name' => 'Hugging Face Transformers', 'category' => 'AI', 'icon_key' => 'python'],
            ['name' => 'YOLO (v8 / v11)', 'category' => 'AI', 'icon_key' => 'opencv'],
            ['name' => 'OpenCV', 'category' => 'AI', 'icon_key' => 'opencv'],
            ['name' => 'Scikit-learn', 'category' => 'AI', 'icon_key' => 'python'],
            ['name' => 'Pandas & NumPy', 'category' => 'AI', 'icon_key' => 'python'],
            // Mobile
            ['name' => 'Kotlin', 'category' => 'Mobile', 'icon_key' => 'kotlin'],
            ['name' => 'Jetpack Compose', 'category' => 'Mobile', 'icon_key' => 'android'],
            ['name' => 'Android Studio', 'category' => 'Mobile', 'icon_key' => 'android'],
            ['name' => 'Java', 'category' => 'Mobile', 'icon_key' => 'java'],
            ['name' => 'Firebase', 'category' => 'Mobile', 'icon_key' => 'firebase'],
            ['name' => 'Room Database', 'category' => 'Mobile', 'icon_key' => 'database'],
            // Infra
            ['name' => 'Docker', 'category' => 'Infra', 'icon_key' => 'docker'],
            ['name' => 'Kubernetes (K3s)', 'category' => 'Infra', 'icon_key' => 'kubernetes'],
            ['name' => 'Linux (Ubuntu)', 'category' => 'Infra', 'icon_key' => 'linux'],
            ['name' => 'GitHub Actions', 'category' => 'Infra', 'icon_key' => 'github'],
            ['name' => '5G Core (Open5GS)', 'category' => 'Infra', 'icon_key' => 'network'],
            ['name' => 'Bash Script', 'category' => 'Infra', 'icon_key' => 'terminal'],
            // Tools
            ['name' => 'MySQL / SQL', 'category' => 'Tools', 'icon_key' => 'mysql'],
            ['name' => 'SQL Server', 'category' => 'Tools', 'icon_key' => 'database'],
            ['name' => 'Git', 'category' => 'Tools', 'icon_key' => 'git'],
            ['name' => 'GitHub', 'category' => 'Tools', 'icon_key' => 'github'],
            ['name' => 'Figma', 'category' => 'Tools', 'icon_key' => 'figma'],
            ['name' => 'VS Code', 'category' => 'Tools', 'icon_key' => 'vscode'],
            ['name' => 'Wireshark', 'category' => 'Tools', 'icon_key' => 'network'],
        ];

        foreach ($skills as $index => $skill) {
            Skill::query()->updateOrCreate(
                ['name' => $skill['name']],
                [
                    'category' => $skill['category'],
                    'icon_key' => $skill['icon_key'],
                    'sort_order' => $index,
                ]
            );
        }
    }

    private function seedExperiences(): void
    {
        $items = [
            [
                'role' => 'Full-Stack Application Developer',
                'organization' => 'PT Surabaya Industrial Estate Rungkut (SIER)',
                'employment_type' => 'Freelance',
                'period' => 'Dec 2026 - Present',
                'start_date' => '2026-12-01',
                'end_date' => null,
                'is_current' => true,
                'description' => 'Re-engaged by PT SIER to develop a full-stack procurement monitoring and reporting application following the prior production delivery of the SIER Internship Program (SIP). In this role, I model end-to-end procurement business processes into structured frontend interfaces, backend APIs, and relational database workflows for real-time status tracking and reporting, while collaborating closely with internal stakeholders to map operational requirements, align reporting outputs, and maintain technical documentation.',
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
            ],
            [
                'role' => 'Full-Stack Web Developer Intern',
                'organization' => 'PT Surabaya Industrial Estate Rungkut (SIER)',
                'employment_type' => 'Internship',
                'period' => 'Jan 2026 - Mar 2026',
                'start_date' => '2026-01-01',
                'end_date' => '2026-03-31',
                'is_current' => false,
                'description' => 'Spearheaded end-to-end development of the SIER Internship Program (SIP) web platform, digitizing attendance tracking, logbook submission, and intern evaluation previously managed manually. Deployed the system to production where it actively supports 30–70 interns per semester in daily operations, collaborating closely with the IT Development team through regular progress reviews.',
            ],
            [
                'role' => 'Teaching Assistant — System Analysis & Design',
                'organization' => 'Faculty of Computer Science (FILKOM), Universitas Brawijaya',
                'employment_type' => 'Part-time',
                'period' => 'Aug 2025 - Dec 2025',
                'start_date' => '2025-08-01',
                'end_date' => '2025-12-31',
                'is_current' => false,
                'description' => 'Mentored 31 undergraduate students in Software Development Life Cycle (SDLC), UML modeling (Use Case & Class Diagrams), and relational database design (ERD). Reviewed system design deliverables to ensure architectural consistency and alignment with real user requirements.',
            ],
            [
                'role' => 'Teaching Assistant — Advanced Programming',
                'organization' => 'Faculty of Computer Science (FILKOM), Universitas Brawijaya',
                'employment_type' => 'Part-time',
                'period' => 'Feb 2025 - Jun 2025',
                'start_date' => '2025-02-01',
                'end_date' => '2025-06-30',
                'is_current' => false,
                'description' => 'Taught Object-Oriented Programming (OOP) in Java alongside clean code and design pattern fundamentals. Authored live-coding assessments and objectively evaluated programming performance across 38 students.',
            ],
            [
                'role' => 'Secretary — HOLOGY 8.0 National IT Competition',
                'organization' => 'Student Executive Board, FILKOM Universitas Brawijaya',
                'employment_type' => 'Committee',
                'period' => 'May 2025 - Dec 2025',
                'start_date' => '2025-05-01',
                'end_date' => '2025-12-31',
                'is_current' => false,
                'description' => 'Coordinated administrative operations, official correspondence, and cross-division documentation for a national-scale collegiate IT competition hosted by the Faculty of Computer Science.',
            ],
            [
                'role' => 'Ticketing Staff — Try Out SNBT 2025 (TOS 2025)',
                'organization' => 'Jombang Student Association, Universitas Brawijaya',
                'employment_type' => 'Committee',
                'period' => 'Dec 2024 - Jan 2025',
                'start_date' => '2024-12-01',
                'end_date' => '2025-01-31',
                'is_current' => false,
                'description' => 'Managed participant registration, ticketing operations, and event coordination for a regional university entrance simulation exam helping high school students prepare for SNBT 2025.',
            ],
            [
                'role' => 'Secretary — Business Expo For Entrepreneur (BEFORE)',
                'organization' => 'Informatics Engineering Student Association, FILKOM UB',
                'employment_type' => 'Committee',
                'period' => 'Mar 2024 - May 2024',
                'start_date' => '2024-03-01',
                'end_date' => '2024-05-31',
                'is_current' => false,
                'description' => 'Handled official secretarial workflows, proposals, and documentation for a national-level business proposal competition and entrepreneurship seminar.',
            ],
            [
                'role' => 'Secretary & Mentor — Webinar Equalogic 2023',
                'organization' => 'Faculty of Computer Science (FILKOM), Universitas Brawijaya',
                'employment_type' => 'Committee',
                'period' => 'Oct 2023 - Dec 2023',
                'start_date' => '2023-10-01',
                'end_date' => '2023-12-31',
                'is_current' => false,
                'description' => 'Coordinated event administration and mentored participants in implementing mathematical logic and tautology concepts using Python on Google Colab.',
            ],
        ];

        foreach ($items as $index => $item) {
            Experience::query()->updateOrCreate(
                [
                    'role' => $item['role'],
                    'organization' => $item['organization'],
                ],
                [
                    'employment_type' => $item['employment_type'],
                    'period' => $item['period'],
                    'start_date' => $item['start_date'],
                    'end_date' => $item['end_date'],
                    'is_current' => $item['is_current'],
                    'description' => $item['description'],
                    'sort_order' => $index,
                ]
            );
        }
    }

    private function seedCertifications(): void
    {
        $items = [
            [
                'name' => 'HKI (Copyright) — NutriNusa: Smart Web System for Nutrition Estimation via Digital Image Processing',
                'issuer' => 'DJKI · Ministry of Law RI (Computer Program)',
                'issued_date' => 'Nov 2026',
                'credential_id' => 'EC002026240919 · Reg. 001642821',
                'credential_url' => null,
            ],
            [
                'name' => 'HKI (Copyright) — Kotak Gizi Cerdas: Desktop Image Acquisition Application',
                'issuer' => 'DJKI · Ministry of Law RI (Computer Program)',
                'issued_date' => 'Nov 2026',
                'credential_id' => 'EC002026240839 · Reg. 001642177',
                'credential_url' => null,
            ],
            [
                'name' => 'HKI (Copyright) — ESP32 Firmware for Food Weight Measurement (Kotak Gizi Cerdas Gen 2)',
                'issuer' => 'DJKI · Ministry of Law RI (Computer Program)',
                'issued_date' => 'Nov 2026',
                'credential_id' => 'EC002026240567 · Reg. 001641078',
                'credential_url' => null,
            ],
            [
                'name' => 'HKI (Copyright) — Kotak Gizi Cerdas Generation 2 User Manual',
                'issuer' => 'DJKI · Ministry of Law RI (Guidebook)',
                'issued_date' => 'Nov 2026',
                'credential_id' => 'EC002026240572 · Reg. 001641083',
                'credential_url' => null,
            ],
            [
                'name' => 'HKI (Copyright) — TheraMind (CBT Mental Health Platform)',
                'issuer' => 'DJKI · Ministry of Law RI (Visual Aid / Prototype)',
                'issued_date' => 'Oct 2025',
                'credential_id' => 'EC002025157978 · Reg. 000998238',
                'credential_url' => null,
            ],
            [
                'name' => 'Microsoft Office Desktop Application (Accomplished Excellent Grade)',
                'issuer' => 'Trust Training Partners',
                'issued_date' => 'Oct 2026',
                'credential_id' => '26UBC10136074',
                'credential_url' => null,
            ],
            [
                'name' => 'Oracle Academy Java Fundamentals & Programming',
                'issuer' => 'Oracle Academy · Facilitated by FILKOM UB',
                'issued_date' => 'Jan 2024 - Feb 2024',
                'credential_id' => null,
                'credential_url' => null,
            ],
            [
                'name' => 'National Finalist — Gemastik Division IV (UI/UX)',
                'issuer' => 'Puspresnas / Kemendikbudristek · TheraMind',
                'issued_date' => 'Oct 2025',
                'credential_id' => 'Division IV UI/UX',
                'credential_url' => null,
            ],
            [
                'name' => 'Finalist — Manvest Essay Competition',
                'issuer' => 'Indonesian Institute of Accountants (IAI)',
                'issued_date' => 'Feb 2024',
                'credential_id' => null,
                'credential_url' => null,
            ],
            [
                'name' => '1st Place Best Graduate — 2-Year Accelerated Program',
                'issuer' => 'SMAN Mojoagung',
                'issued_date' => 'May 2023',
                'credential_id' => null,
                'credential_url' => null,
            ],
        ];

        foreach ($items as $index => $item) {
            Certification::query()->updateOrCreate(
                ['name' => $item['name']],
                [
                    'issuer' => $item['issuer'],
                    'issued_date' => $item['issued_date'],
                    'credential_id' => $item['credential_id'],
                    'credential_url' => $item['credential_url'],
                    'sort_order' => $index,
                ]
            );
        }
    }

    private function seedWritings(): void
    {
        $writings = [
            [
                'slug' => 'transformer-late-fusion-indonesian-food-calorie-prediction',
                'title' => 'Transformer-Based Late Fusion Using Images and Ingredients for Indonesian Food Calorie Prediction',
                'publication_type' => 'conference',
                'publisher' => '2nd International Conference on Advances in AI & Machine Learning (AAIML 2027 · IEEE SMCS), Tokyo, Japan',
                'publication_year' => '2027',
                'authors' => 'Wahyu Dwi Laksana Putri*, Yuita Arum Sari, Agus Wahyu Widodo, Achmad Alvian Prasetio',
                'doi_or_issn' => 'Accepted · Paper ID L4122',
                'description' => 'Multimodal late-fusion framework combining ViT-B/16 (food images) and XLM-RoBERTa (ingredient text) with an MLP regression head evaluated on 28,283 Indonesian image-recipe pairs mapped to TKPI nutrition references, achieving 78.68 kcal MAE (9.15% PMAE) with Optuna optimization.',
                'content' => "## Abstract\n\nEstimating caloric intake from Indonesian cuisine presents distinct computer vision challenges due to heterogeneous plating, mixed dishes, and hidden caloric ingredients such as cooking oils and coconut milk. This paper introduces a **multimodal late-fusion architecture** that pairs **ViT-B/16** for visual feature extraction with **XLM-RoBERTa** for Indonesian ingredient text representation, fused through a regularized MLP regression head.\n\n## Key Contributions\n\n- **Dataset Mapping**: Curated and evaluated on **28,283 Indonesian food image-recipe pairs** aligned with Indonesia's official **TKPI 2020 (Tabel Komposisi Pangan Indonesia)** nutritional composition tables.\n- **Multimodal Late Fusion**: Demonstrated that fusing visual cues with structured ingredient semantics significantly reduces calorie estimation error compared to unimodal vision-only baselines.\n- **Hyperparameter Optimization**: Applied **Optuna** systematic search, achieving **78.68 kcal MAE** and **9.15% PMAE** on held-out Indonesian meal samples.\n\n## Publication Status\n\nAccepted for presentation and publication at the **2nd International Conference on Advances in AI & Machine Learning (AAIML 2027 · IEEE SMCS)** in Tokyo, Japan (**Paper ID L4122**).",
                'published_date' => 'Accepted · Mar 2027',
                'category' => 'Multimodal AI',
                'external_url' => 'https://www.aaiml.net',
            ],
            [
                'slug' => 'navigating-blockchain-security-cryptocurrency-era',
                'title' => 'Navigating Blockchain Security in the Cryptocurrency Era',
                'publication_type' => 'essay',
                'publisher' => 'Academic Essay — Universitas Brawijaya',
                'publication_year' => '2024',
                'authors' => 'Wahyu Dwi Laksana Putri',
                'doi_or_issn' => null,
                'description' => 'An analysis of 51% attack vulnerabilities in blockchain networks and how Proof of Stake (PoS) consensus strengthens digital asset security for Gen Z investors.',
                'content' => "## Overview\n\nAs retail participation in cryptocurrency markets grows—particularly among Gen Z investors—understanding the underlying consensus security of public blockchains has become essential beyond surface-level price speculation.\n\n## Key Themes\n\n- **51% Attack Mechanics**: Examines how concentrated hash power in Proof of Work (PoW) networks can enable double-spending, transaction censorship, and chain reorganization on smaller chains.\n- **Proof of Stake (PoS) Trade-offs**: Evaluates economic slashing penalties and validator staking requirements as deterrents against majority attacks, alongside considerations around stake centralization.\n- **Investor Security Hygiene**: Outlines practical risk-awareness principles for retail participants, including custody models, smart-contract audit awareness, and protocol decentralization metrics.",
                'published_date' => 'Jan 29, 2024',
                'category' => 'Fintech & Security',
                'external_url' => null,
            ],
            [
                'slug' => 'iot-blockchain-green-industry-taxation',
                'title' => 'IoT & Blockchain Innovation for Green Industry Taxation',
                'publication_type' => 'essay',
                'publisher' => 'Academic Essay — FILKOM UB',
                'publication_year' => '2024',
                'authors' => 'Wahyu Dwi Laksana Putri',
                'doi_or_issn' => null,
                'description' => 'A conceptual architecture combining MQTT-based IoT emission sensors with an immutable blockchain ledger for transparent industrial CO2 taxation.',
                'content' => "## Overview\n\nCarbon pricing and green industry taxation often struggle with self-reporting bias, delayed audits, and fragmented environmental telemetry. This essay proposes an end-to-end conceptual architecture that pairs automated **IoT emission monitoring** with an **immutable blockchain audit ledger**.\n\n## Proposed Architecture\n\n- **Edge Telemetry Layer**: Industrial smokestack CO2 and particulate sensors publish signed readings over lightweight **MQTT** brokers at fixed intervals.\n- **Tamper-Evident Ledger**: Aggregated emission hashes and periodic summaries are committed to a permissioned blockchain ledger to prevent retroactive tampering.\n- **Automated Tax Calculation**: Smart-contract rules compare verified emission totals against regulatory thresholds to generate transparent, auditable green-tax assessments.",
                'published_date' => 'Jul 25, 2024',
                'category' => 'IoT & Environment',
                'external_url' => null,
            ],
            [
                'slug' => 'code-mixing-phenomenon-social-media-x',
                'title' => 'Code-Mixing Phenomenon on Social Media X',
                'publication_type' => 'essay',
                'publisher' => 'Academic Essay — Universitas Brawijaya',
                'publication_year' => '2024',
                'authors' => 'Wahyu Dwi Laksana Putri',
                'doi_or_issn' => null,
                'description' => 'Examining Indonesian-Korean (Hallyu Wave) code-mixing patterns among Gen Z users on Twitter/X and its influence on digital linguistic identity.',
                'content' => "## Overview\n\nDigital communities surrounding the Korean Wave (*Hallyu*) on Twitter/X have accelerated everyday **Indonesian-Korean code-mixing** among Indonesian Gen Z users. This essay explores how lexical borrowing and hybrid phrasing function as social markers in online discourse.\n\n## Key Observations\n\n- **Lexical Patterns**: Frequent insertion of Korean honorifics, emotional expressions, and fandom terminology within Indonesian sentence structures.\n- **Community Identity**: Code-mixing acts as an in-group signal that reinforces belonging across fan spaces while reshaping informal digital Indonesian.\n- **Implications for NLP**: Highlights why Indonesian social media text analysis requires multilingual or code-switched tokenization strategies rather than strictly monolingual corpora.",
                'published_date' => '2024',
                'category' => 'Social Research',
                'external_url' => null,
            ],
        ];

        foreach ($writings as $index => $writing) {
            Writing::query()->updateOrCreate(
                ['title' => $writing['title']],
                [
                    'slug' => $writing['slug'],
                    'publication_type' => $writing['publication_type'],
                    'publisher' => $writing['publisher'],
                    'publication_year' => $writing['publication_year'],
                    'authors' => $writing['authors'],
                    'doi_or_issn' => $writing['doi_or_issn'],
                    'description' => $writing['description'],
                    'content' => $writing['content'],
                    'published_date' => $writing['published_date'],
                    'category' => $writing['category'],
                    'external_url' => $writing['external_url'],
                    'sort_order' => $index,
                ]
            );
        }
    }

    private function seedProjects(): void
    {
        $projects = [
            [
                'slug' => 'nutrinusa-ai-nutrition-platform',
                'title' => 'NutriNusa — AI Nutrition Monitoring Web Platform',
                'summary' => 'Full-stack Laravel & React.js web platform integrating AI models to detect food items and recipes from plate images, convert portions into grams, and map nutritional intake to TKPI 2020 (Kemenkes RI). Registered DJKI HKI.',
                'description' => "## Problem & Context\nMeasuring actual nutritional intake in institutional or clinical settings—such as schools, hospitals, and dietary studies—is notoriously slow and error-prone when done manually. Identifying every dish on a tray, matching its underlying recipe, converting portions into grams, and cross-referencing official food composition tables for every plate simply does not scale.\n\n## Solution & Approach\nAs part of a faculty-led research collaboration at the Faculty of Computer Science (FILKOM), Universitas Brawijaya (Aug 2026 – Present), we designed **NutriNusa** as the web-based AI inference and analytics layer of the Kotak Gizi Cerdas Gen 2 ecosystem. Instead of forcing researchers to run raw ML scripts manually, NutriNusa turns pre- and post-consumption plate images into automated **food detection, recipe identification, gram-level portion conversion, and TKPI 2020 (Kemenkes RI) nutritional intake reports** directly inside a browser.\n\n## What Was Built & How It Works\n- **AI Inference & TKPI 2020 Nutrition Mapping**: Connected the research team's computer vision and deep learning models directly into the backend workflow so uploaded before/after meal images automatically **detect the food items on the plate, identify their corresponding recipes, convert portions into grams, and map nutritional values against Indonesia's official TKPI 2020 (Tabel Komposisi Pangan Indonesia — Ministry of Health RI)** to compute accurate calories, macro/micronutrient intake, and plate-waste percentages.\n- **RESTful Backend & Relational Data Layer (Laravel + MySQL)**: Designed normalized database tables and API endpoints to store meal sessions, detected dishes, matched recipes, gram conversions, TKPI 2020 nutrition references, image pairs, and inference outputs cleanly.\n- **Interactive Monitoring Dashboard (React.js + Tailwind CSS)**: Built the researcher-facing frontend for reviewing consumption histories, inspecting detected foods, recipes, and gram weights, comparing pre- vs. post-meal predictions, and tracking aggregate nutrition trends.\n- **Iterative Research-to-Product Translation**: Continuously adapted frontend views and backend contracts as the research team refined model outputs and evaluation metrics.\n\n## Outcomes & Recognition\n- Officially registered as Intellectual Property (**DJKI HKI — Computer Program**, Nov 2026): *NutriNusa: Sistem Cerdas Berbasis Web untuk Analisis Konsumsi dan Estimasi Asupan Gizi Makanan Menggunakan Pengolahan Citra Digital* (`EC002026240919` / Reg. `001642821`).",
                'category' => 'AI & ML, Web App',
                'tech_stack' => ['Laravel', 'React JS', 'Python', 'MySQL / SQL', 'Tailwind CSS'],
                'demo_type' => 'live',
                'demo_url' => 'https://nutrinusa.vercel.app/',
                'github_url' => null,
                'cover' => '/projects/nutrinusa/analisis-konsumsi.jpg',
                'gallery' => [
                    '/projects/nutrinusa/hasil-gizi-full.png',
                    '/projects/nutrinusa/detail-gizi-tkpi.png',
                    '/projects/nutrinusa/riwayat-foto.png',
                    '/projects/nutrinusa/tentang-data.png',
                ],
                'is_featured' => false,
            ],
            [
                'slug' => 'kotak-gizi-cerdas-desktop',
                'title' => 'Kotak Gizi Cerdas Gen 2 — Desktop Data Acquisition App',
                'summary' => 'Python desktop application built for FILKOM UB research to capture structured pre- and post-consumption food images alongside ESP32 weight measurements. Backed by 3 DJKI HKI copyrights.',
                'description' => "## Problem & Context\nTraining accurate food calorie and plate-waste AI models requires clean, consistently framed, paired before-and-after meal images matched with exact ground-truth food weights. Collecting this data manually with smartphones and separate digital scales introduces camera-angle drift, lighting inconsistency, and tedious manual file labeling.\n\n## Solution & Approach\nWithin the **Kotak Gizi Cerdas Generasi 2** research team at FILKOM Universitas Brawijaya (Aug 2026 – Present), we separated on-site data collection from web inference. We built a dedicated **Python desktop acquisition application** coupled directly with the Kotak Gizi Cerdas Gen 2 hardware box and **ESP32** load-cell firmware so operators can capture synchronized images and gram weights in seconds.\n\n## What Was Built & How It Works\n- **Standardized Image Capture Interface (Python + OpenCV)**: Built a desktop capture workflow that frames consistent top-down photographs of each meal tray before consumption and after consumption.\n- **ESP32 Weight Sensor Synchronization**: Interfaced the desktop software with the Kotak Gizi Cerdas Gen 2 ESP32 weight-measurement firmware to automatically log precise food and leftover weights alongside every captured image.\n- **Structured Dataset Organization**: Automatically pairs pre-meal/post-meal frames, gram weights, and session metadata into a clean, reproducible dataset ready for deep learning training and downstream **NutriNusa** inference.\n\n## Outcomes & Recognition\n- Backed by **3 Official DJKI HKI Copyrights** (Nov 2026):\n  - *Aplikasi Kotak Gizi Cerdas: Aplikasi Desktop Akuisisi Citra* (Computer Program) — `EC002026240839` / Reg. `001642177`\n  - *Program Firmware ESP32 untuk Mengukur Berat Makanan Kotak Gizi Cerdas Generasi 2* (Computer Program) — `EC002026240567` / Reg. `001641078`\n  - *Panduan Kotak Gizi Cerdas Generasi 2* (Guidebook) — `EC002026240572` / Reg. `001641083`",
                'category' => 'Desktop',
                'tech_stack' => ['Python', 'OpenCV', 'ESP32', 'MySQL / SQL'],
                'demo_type' => 'research',
                'demo_url' => null,
                'github_url' => null,
                'cover' => '/projects/kotak-gizi-cerdas/desktop-v6-ui.png',
                'gallery' => [],
                'is_featured' => false,
            ],
            [
                'slug' => 'cv-ohs-monitoring-epson',
                'title' => 'Computer Vision OHS Monitoring & Reporting System',
                'summary' => 'Real-time workplace PPE compliance detection system built in collaboration with PT Epson Indonesia using YOLO11s, FastAPI, and React.js at 15–30 FPS with automated PDF reports & Telegram alerts.',
                'description' => "## Problem & Context\nIn high-activity manufacturing floors, manually auditing Personal Protective Equipment (PPE / APD) compliance across shifts is reactive, labor-intensive, and easy to miss. Safety officers need immediate visibility when a violation occurs—plus structured incident records for compliance audits—without slowing down operations.\n\n## Solution & Approach\nDeveloped in collaboration with **PT Epson Indonesia** (Mar 2026 – Jun 2026) as a Full-Stack Web Developer & AI Engineer, we designed a real-time Computer Vision Occupational Health & Safety (OHS / K3) monitoring platform that continuously inspects live camera feeds, flags missing PPE instantaneously, alerts safety personnel on Telegram, and compiles audit-ready PDF reports automatically.\n\n## What Was Built & How It Works\n- **Real-Time PPE Inference Engine (YOLO11s + OpenCV)**: Deployed a lightweight YOLO11s object detection pipeline tuned to identify PPE compliance across live video streams while maintaining **15–30 FPS** throughput.\n- **High-Throughput API & Alert Service (FastAPI)**: Engineered the backend service to process detection frames, persist timestamped violation evidence, trigger instant **Telegram Bot alerts** upon non-compliance, and generate **automated PDF compliance reports**.\n- **Live Operator Dashboard (React.js)**: Built a clean web interface for monitoring real-time compliance status, inspecting violation snapshots, and downloading historical audit PDFs.\n\n## Outcomes & Recognition\n- Delivered a production-grade real-time OHS monitoring prototype validated in collaboration with **PT Epson Indonesia**, running stably at **15–30 FPS** with automated end-to-end alerting and reporting.",
                'category' => 'AI & ML, Web App',
                'tech_stack' => ['Python', 'YOLO (v8 / v11)', 'FastAPI', 'React JS', 'OpenCV'],
                'demo_type' => 'research',
                'demo_url' => null,
                'github_url' => null,
                'cover' => '/projects/epson/dashboard-hse.png',
                'gallery' => [
                    '/projects/epson/login-hse.png',
                    '/projects/epson/reports-hse.png',
                ],
                'is_featured' => false,
            ],
            [
                'slug' => 'youtube-social-engineering-detection',
                'title' => 'TrendGuard — YouTube Trending Comment Threat Detection',
                'summary' => 'End-to-end MLOps NLP pipeline scraping Indonesia’s Top 10 trending YouTube videos (3,000–5,000 comments/day), combining DistilBERT (0.91 F1) + VirusTotal Threat Intel with MLflow, DVC/MinIO, 3x Docker/Nginx serving, Prometheus/Grafana observability, and automated Continuous Training.',
                'description' => "## Problem & Context\nIndonesia's **Top 10 trending YouTube videos** and high-traffic livestreams are prime targets for coordinated social engineering campaigns posting disguised online gambling, investment scams, and phishing URLs. Static keyword filters fail quickly because attackers continuously obfuscate Indonesian slang and rotate shortened domains.\n\n## Solution & Approach\nBuilt as an end-to-end production **MLOps** system (Mar 2026 – Jun 2026), **TrendGuard** uses a **hybrid verification** pipeline pairing a fine-tuned **DistilBERT** contextual classifier with **VirusTotal Threat Intelligence API** URL reputation checks—complete with data/model versioning, horizontally scaled serving, real-time observability, and closed-loop **Continuous Training (CT)** against concept drift.\n\n## What Was Built & How It Works\n- **Scheduled Top 10 Trending Ingestion & Versioning (YouTube Data API + DVC/MinIO)**: Automatically harvests **~3,000–5,000 comments/day** from Indonesia's Top 10 trending YouTube videos, cleans obfuscated text, enriches URLs via **VirusTotal API**, and versions immutable datasets with **DVC** backed by **MinIO (S3)**.\n- **Experiment Tracking & Model Registry (PyTorch + Hugging Face + MLflow)**: Fine-tuned **DistilBERT** across multiple hyperparameter runs tracked in **MLflow UI**, registering and promoting the best performing model (`DistilBERT-Indonesia-Deteksi`) to the `Production` stage.\n- **Horizontally Scaled Model Serving (Docker Compose + Nginx)**: Containerized the MLflow model REST API (`POST /invocations`) and deployed **3 load-balanced replicas** behind **Nginx** to handle concurrent inference workloads.\n- **Observability & Closed-Loop Continuous Training (Prometheus + Grafana + GitHub Actions)**: Monitored live inference latency, throughput (RPS), container CPU/RAM (via cAdvisor), and **P95 confidence drift** in a **Grafana Command Center**. When drift alerts fire (`model_decay_alert`), Grafana automatically triggers the **GitHub Actions `ct_pipeline.yml`** workflow to retrain and re-evaluate the model.\n\n## Outcomes & Recognition\n- Achieved a **0.91 F1-score** on Indonesian phishing and social-engineering comment classification.\n- Validated end-to-end production MLOps automation: 3-replica Docker/Nginx serving, live Prometheus/Grafana observability, and automated Grafana-to-GitHub-Actions Continuous Training.",
                'category' => 'AI & ML',
                'tech_stack' => ['Python', 'PyTorch', 'Hugging Face Transformers', 'Docker', 'GitHub Actions'],
                'demo_type' => 'research',
                'demo_url' => null,
                'github_url' => 'https://github.com/WAHYUDLP/MLOps-YouTube-SocEng-Detection-DistilBERT-ThreatIntel',
                'cover' => '/projects/trendguard-architecture.svg',
                'gallery' => [
                    '/projects/trendguard/grafana-dashboard.png',
                    '/projects/trendguard/mlflow-metrics.png',
                    '/projects/trendguard/mlflow-runs.png',
                    '/projects/trendguard/github-actions-ct.png',
                    '/projects/trendguard/live-inference.png',
                ],
                'is_featured' => false,
            ],
            [
                'slug' => 'sier-internship-program',
                'title' => 'SIER Internship Program (SIP) Platform',
                'summary' => 'Production web platform developed during my internship at PT Surabaya Industrial Estate Rungkut (SIER), digitizing attendance, logbooks, and evaluations for 30–70 interns per semester.',
                'description' => "## Problem & Context\nEvery semester, **PT Surabaya Industrial Estate Rungkut (SIER)** hosts 30 to 70 university interns across multiple divisions. Previously, three essential workflows—daily attendance recording, internship logbook submissions, and mentor performance evaluations—were managed manually across disconnected spreadsheets and paper/PDF forms, creating administrative bottlenecks and slow reporting.\n\n## Solution & Approach\nDuring my Full-Stack Web Developer Internship at **PT SIER** (Jan 2026 – Mar 2026), I spearheaded the end-to-end development of the **SIER Internship Program (SIP)** platform: a unified, role-based web application connecting interns, field mentors, and HR/IT administrators inside one structured digital workflow.\n\n## What Was Built & How It Works\n- **Role-Based Access & Core Workflows (Laravel + MySQL)**: Built dedicated modules for intern daily attendance check-ins, structured activity logbook submissions, mentor review/approval queues, and end-of-term intern evaluations.\n- **Clean Operational UI (Tailwind CSS)**: Designed clear, fast forms and summary dashboards so mentors and administrators can verify dozens of intern logs without friction.\n- **Enterprise Alignment & Production Deployment**: Collaborated directly with SIER's IT Development team through regular progress reviews to refine business rules, validate edge cases, and deploy the system smoothly to production.\n\n## Outcomes & Recognition\n- Successfully deployed to **PT SIER's live production environment**, actively supporting **30–70 interns per semester** in daily operations and eliminating manual spreadsheet tracking.",
                'category' => 'Web App',
                'tech_stack' => ['Laravel', 'PHP', 'MySQL / SQL', 'Tailwind CSS'],
                'demo_type' => 'inactive',
                'demo_url' => null,
                'github_url' => 'https://github.com/PT-Surabaya-Industrial-Estate-Rungkut',
                'cover' => '/projects/sier/login.png',
                'gallery' => [
                    '/projects/sier/admin-dashboard.png',
                    '/projects/sier/intern-monitoring.png',
                ],
                'is_featured' => false,
            ],
            [
                'slug' => 'theramind-cbt-platform',
                'title' => 'TheraMind (CBT Platform)',
                'summary' => 'Inclusive CBT-based mental health platform with 86% Maze usability score, registered HKI copyright, and National Finalist recognition at Gemastik Division IV UI/UX.',
                'description' => "## Problem & Context\nMany university students and young adults experience anxiety, academic burnout, and emotional distress, yet hesitate to seek help due to stigma, high counseling costs, or intimidating clinical apps that feel impersonal and hard to navigate.\n\n## Solution & Approach\nBuilt for **Gemastik Division IV (UI/UX)** (Jul 2025 – Oct 2025), **TheraMind** is an inclusive early-intervention mental health platform grounded in **Cognitive Behavioral Therapy (CBT)**. Our goal was to make evidence-based self-reflection approachable, calm, and structured—bridging daily self-guided CBT modules with accessible counselor support.\n\n## What Was Built & How It Works\n- **System Analysis & Information Architecture**: Mapped end-to-end user personas, clinical-inspired CBT flows, edge cases, and low-friction onboarding journeys to reduce cognitive load for stressed users.\n- **High-Fidelity Interactive Prototype (Figma)**: Designed complete mobile flows covering daily mood check-ins, guided CBT journaling modules, emotional progress visualizations, and private counselor communication.\n- **Empirical Usability Validation (Maze)**: Conducted structured remote usability testing with **6 participants** via Maze, analyzing task completion rates, misclick heatmaps, and qualitative feedback to iterate directly on UX friction points.\n\n## Outcomes & Recognition\n- Achieved an **~86% average usability score** in Maze testing.\n- Selected as **National Finalist — Gemastik Division IV (UI/UX)** (Oct 2025).\n- Officially registered as Intellectual Property (**DJKI HKI**, Oct 20, 2025) — `EC002025157978` / Reg. `000998238`.",
                'category' => 'UI/UX Design',
                'tech_stack' => ['Figma', 'System Analysis', 'UI/UX'],
                'demo_type' => 'prototype',
                'demo_url' => 'https://www.figma.com/proto/fyQ4FMToUS4aT93sDkFEn0/UI-Design-TheraMind',
                'github_url' => 'https://github.com/WAHYUDLP/theramind-ux',
                'cover' => '/projects/CoverTheramind.png',
                'gallery' => [],
                'is_featured' => true,
            ],
            [
                'slug' => 'automated-dental-age-estimation',
                'title' => 'Automated Dental Age Estimation',
                'summary' => 'Hybrid Deep Learning pipeline combining YOLOv8 object detection and EfficientNet classification to estimate biological age from panoramic dental X-ray (OPG) radiographs.',
                'description' => "## Problem & Context\nEstimating biological age from panoramic dental radiographs (Orthopantomograms / OPG) is widely used in forensic identification and clinical orthodontics. However, manual staging methods (such as Demirjian's method) rely heavily on specialist expertise, are time-consuming, and suffer from inter-observer variability.\n\n## Solution & Approach\nIn this computer vision research project (Nov 2025 – Dec 2025), we proposed a **two-stage hybrid deep learning pipeline** instead of feeding noisy full-jaw X-rays directly into a single classifier. Separating localization from classification forces the model to focus specifically on diagnostically relevant tooth development structures.\n\n## What Was Built & How It Works\n- **Stage 1 — Automated ROI Localization (YOLOv8)**: Trained a YOLOv8 detector to locate and crop key dental regions of interest from raw panoramic X-ray images, filtering out background jaw and skull noise.\n- **Stage 2 — Age Classification & Regression (EfficientNet)**: Fed the extracted dental crops into an **EfficientNet** backbone to learn fine-grained morphological development patterns and predict biological age.\n- **Rigorous Evaluation & Scientific Reporting**: Evaluated experimental runs across accuracy, precision, recall, and regression error metrics, and documented the full architecture and findings in a structured scientific paper.\n\n## Outcomes & Recognition\n- Demonstrated that pairing lightweight object-detection cropping (YOLOv8) with EfficientNet feature extraction produces reliable, computationally efficient dental age predictions documented in a complete research manuscript.",
                'category' => 'AI & ML',
                'tech_stack' => ['Python', 'PyTorch', 'YOLO (v8 / v11)', 'OpenCV'],
                'demo_type' => 'paper',
                'demo_url' => 'https://drive.google.com/file/d/1vfXERK7ZB6X-l68c1XD62VH5g4rc2f5b/view',
                'github_url' => 'https://github.com/Clydeew/YOLOv8s-and-EfficientNetB0-for-teeth-age-regression',
                'cover' => 'https://wdeback.gitlab.io/img/opg.jpg',
                'gallery' => [],
                'is_featured' => true,
            ],
            [
                'slug' => 'plantify-plant-care-app',
                'title' => 'Plantify — AI Plant Care Android App',
                'summary' => 'Native Kotlin & Jetpack Compose Android app integrating Google Gemini API for AI plant identification, backed by MVVM, Room offline storage, Firebase cloud sync, and CameraX.',
                'description' => "## Problem & Context\nBeginner indoor-plant owners often buy plants without knowing the exact species, optimal watering frequency, soil type, or sunlight needs—leading to overwatering, wilted leaves, and forgotten care routines. Meanwhile, many plant apps break completely when offline or require tedious manual searching.\n\n## Solution & Approach\nBuilt as an Android Developer (Nov 2025 – Dec 2025), **Plantify** turns a smartphone camera into an instant AI botanist and offline-capable care tracker. Users snap a photo of any plant, receive tailored species identification and care guidance powered by the **Google Gemini API**, and save it to their personal collection with automatic cloud synchronization.\n\n## What Was Built & How It Works\n- **Declarative Native UI & MVVM (Kotlin + Jetpack Compose)**: Architected reactive, clean-state screens following Android **MVVM** best practices for smooth navigation across plant collections, care guides, and user profiles.\n- **In-App Photography & AI Identification (CameraX + Gemini API)**: Built a custom **CameraX** capture flow that sends plant images directly to the **Google Gemini API**, parsing structured species names, watering schedules, temperature ranges, and soil recommendations.\n- **Offline-First Persistence & Cloud Sync (Room + Firebase)**: Implemented **Room Database** so users can browse saved plants and care schedules without internet access, seamlessly backed up and synced via **Firebase**.\n\n## Outcomes & Recognition\n- Delivered a complete, responsive native Android application combining real-time generative AI vision with resilient offline-first local storage and cloud sync.",
                'category' => 'Mobile App, AI & ML',
                'tech_stack' => ['Kotlin', 'Jetpack Compose', 'Android Studio', 'Firebase', 'Room Database'],
                'demo_type' => 'apk',
                'demo_url' => 'https://www.figma.com/proto/oglJL6WBa9ZLOX9Ig8uxzK/Plantify',
                'github_url' => 'https://github.com/orgs/Plantify-PAPB/repositories',
                'cover' => '/projects/CoverPlantify.png',
                'gallery' => [],
                'is_featured' => true,
            ],
            [
                'slug' => 'smart-meal-planner',
                'title' => 'Smart Meal Planner',
                'summary' => 'Full-stack Laravel & MySQL nutrition management web app featuring automated Basal Metabolic Rate (BMR) calculation and dynamic daily menu recommendations.',
                'description' => "## Problem & Context\nPeople trying to manage their weight or maintain balanced daily nutrition often struggle to translate raw health numbers (height, weight, age, activity level) into practical daily meals. Generic diet charts ignore individual caloric needs, while manual calorie counting quickly causes drop-off.\n\n## Solution & Approach\nBuilt as a Full-Stack Web Developer (Apr 2025 – May 2025), **Smart Meal Planner** automates both sides of personal nutrition: calculating each user's individualized daily energy target via **Basal Metabolic Rate (BMR)** and dynamically matching it to structured meal plans.\n\n## What Was Built & How It Works\n- **Automated BMR & Caloric Target Engine (Laravel + PHP)**: Implemented backend computation logic that derives personalized BMR and daily calorie targets from user health profiles.\n- **Dynamic Menu Recommendation Logic**: Built query-driven recommendation workflows against a normalized **MySQL** food & nutrition catalog to assemble balanced daily meal schedules.\n- **Clean Full-Stack Web Interface (Tailwind CSS)**: Created a responsive, multi-page dashboard where users can adjust dietary goals, inspect nutritional breakdowns, and track daily meal plans.\n\n## Outcomes & Recognition\n- Shipped an end-to-end Laravel + MySQL nutrition platform demonstrating clean MVC separation, relational schema design, and personalized recommendation logic.",
                'category' => 'Web App',
                'tech_stack' => ['Laravel', 'PHP', 'MySQL / SQL', 'Tailwind CSS'],
                'demo_type' => 'inactive',
                'demo_url' => null,
                'github_url' => 'https://github.com/WAHYUDLP/smart-meal-planner',
                'cover' => '/projects/CoverBloodWellness2.png',
                'gallery' => [
                    '/projects/bloodwellness/page1.png',
                    '/projects/bloodwellness/page2.png',
                    '/projects/bloodwellness/page3.png',
                    '/projects/bloodwellness/page4.png',
                    '/projects/bloodwellness/page5.png',
                    '/projects/bloodwellness/page6.png',
                    '/projects/bloodwellness/page7.png',
                ],
                'is_featured' => false,
            ],
            [
                'slug' => '5g-core-network-simulation',
                'title' => '5G Core Network Infrastructure Simulation',
                'summary' => 'Cloud-native microservices 5G Core (Open5GS) deployed on K3s Kubernetes and Docker with Calico CNI and UERANSIM, resolving SCTP binding and DNS timeout bottlenecks.',
                'description' => "## Problem & Context\nModern 5G Stand-Alone (SA) networks transition from monolithic telecom hardware to cloud-native, microservices-based Network Functions (AMF, SMF, UPF, NRF, UDM). Simulating this architecture on lightweight Kubernetes clusters introduces tricky networking pitfalls—especially around **SCTP signaling**, pod-to-pod service discovery, and CNI routing.\n\n## Solution & Approach\nAs a Network Engineer (Oct 2025 – Nov 2025), I deployed a full containerized **Open5GS 5G Core** orchestrated on **K3s (Kubernetes)** and **Docker** on Linux Ubuntu, paired with **UERANSIM** to emulate a real 5G gNodeB (base station) and User Equipment (UE) end-to-end.\n\n## What Was Built & How It Works\n- **Cloud-Native 5G Core Orchestration**: Deployed modular Open5GS control-plane and user-plane Network Functions across Kubernetes pods with isolated service definitions.\n- **Calico CNI & Service Patching**: Configured **Calico CNI** networking policies and patched Kubernetes service specs to properly route telecom signaling protocols.\n- **Protocol-Level Troubleshooting (UERANSIM + Wireshark)**: Diagnosed and resolved critical **SCTP Binding failures** between gNB and AMF as well as internal **DNS Timeout** bottlenecks preventing UE registration and PDU session establishment.\n\n## Outcomes & Recognition\n- Achieved stable end-to-end 5G UE registration and packet data connectivity inside a reproducible K3s + Open5GS + UERANSIM cloud-native lab environment.",
                'category' => 'Infrastructure',
                'tech_stack' => ['Kubernetes (K3s)', 'Docker', 'Linux (Ubuntu)', '5G Core (Open5GS)'],
                'demo_type' => 'research',
                'demo_url' => null,
                'github_url' => 'https://github.com/WAHYUDLP/5G-Network-Implementation',
                'cover' => 'https://miro.medium.com/v2/resize:fit:1358/format:webp/1*l48MFToewAV_D9kosY4PFw.jpeg',
                'gallery' => [],
                'is_featured' => false,
            ],
            [
                'slug' => 'solar-system-simulation',
                'title' => 'Solar System Simulation',
                'summary' => 'Interactive 3D celestial mechanics visualization built with C++ and OpenGL featuring textured planetary spheres, orbital paths, and real-time camera controls.',
                'description' => "## Problem & Context\nUnderstanding 3D computer graphics fundamentals—transformation matrices, hierarchical coordinate systems, lighting models, and texture mapping—is far more concrete when applied to a continuous real-time simulation rather than static primitives.\n\n## Solution & Approach\nI built an interactive real-time **3D Solar System Simulation** from scratch in **C++** and **OpenGL**, modeling hierarchical planetary rotation and revolution around a central light source with smooth interactive camera inspection.\n\n## What Was Built & How It Works\n- **Hierarchical 3D Transformations**: Implemented matrix-stack orbital mechanics so each planet simultaneously rotates on its own axis while revolving along its orbital trajectory around the Sun.\n- **Texture Mapping & Lighting**: Mapped high-resolution planetary textures onto 3D sphere meshes with dynamic illumination radiating from the solar origin.\n- **Interactive Camera & Render Loop**: Built keyboard/mouse camera controls allowing users to orbit, zoom in on individual planets (such as Jupiter), and inspect celestial motion in real time.\n\n## Outcomes & Recognition\n- Delivered a smooth, interactive C++/OpenGL graphics engine demonstrating solid mastery of 3D math, rendering pipelines, and real-time simulation loops.",
                'category' => 'Desktop',
                'tech_stack' => ['C++', 'OpenGL'],
                'demo_type' => 'local',
                'demo_url' => null,
                'github_url' => 'https://github.com/WAHYUDLP/SolarSystem-OpenGL',
                'cover' => '/projects/tatasurya/all.png',
                'gallery' => [
                    '/projects/tatasurya/Jupiter.png',
                ],
                'is_featured' => false,
            ],
            [
                'slug' => 'pokemon-battle-game',
                'title' => 'Pokemon Battle Game',
                'summary' => 'Turn-based combat game built in Java and Swing GUI demonstrating clean Object-Oriented Programming (OOP) principles and modular battle state management.',
                'description' => "## Problem & Context\nTurn-based RPG combat systems involve interconnected rules—character stats, elemental type advantages, cooldowns, health tracking, and turn states—that quickly turn into tangled procedural code unless modeled with clean Object-Oriented design.\n\n## Solution & Approach\nBuilt in **Java** with **Swing GUI**, this desktop **Pokemon Battle Game** was architected to demonstrate maintainable **Object-Oriented Programming (OOP)** principles across both game logic and multi-screen interactive UI.\n\n## What Was Built & How It Works\n- **Modular OOP Combat Engine**: Modeled creatures, elemental types, movesets, and battle state transitions using encapsulation, inheritance, and polymorphism so new characters and skills can be added cleanly.\n- **Elemental Matchup & Turn Mechanics**: Implemented turn-based attack calculation, elemental effectiveness multipliers, HP bars, and win/loss state transitions.\n- **Multi-Screen Desktop Interface (Swing GUI)**: Crafted a full interactive desktop flow from player login and character selection to the live battle arena.\n\n## Outcomes & Recognition\n- Produced a clean, extensible Java desktop game showcasing strong fundamentals in OOP architecture, event-driven UI programming, and state management.",
                'category' => 'Desktop',
                'tech_stack' => ['Java', 'OOP', 'Swing'],
                'demo_type' => 'local',
                'demo_url' => null,
                'github_url' => 'https://github.com/WAHYUDLP/MiniPokemon',
                'cover' => '/projects/gamepok/Login.png',
                'gallery' => [
                    '/projects/gamepok/Page 1.png',
                    '/projects/gamepok/Page 2.png',
                    '/projects/gamepok/Page 3.png',
                    '/projects/gamepok/Page 4.png',
                    '/projects/gamepok/Page 5.png',
                    '/projects/gamepok/Page 6.png',
                    '/projects/gamepok/Page 7.png',
                ],
                'is_featured' => false,
            ],
        ];

        foreach ($projects as $index => $item) {
            $existing = Project::query()->where('slug', $item['slug'])->first();

            $coverPath = $existing?->cover_image ?: $this->copyLegacyAsset($item['cover']);

            $project = Project::query()->updateOrCreate(
                ['slug' => $item['slug']],
                [
                    'title' => $item['title'],
                    'summary' => $item['summary'],
                    'description' => $item['description'],
                    'category' => $item['category'],
                    'tech_stack' => $item['tech_stack'],
                    'demo_type' => $item['demo_type'],
                    'demo_url' => $item['demo_url'],
                    'github_url' => $item['github_url'],
                    'video_type' => $existing?->video_type ?? 'none',
                    'cover_image' => $coverPath,
                    'is_featured' => $item['is_featured'],
                    'status' => 'published',
                    'sort_order' => $index,
                ]
            );

            if ($project->media()->count() === 0 && ! empty($item['gallery'])) {
                foreach ($item['gallery'] as $gIndex => $galleryPath) {
                    $copied = $this->copyLegacyAsset($galleryPath);
                    if ($copied) {
                        $project->media()->create([
                            'type' => 'image',
                            'file_path' => $copied,
                            'sort_order' => $gIndex,
                        ]);
                    }
                }
            }
        }
    }
}
