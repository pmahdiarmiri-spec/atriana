<?php

namespace App\Enums\PrmVerification;

enum PrmPersonalBusinessRole: string
{
    case BROKER = 'broker';
    case INTERMEDIARY = 'intermediary';
    case EXPORTER = 'exporter';
    case IMPORTER = 'importer';
    case MERCHANT = 'merchant';
    case CUSTOMS_CLEARANCE = 'customs_clearance';
    case MANUFACTURER = 'manufacturer';
    case SALES_AGENT = 'sales_agent';
    case LOGISTICS_AGENT = 'logistics_agent';
}
