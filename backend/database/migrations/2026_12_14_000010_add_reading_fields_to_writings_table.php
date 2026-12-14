<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('writings', function (Blueprint $table) {
            $table->string('slug')->nullable()->unique()->after('title');
            $table->longText('content')->nullable()->after('description');
            $table->string('pdf_path', 500)->nullable()->after('external_url');
            $table->string('external_url', 500)->nullable()->change();
        });

        // Backfill slugs for existing rows and clear legacy dead Google Drive essay links
        $deadDriveUrls = [
            'https://drive.google.com/file/d/1E0QItY4dQSDND9-zBSlJBwmckssPVsdK/view?usp=drive_link',
            'https://drive.google.com/file/d/1_wyDL-rZPcbEf5VmfM-wtfXLaEN6BRLL/view?usp=drive_link',
            'https://drive.google.com/file/d/1obr5gPL_b9KKzpJMcPEus0NxiEVRNBnb/view?usp=drive_link',
        ];

        $defaultContents = [
            'Transformer-Based Late Fusion Using Images and Ingredients for Indonesian Food Calorie Prediction' => "## Abstract\n\nEstimating caloric intake from Indonesian cuisine presents distinct computer vision challenges due to heterogeneous plating, mixed dishes, and hidden caloric ingredients such as cooking oils and coconut milk. This paper introduces a **multimodal late-fusion architecture** that pairs **ViT-B/16** for visual feature extraction with **XLM-RoBERTa** for Indonesian ingredient text representation, fused through a regularized MLP regression head.\n\n## Key Contributions\n\n- **Dataset Mapping**: Curated and evaluated on **28,283 Indonesian food image-recipe pairs** aligned with Indonesia's official **TKPI 2020 (Tabel Komposisi Pangan Indonesia)** nutritional composition tables.\n- **Multimodal Late Fusion**: Demonstrated that fusing visual cues with structured ingredient semantics significantly reduces calorie estimation error compared to unimodal vision-only baselines.\n- **Hyperparameter Optimization**: Applied **Optuna** systematic search, achieving **78.68 kcal MAE** and **9.15% PMAE** on held-out Indonesian meal samples.\n\n## Publication Status\n\nAccepted for presentation and publication at the **2nd International Conference on Advances in AI & Machine Learning (AAIML 2027 · IEEE SMCS)** in Tokyo, Japan (**Paper ID L4122**).",
            'Navigating Blockchain Security in the Cryptocurrency Era' => "## Overview\n\nAs retail participation in cryptocurrency markets grows—particularly among Gen Z investors—understanding the underlying consensus security of public blockchains has become essential beyond surface-level price speculation.\n\n## Key Themes\n\n- **51% Attack Mechanics**: Examines how concentrated hash power in Proof of Work (PoW) networks can enable double-spending, transaction censorship, and chain reorganization on smaller chains.\n- **Proof of Stake (PoS) Trade-offs**: Evaluates economic slashing penalties and validator staking requirements as deterrents against majority attacks, alongside considerations around stake centralization.\n- **Investor Security Hygiene**: Outlines practical risk-awareness principles for retail participants, including custody models, smart-contract audit awareness, and protocol decentralization metrics.",
            'IoT & Blockchain Innovation for Green Industry Taxation' => "## Overview\n\nCarbon pricing and green industry taxation often struggle with self-reporting bias, delayed audits, and fragmented environmental telemetry. This essay proposes an end-to-end conceptual architecture that pairs automated **IoT emission monitoring** with an **immutable blockchain audit ledger**.\n\n## Proposed Architecture\n\n- **Edge Telemetry Layer**: Industrial smokestack CO2 and particulate sensors publish signed readings over lightweight **MQTT** brokers at fixed intervals.\n- **Tamper-Evident Ledger**: Aggregated emission hashes and periodic summaries are committed to a permissioned blockchain ledger to prevent retroactive tampering.\n- **Automated Tax Calculation**: Smart-contract rules compare verified emission totals against regulatory thresholds to generate transparent, auditable green-tax assessments.",
            'Code-Mixing Phenomenon on Social Media X' => "## Overview\n\nDigital communities surrounding the Korean Wave (*Hallyu*) on Twitter/X have accelerated everyday **Indonesian-Korean code-mixing** among Indonesian Gen Z users. This essay explores how lexical borrowing and hybrid phrasing function as social markers in online discourse.\n\n## Key Observations\n\n- **Lexical Patterns**: Frequent insertion of Korean honorifics, emotional expressions, and fandom terminology within Indonesian sentence structures.\n- **Community Identity**: Code-mixing acts as an in-group signal that reinforces belonging across fan spaces while reshaping informal digital Indonesian.\n- **Implications for NLP**: Highlights why Indonesian social media text analysis requires multilingual or code-switched tokenization strategies rather than strictly monolingual corpora.",
        ];

        $usedSlugs = [];
        $rows = DB::table('writings')->orderBy('id')->get();
        foreach ($rows as $row) {
            $base = Str::slug($row->title) ?: 'writing-' . $row->id;
            $slug = $base;
            $counter = 2;
            while (in_array($slug, $usedSlugs, true)) {
                $slug = $base . '-' . $counter;
                $counter++;
            }
            $usedSlugs[] = $slug;

            $updates = ['slug' => $slug];
            if (in_array($row->external_url, $deadDriveUrls, true)) {
                $updates['external_url'] = null;
            }
            if (empty($row->content) && isset($defaultContents[$row->title])) {
                $updates['content'] = $defaultContents[$row->title];
            }

            DB::table('writings')->where('id', $row->id)->update($updates);
        }
    }

    public function down(): void
    {
        Schema::table('writings', function (Blueprint $table) {
            $table->dropUnique(['slug']);
            $table->dropColumn(['slug', 'content', 'pdf_path']);
        });
    }
};
