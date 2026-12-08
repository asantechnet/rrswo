<?php

namespace Database\Seeders;

use App\Models\InformationEntry;
use App\Models\MediaItem;
use App\Models\Project;
use App\Models\Vacancy;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use RuntimeException;

class RrswoPortfolioSeeder extends Seeder
{
    public function run(): void
    {
        $this->seedInformation();
        $this->seedProjects();
        $this->seedVacancies();
    }

    private function seedInformation(): void
    {
        foreach ($this->informationEntries() as $entry) {
            $field = $entry['type'] === 'success-story' ? 'caption' : 'title';
            InformationEntry::query()
                ->where('type', $entry['type'])
                ->where(DB::raw("JSON_UNQUOTE(JSON_EXTRACT(translations, '$.en.{$field}'))"), $entry['translations']['en'][$field])
                ->delete();

            $values = [
                'type' => $entry['type'],
                'status' => 'published',
                'translations' => $entry['translations'],
                'start_date' => $entry['start_date'] ?? null,
                'end_date' => $entry['end_date'] ?? null,
                'media_id' => isset($entry['image']) ? $this->registerImage($entry['image'])->id : null,
            ];
            if ($entry['type'] === 'reports') {
                $values += $this->reportPdf($entry['translations']['en']['title']);
            }
            InformationEntry::query()->create($values);
        }
    }

    private function seedProjects(): void
    {
        Project::query()->where('reference', 'like', 'RRSWO-SEED-%')->delete();
        foreach ($this->projects() as $project) {
            $record = Project::query()->create(collect($project)->except('translations')->all());
            foreach ($project['translations'] as $locale => $translation) {
                $record->translations()->create(['locale' => $locale, ...$translation]);
            }
        }
    }

    private function seedVacancies(): void
    {
        Vacancy::query()->where('slug', 'like', 'rrswo-seed-%')->delete();
        foreach ($this->vacancies() as $vacancy) {
            $record = Vacancy::query()->create([
                'slug' => $vacancy['slug'],
                'status' => 'published',
                'closing_date' => $vacancy['closing_date'],
            ]);
            foreach ($vacancy['translations'] as $locale => $translation) {
                $record->translations()->create([
                    'locale' => $locale,
                    ...collect($translation)->except('paragraphs')->all(),
                    'description' => $this->document($translation['paragraphs']),
                ]);
            }
        }
    }

    /** @return array{pdf_path: string, pdf_name: string} */
    private function reportPdf(string $title): array
    {
        $path = 'information-pdfs/'.sha1('rrswo-seed-report-'.$title).'.pdf';
        Storage::disk('local')->put($path, $this->pdf($title));

        return ['pdf_path' => $path, 'pdf_name' => str($title)->slug('-').'.pdf'];
    }

    private function pdf(string $title): string
    {
        $text = str_replace(['\\', '(', ')'], ['\\\\', '\\(', '\\)'], 'RRSWO: '.$title);
        $objects = [
            '<< /Type /Catalog /Pages 2 0 R >>',
            '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
            '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
            '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
            '<< /Length '.strlen("BT /F1 16 Tf 72 720 Td ({$text}) Tj ET")." >>\nstream\nBT /F1 16 Tf 72 720 Td ({$text}) Tj ET\nendstream",
        ];
        $pdf = "%PDF-1.4\n";
        $offsets = [0];
        foreach ($objects as $number => $object) {
            $offsets[] = strlen($pdf);
            $pdf .= ($number + 1)." 0 obj\n{$object}\nendobj\n";
        }
        $xref = strlen($pdf);
        $pdf .= "xref\n0 ".(count($objects) + 1)."\n0000000000 65535 f \n";
        foreach (array_slice($offsets, 1) as $offset) {
            $pdf .= sprintf('%010d 00000 n ', $offset)."\n";
        }

        return $pdf."trailer\n<< /Size ".(count($objects) + 1)." /Root 1 0 R >>\nstartxref\n{$xref}\n%%EOF\n";
    }

    private function registerImage(string $filename): MediaItem
    {
        $source = base_path('../frontend/public/assets/media/'.$filename);
        if (! is_file($source)) {
            throw new RuntimeException("Success-story image [{$filename}] was not found.");
        }
        $path = 'media/rrswo-success-stories/'.$filename;
        if (! Storage::disk('public')->exists($path)) {
            Storage::disk('public')->put($path, file_get_contents($source));
        }
        $size = getimagesize($source) ?: [null, null, null, 'mime' => 'image/webp'];

        return MediaItem::query()->updateOrCreate(['path' => $path], [
            'original_name' => $filename, 'mime_type' => $size['mime'] ?? 'image/webp',
            'file_size' => filesize($source), 'width' => $size[0], 'height' => $size[1],
        ]);
    }

    /** @param list<string> $paragraphs
     * @return array{type: string, content: list<array<string, mixed>>} */
    private function document(array $paragraphs): array
    {
        return ['type' => 'doc', 'content' => array_map(fn (string $paragraph): array => [
            'type' => 'paragraph', 'content' => [['type' => 'text', 'text' => $paragraph]],
        ], $paragraphs)];
    }

    /** @return list<array<string, mixed>> */
    private function informationEntries(): array
    {
        $report = fn (string $en, string $fa, string $ps, string $start, string $end): array => [
            'type' => 'reports', 'start_date' => $start, 'end_date' => $end,
            'translations' => ['en' => ['title' => $en], 'fa' => ['title' => $fa], 'ps' => ['title' => $ps]],
        ];
        $policy = fn (string $en, string $fa, string $ps, string $faDescription, string $psDescription): array => [
            'type' => 'policies', 'translations' => [
                'en' => ['title' => $en, 'description' => 'This policy sets clear expectations for respectful, safe, accountable, and community-centred RRSWO work. It guides staff, partners, and volunteers in recognising concerns, acting responsibly, and using accessible reporting channels.'],
                'fa' => ['title' => $fa, 'description' => $faDescription],
                'ps' => ['title' => $ps, 'description' => $psDescription],
            ],
        ];
        $story = fn (string $en, string $fa, string $ps, string $image): array => [
            'type' => 'success-story', 'image' => $image,
            'translations' => ['en' => ['caption' => $en], 'fa' => ['caption' => $fa], 'ps' => ['caption' => $ps]],
        ];

        return [
            $report('RRSWO Annual Education Activity Report 2025', 'گزارش سالانه فعالیت‌های آموزشی RRSWO در سال ۲۰۲۵', 'د RRSWO د ۲۰۲۵ کال د زده کړو د فعالیتونو کلنی راپور', '2025-01-01', '2025-12-31'),
            $report('Community-Based Education Monitoring Report 2025', 'گزارش نظارت از تعلیمات محلی در سال ۲۰۲۵', 'د ۲۰۲۵ کال د ټولنې پر بنسټ زده کړو د څارنې راپور', '2025-05-01', '2025-06-30'),
            $report('Teacher Capacity-Building Report 2025', 'گزارش ارتقای ظرفیت معلمان در سال ۲۰۲۵', 'د ۲۰۲۵ کال د ښوونکو د ظرفیت لوړونې راپور', '2025-05-20', '2025-06-30'),
            $report('Community Education and Outreach Report 2026', 'گزارش آموزش و دسترسی جامعه‌محور در سال ۲۰۲۶', 'د ۲۰۲۶ کال د ټولنې پر بنسټ زده کړو او رسونې راپور', '2026-01-01', '2026-12-31'),
            $policy('Child Safeguarding and Protection Policy', 'پالیسی حمایت و محافظت از کودکان', 'د ماشومانو د ساتنې او خوندیتوب پالیسي', 'این پالیسی توقعات روشن برای کار محترمانه، مصون، پاسخگو و جامعه‌محور RRSWO تعیین می‌کند. کارمندان، همکاران و داوطلبان را در شناخت نگرانی‌ها، اقدام مسئولانه و استفاده از راه‌های قابل دسترس گزارش‌دهی راهنمایی می‌نماید.', 'دا پالیسي د RRSWO د درناوي، خوندیتوب، حساب ورکونې او ټولنې-محور کار لپاره روښانه تمې ټاکي. دا کارکوونکو، همکارانو او رضاکارانو ته د اندېښنو په پېژندلو، مسئولانه عمل او د لاسرسي وړ راپور ورکولو لارو کارولو کې لارښوونه کوي.'),
            $policy('Code of Conduct', 'اصول رفتار مسلکی', 'د مسلکي چلند اصول', 'این پالیسی توقعات روشن برای کار محترمانه، مصون، پاسخگو و جامعه‌محور RRSWO تعیین می‌کند. کارمندان، همکاران و داوطلبان را در شناخت نگرانی‌ها، اقدام مسئولانه و استفاده از راه‌های قابل دسترس گزارش‌دهی راهنمایی می‌نماید.', 'دا پالیسي د RRSWO د درناوي، خوندیتوب، حساب ورکونې او ټولنې-محور کار لپاره روښانه تمې ټاکي. دا کارکوونکو، همکارانو او رضاکارانو ته د اندېښنو په پېژندلو، مسئولانه عمل او د لاسرسي وړ راپور ورکولو لارو کارولو کې لارښوونه کوي.'),
            $policy('Prevention of Sexual Exploitation and Abuse Policy', 'پالیسی جلوگیری از سوءاستفاده و بهره‌کشی جنسی', 'د جنسي ناوړه ګټې اخیستنې او ځورونې د مخنیوي پالیسي', 'این پالیسی توقعات روشن برای کار محترمانه، مصون، پاسخگو و جامعه‌محور RRSWO تعیین می‌کند. کارمندان، همکاران و داوطلبان را در شناخت نگرانی‌ها، اقدام مسئولانه و استفاده از راه‌های قابل دسترس گزارش‌دهی راهنمایی می‌نماید.', 'دا پالیسي د RRSWO د درناوي، خوندیتوب، حساب ورکونې او ټولنې-محور کار لپاره روښانه تمې ټاکي. دا کارکوونکو، همکارانو او رضاکارانو ته د اندېښنو په پېژندلو، مسئولانه عمل او د لاسرسي وړ راپور ورکولو لارو کارولو کې لارښوونه کوي.'),
            $policy('Community Feedback and Complaints Policy', 'پالیسی بازخورد و شکایات جامعه', 'د ټولنې د نظرونو او شکایتونو پالیسي', 'این پالیسی توقعات روشن برای کار محترمانه، مصون، پاسخگو و جامعه‌محور RRSWO تعیین می‌کند. کارمندان، همکاران و داوطلبان را در شناخت نگرانی‌ها، اقدام مسئولانه و استفاده از راه‌های قابل دسترس گزارش‌دهی راهنمایی می‌نماید.', 'دا پالیسي د RRSWO د درناوي، خوندیتوب، حساب ورکونې او ټولنې-محور کار لپاره روښانه تمې ټاکي. دا کارکوونکو، همکارانو او رضاکارانو ته د اندېښنو په پېژندلو، مسئولانه عمل او د لاسرسي وړ راپور ورکولو لارو کارولو کې لارښوونه کوي.'),
            $story('Teacher training strengthened classroom practice and renewed the shared commitment to children’s learning in Ghor.', 'آموزش معلمان روش‌های تدریس را تقویت و تعهد مشترک به یادگیری کودکان در غور را تازه کرد.', 'د ښوونکو روزنې د ټولګي تدریسي چارې پیاوړې او په غور کې یې د ماشومانو زده کړې ته ګډه ژمنتیا نوې کړه.', 'IMG-20250601-WA0009-2048x1536.webp'),
            $story('Community members and education partners came together to support inclusive learning opportunities.', 'اعضای جامعه و همکاران آموزشی برای حمایت از فرصت‌های آموزش فراگیر گردهم آمدند.', 'د ټولنې غړي او د زده کړې همکاران د ټولشمولو زده کړو د فرصتونو د ملاتړ لپاره سره راټول شول.', 'IMG-20250601-WA0008-2048x1536.webp'),
            $story('Refresher training gave CBE teachers time to exchange experience and strengthen their support for learners.', 'آموزش تازه‌سازی به معلمان تعلیمات محلی فرصت داد تا تجربه‌ها را شریک و حمایت از شاگردان را تقویت کنند.', 'تازه کوونکې روزنې د ټولنې پر بنسټ زده کړو ښوونکو ته وخت ورکړ چې تجربې شریکې او د زده کوونکو ملاتړ پیاوړی کړي.', 'IMG-20250630-WA0016.webp'),
            $story('Coordination with local education stakeholders helps keep community-based learning connected to local needs.', 'هماهنگی با مسئولان محلی معارف کمک می‌کند تا تعلیمات محلی با نیازهای مردم پیوند داشته باشد.', 'د سیمه ییزو پوهنې چارواکو سره همغږي مرسته کوي چې د ټولنې پر بنسټ زده کړې د خلکو له اړتیاوو سره تړلې پاتې شي.', 'IMG-20250526-WA0098-1-1170x540.webp'),
        ];
    }

    /** @return list<array<string, mixed>> */
    private function projects(): array
    {
        $project = fn (string $reference, string $status, string $start, string $end, string $en, string $fa, string $ps, string $donorEn, string $donorFa, string $donorPs): array => [
            'reference' => $reference, 'project_status' => $status, 'publication_status' => 'published', 'start_date' => $start, 'end_date' => $end,
            'translations' => ['en' => ['title' => $en, 'donor' => $donorEn], 'fa' => ['title' => $fa, 'donor' => $donorFa], 'ps' => ['title' => $ps, 'donor' => $donorPs]],
        ];

        return [
            $project('RRSWO-SEED-CP-01', 'completed', '2022-10-01', '2025-06-30', 'Community-Based Education Access Initiative in Ghor', 'ابتکار دسترسی به تعلیمات محلی در غور', 'په غور کې د ټولنې پر بنسټ زده کړو ته د لاسرسي نوښت', 'UNICEF', 'یونیسف', 'یونیسف'),
            $project('RRSWO-SEED-CP-02', 'completed', '2025-05-20', '2025-05-31', 'CBE Teacher Capacity-Building Programme', 'برنامه ارتقای ظرفیت معلمان تعلیمات محلی', 'د ټولنې پر بنسټ زده کړو د ښوونکو د ظرفیت لوړونې پروګرام', 'UNICEF', 'یونیسف', 'یونیسف'),
            $project('RRSWO-SEED-CP-03', 'completed', '2022-10-01', '2024-12-31', 'Community Learning Support in Daikundi', 'حمایت از آموزش جامعه‌محور در دایکندی', 'په دایکندي کې د ټولنې پر بنسټ زده کړو ملاتړ', 'UNICEF', 'یونیسف', 'یونیسف'),
            $project('RRSWO-SEED-CP-04', 'completed', '2023-03-13', '2023-03-20', 'Polio Awareness and Health Support Campaign', 'کمپاین آگاهی‌دهی پولیو و حمایت صحی', 'د پولیو پوهاوي او روغتیایي ملاتړ کمپاین', 'Community Health Partners', 'همکاران صحت جامعه', 'د ټولنې روغتیایي همکاران'),
            $project('RRSWO-SEED-OP-01', 'ongoing', '2026-01-01', '2027-12-31', 'FAKHER Education Programme in Ghor', 'برنامه آموزشی فخر در غور', 'په غور کې د فخر زده کړې پروګرام', 'World Vision Afghanistan', 'ورلد ویژن افغانستان', 'ورلډ ویژن افغانستان'),
            $project('RRSWO-SEED-OP-02', 'ongoing', '2026-01-01', '2027-12-31', 'Early Childhood Care and Development School Readiness', 'آمادگی مکتب و رشد همه‌جانبه کودکان', 'د ماشومتوب لومړنۍ پاملرنه او ښوونځي ته چمتووالی', 'European Union and World Vision Afghanistan', 'اتحادیه اروپا و ورلد ویژن افغانستان', 'اروپایي ټولنه او ورلډ ویژن افغانستان'),
            $project('RRSWO-SEED-OP-03', 'ongoing', '2026-01-01', '2027-12-31', 'School Improvement Programme in Ghor', 'برنامه بهبود مکاتب در غور', 'په غور کې د ښوونځیو د ښه والي پروګرام', 'World Vision Afghanistan', 'ورلد ویژن افغانستان', 'ورلډ ویژن افغانستان'),
            $project('RRSWO-SEED-OP-04', 'ongoing', '2025-01-01', '2027-12-31', 'Livelihoods and Returnee Support Initiative', 'ابتکار حمایت از معیشت و عودت‌کنندگان', 'د معیشت او راستنېدونکو د ملاتړ نوښت', 'RRSWO and local partners', 'RRSWO و همکاران محلی', 'RRSWO او سیمه ییز همکاران'),
        ];
    }

    /** @return list<array<string, mixed>> */
    private function vacancies(): array
    {
        return [
            $this->vacancy('rrswo-seed-education-field-officer', '2027-01-15', ['en' => ['Education Field Officer', 'Education', 'Full-time', 'Ghor Province'], 'fa' => ['افسر ساحوی آموزش', 'آموزش', 'تمام‌وقت', 'ولایت غور'], 'ps' => ['د زده کړې ساحوي افسر', 'زده کړه', 'بشپړ وخت', 'د غور ولایت']]),
            $this->vacancy('rrswo-seed-community-mobilizer', '2027-01-22', ['en' => ['Community Mobilizer', 'Community Engagement', 'Full-time', 'Daikundi Province'], 'fa' => ['بسیج‌کننده جامعه', 'مشارکت جامعه', 'تمام‌وقت', 'ولایت دایکندی'], 'ps' => ['د ټولنې هڅوونکی', 'د ټولنې ګډون', 'بشپړ وخت', 'د دایکندي ولایت']]),
            $this->vacancy('rrswo-seed-monitoring-assistant', '2027-01-29', ['en' => ['Monitoring Assistant', 'Monitoring and Evaluation', 'Full-time', 'Firozkoh, Ghor'], 'fa' => ['دستیار نظارت', 'نظارت و ارزیابی', 'تمام‌وقت', 'فیروزکوه، غور'], 'ps' => ['د څارنې مرستیال', 'څارنه او ارزونه', 'بشپړ وخت', 'فیروزکوه، غور']]),
        ];
    }

    /** @param array<string, array{0: string, 1: string, 2: string, 3: string}> $details
     * @return array<string, mixed> */
    private function vacancy(string $slug, string $closingDate, array $details): array
    {
        $translations = [];
        foreach ($details as $locale => [$title, $department, $employmentType, $location]) {
            $translations[$locale] = [
                'title' => $title, 'department' => $department, 'employment_type' => $employmentType, 'location' => $location,
                'summary' => $this->vacancyText($locale, $title, false),
                'paragraphs' => [$this->vacancyText($locale, $title, true), $this->vacancyResponsibilities($locale)],
            ];
        }

        return ['slug' => $slug, 'closing_date' => $closingDate, 'translations' => $translations];
    }

    private function vacancyText(string $locale, string $title, bool $detail): string
    {
        return match ($locale) {
            'fa' => $detail ? "{$title} با تیم‌های ساحوی، اعضای جامعه و همکاران RRSWO کار می‌کند تا فعالیت‌ها با کیفیت، احترام و پاسخگویی اجرا شود." : "RRSWO در جستجوی یک {$title} متعهد برای حمایت از فعالیت‌های جامعه‌محور است.",
            'ps' => $detail ? "{$title} له ساحوي ټیمونو، د ټولنې له غړو او د RRSWO له همکارانو سره کار کوي ترڅو فعالیتونه په کیفیت، درناوي او حساب ورکونې پلي شي." : "RRSWO د ټولنې-محور فعالیتونو د ملاتړ لپاره یو ژمن {$title} لټوي.",
            default => $detail ? "The {$title} works with field teams, community members, and RRSWO colleagues to deliver activities with quality, respect, and accountability." : "RRSWO is seeking a committed {$title} to support community-centred programming.",
        };
    }

    private function vacancyResponsibilities(string $locale): string
    {
        return match ($locale) {
            'fa' => 'مسئولیت‌ها شامل هماهنگی روزانه، حفظ اسناد درست، حمایت از بازخورد جامعه و رعایت اصول حمایت از کودک و رفتار مسلکی است.',
            'ps' => 'مسئولیتونه ورځنۍ همغږي، د سمو اسنادو ساتل، د ټولنې د نظرونو ملاتړ او د ماشوم ساتنې او مسلکي چلند د اصولو رعایتول شاملوي.',
            default => 'Responsibilities include daily coordination, accurate record keeping, support for community feedback, and adherence to child-safeguarding and professional-conduct standards.',
        };
    }
}
