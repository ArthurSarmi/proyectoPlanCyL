<?php

namespace App\Providers;

use App\Services\OpenData\CulturalDataAdapterInterface;
use App\Services\OpenData\JcylOpenDataAdapter;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        $this->app->bind(CulturalDataAdapterInterface::class, JcylOpenDataAdapter::class);
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        //
    }
}
