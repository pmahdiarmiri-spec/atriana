<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('prm_business_profiles', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->unique()->constrained('users')->cascadeOnDelete();
            $table->string('status')->default('draft');
            $table->string('avatar_path')->nullable();
            $table->string('first_name_fa');
            $table->string('last_name_fa');
            $table->string('first_name_en');
            $table->string('last_name_en');
            $table->string('headline', 80);
            $table->foreignId('country_id')->constrained('countries');
            $table->foreignId('province_id')->nullable()->constrained('provinces');
            $table->foreignId('city_id')->nullable()->constrained('cities');
            $table->json('languages')->nullable();
            $table->string('business_phone', 30);
            $table->string('linkedin_url')->nullable();
            $table->text('trade_bio');
            $table->json('trade_roles');
            $table->json('target_industries')->nullable();
            $table->json('target_countries')->nullable();
            $table->unsignedTinyInteger('experience_years')->default(0);
            $table->json('incoterms_mastery')->nullable();
            $table->json('logistics_expertise')->nullable();
            $table->string('commercial_card_number')->nullable();
            $table->string('commercial_card_path')->nullable();
            $table->json('certifications')->nullable();
            $table->boolean('can_provide_samples')->default(false);
            $table->boolean('can_arrange_inspection')->default(false);
            $table->json('track_record')->nullable();
            $table->text('rejection_reason')->nullable();
            $table->foreignId('reviewed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('submitted_at')->nullable();
            $table->timestamp('reviewed_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('prm_business_profiles');
    }
};
