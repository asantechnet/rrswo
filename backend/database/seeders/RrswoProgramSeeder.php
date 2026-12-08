<?php

namespace Database\Seeders;

use App\Models\MediaItem;
use App\Models\Program;
use App\Models\ProgramCategory;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Storage;
use RuntimeException;

class RrswoProgramSeeder extends Seeder
{
    public function run(): void
    {
        Program::query()->where('slug', 'like', 'rrswo-activity-%')->delete();

        $categories = collect($this->programs())->mapWithKeys(function (array $program): array {
            $category = ProgramCategory::query()->updateOrCreate(['slug' => $program['category_slug']]);
            foreach ($program['category'] as $locale => $name) {
                $category->translations()->updateOrCreate(['locale' => $locale], ['name' => $name]);
            }

            return [$program['category_slug'] => $category];
        });

        foreach ($this->programs() as $program) {
            $record = Program::query()->updateOrCreate(
                ['slug' => $program['slug']],
                [
                    'status' => 'published',
                    'published_at' => $program['published_at'],
                    'program_category_id' => $categories[$program['category_slug']]->id,
                    'featured_media_id' => $this->registerImage($program['image'])->id,
                ],
            );
            foreach ($program['translations'] as $locale => $translation) {
                $record->translations()->updateOrCreate(
                    ['locale' => $locale],
                    [
                        'title' => $translation['title'],
                        'description' => $this->document($translation['paragraphs']),
                        'location' => $translation['location'],
                    ],
                );
            }
        }
    }

    private function registerImage(string $filename): MediaItem
    {
        $source = base_path('../frontend/public/assets/media/'.$filename);
        if (! is_file($source)) {
            throw new RuntimeException("Program seed image [{$filename}] was not found.");
        }
        $path = 'media/rrswo-programs/'.$filename;
        if (! Storage::disk('public')->exists($path)) {
            Storage::disk('public')->put($path, file_get_contents($source));
        }
        $dimensions = getimagesize($source) ?: [null, null, null, 'mime' => 'image/webp'];

        return MediaItem::query()->updateOrCreate(
            ['path' => $path],
            [
                'original_name' => $filename,
                'mime_type' => $dimensions['mime'] ?? 'image/webp',
                'file_size' => filesize($source),
                'width' => $dimensions[0],
                'height' => $dimensions[1],
            ],
        );
    }

    /** @param list<string> $paragraphs
     * @return array{type: string, content: list<array<string, mixed>>} */
    private function document(array $paragraphs): array
    {
        return [
            'type' => 'doc',
            'content' => array_map(fn (string $text): array => [
                'type' => 'paragraph',
                'content' => [['type' => 'text', 'text' => $text]],
            ], $paragraphs),
        ];
    }

    /** @return list<array<string, mixed>> */
    private function programs(): array
    {
        return [
            [
                'slug' => 'rrswo-activity-cbe-teacher-capacity-building',
                'category_slug' => 'teacher-capacity-building',
                'category' => ['en' => 'Training', 'fa' => 'آموزش', 'ps' => 'روزنه'],
                'published_at' => '2025-06-01',
                'image' => 'IMG-20250601-WA0009-2048x1536.webp',
                'translations' => [
                    'en' => ['title' => 'Completion of Capacity-Building Training for CBE Teachers', 'location' => 'Firozkoh, Ghor Province', 'paragraphs' => ['RRSWO’s Ghor office concluded a twelve-day capacity-building workshop for 170 community-based education teachers. The closing gathering brought together education officials, project partners, RRSWO colleagues, and participating teachers.', 'The workshop focused on strengthening classroom practice and supporting teachers to apply the learning in their daily work. Participants discussed professional commitment, practical teaching methods, and the importance of maintaining a safe and supportive learning environment.', 'The activity reflects RRSWO’s continuing commitment to strengthen education services for children who have been excluded from formal schooling in remote communities.']],
                    'fa' => ['title' => 'تکمیل آموزش ارتقای ظرفیت برای معلمان تعلیمات محلی', 'location' => 'فیروزکوه، ولایت غور', 'paragraphs' => ['دفتر غور مؤسسه RRSWO ورکشاپ دوازده‌روزهٔ ارتقای ظرفیت برای ۱۷۰ معلم تعلیمات محلی را تکمیل کرد. در مراسم اختتامیه مسئولان معارف، همکاران پروژه، کارمندان RRSWO و معلمان اشتراک‌کننده حضور داشتند.', 'این ورکشاپ بر تقویت روش‌های تدریس و کمک به معلمان برای عملی‌ساختن آموخته‌ها در کار روزانه تمرکز داشت. اشتراک‌کنندگان در مورد تعهد مسلکی، روش‌های عملی تدریس و اهمیت حفظ محیط آموزشی امن و حمایت‌کننده گفت‌وگو کردند.', 'این فعالیت تعهد دوامدار RRSWO را برای تقویت خدمات آموزشی کودکان بازمانده از آموزش رسمی در جوامع دوردست نشان می‌دهد.']],
                    'ps' => ['title' => 'د ټولنې پر بنسټ زده کړو ښوونکو د ظرفیت لوړونې روزنې بشپړېدل', 'location' => 'فیروزکوه، د غور ولایت', 'paragraphs' => ['د RRSWO د غور دفتر د ټولنې پر بنسټ زده کړو د ۱۷۰ ښوونکو لپاره د ظرفیت لوړونې دولس ورځنی ورکشاپ بشپړ کړ. د پای غونډې ته د پوهنې چارواکو، د پروژې همکارانو، د RRSWO کارکوونکو او ګډونوالو ښوونکو حضور درلود.', 'روزنې د ټولګي د تدریس پر پیاوړتیا او له ښوونکو سره په خپل ورځني کار کې د زده کړو په پلي کولو تمرکز درلود. ګډونوالو د مسلکي ژمنتیا، عملي تدریسي لارو او د خوندي او ملاتړي زده کړې چاپېریال د ساتلو په اړه خبرې وکړې.', 'دا فعالیت په لرو پرتو ټولنو کې د رسمي زده کړو څخه محرومو ماشومانو لپاره د زده کړې خدمتونو د پیاوړتیا په اړه د RRSWO دوامداره ژمنتیا ښيي.']],
                ],
            ],
            [
                'slug' => 'rrswo-activity-joint-cbe-monitoring',
                'category_slug' => 'education-quality-monitoring',
                'category' => ['en' => 'Monitoring', 'fa' => 'نظارت', 'ps' => 'څارنه'],
                'published_at' => '2025-05-24',
                'image' => 'IMG-20250526-WA0098-1-1170x540.webp',
                'translations' => [
                    'en' => ['title' => 'Joint Monitoring of Community-Based Education Classes', 'location' => 'Firozkoh and Chaharsada, Ghor Province', 'paragraphs' => ['RRSWO’s executive director and team joined Ghor Provincial Education Department officials to monitor community-based education classes in Firozkoh and Chaharsada. The visit supported coordination around education access for children in remote areas.', 'The monitoring team reviewed classroom conditions, teaching methods, learning materials, literacy progress, and student participation. They shared recommendations to improve the classroom environment, encourage active learning, and strengthen communication with families.', 'The visit concluded with discussion with local education officials on continued coordination and practical steps to improve the quality of community-based classes.']],
                    'fa' => ['title' => 'نظارت مشترک از صنوف تعلیمات محلی', 'location' => 'فیروزکوه و چهارسده، ولایت غور', 'paragraphs' => ['رئیس عمومی RRSWO و تیم همراه با مسئولان ریاست معارف غور از صنوف تعلیمات محلی در فیروزکوه و چهارسده نظارت مشترک کردند. این بازدید از هماهنگی برای دسترسی کودکان مناطق دوردست به آموزش حمایت کرد.', 'تیم نظارتی وضعیت صنوف، روش‌های تدریس، مواد آموزشی، پیشرفت سواد و مشارکت شاگردان را بررسی نمود. آنان پیشنهادهایی برای بهبود محیط صنف، تشویق آموزش فعال و تقویت ارتباط با خانواده‌ها شریک ساختند.', 'این بازدید با گفت‌وگو با مسئولان محلی معارف در مورد هماهنگی دوامدار و گام‌های عملی برای بهبود کیفیت صنوف تعلیمات محلی پایان یافت.']],
                    'ps' => ['title' => 'د ټولنې پر بنسټ زده کړو له ټولګیو ګډه څارنه', 'location' => 'فیروزکوه او چهارسده، د غور ولایت', 'paragraphs' => ['د RRSWO عمومي رئیس او ملګري ټیم د غور د پوهنې ریاست له چارواکو سره په فیروزکوه او چهارسده کې د ټولنې پر بنسټ زده کړو له ټولګیو ګډه څارنه وکړه. دې لیدنې په لرو پرتو سیمو کې د ماشومانو زده کړو ته د لاسرسي لپاره همغږي پیاوړې کړه.', 'د څارنې ټیم د ټولګیو وضعیت، تدریسي لارې، درسي مواد، د سواد پرمختګ او د زده کوونکو ګډون وڅېړل. هغوی د ټولګي د چاپېریال د ښه والي، د فعالې زده کړې د هڅونې او له کورنیو سره د اړیکو د پیاوړتیا سپارښتنې شریکې کړې.', 'لیدنه د سیمه ییزو پوهنې چارواکو سره د دوامدارې همغږۍ او د ټولنې پر بنسټ زده کړو د کیفیت د ښه کولو پر عملي ګامونو په خبرو پای ته ورسېده.']],
                ],
            ],
            [
                'slug' => 'rrswo-activity-dawlina-school-supervision',
                'category_slug' => 'school-support-supervision',
                'category' => ['en' => 'Support', 'fa' => 'حمایت', 'ps' => 'ملاتړ'],
                'published_at' => '2025-05-24',
                'image' => 'IMG-20250601-WA0008-2048x1536.webp',
                'translations' => [
                    'en' => ['title' => 'Joint Supervision of CBE Classes in Dawlina District', 'location' => 'Dawlina District, Ghor Province', 'paragraphs' => ['RRSWO, Ghor Provincial Education Department representatives, and district colleagues carried out a two-day supervision visit to community-based education classes in Dawlina District. The activity examined classroom progress and strengthened support for teachers and learners.', 'The visiting team reviewed learning materials, student progress, classroom practice, and the general learning environment. They recognized the efforts of teachers and students while identifying areas where additional guidance and capacity-building could help.', 'Meetings with local education authorities and community members reaffirmed cooperation to sustain education opportunities for children, especially in areas where formal schools are difficult to reach.']],
                    'fa' => ['title' => 'نظارت مشترک از صنوف تعلیمات محلی در ولسوالی دولینه', 'location' => 'ولسوالی دولینه، ولایت غور', 'paragraphs' => ['RRSWO، نمایندگان ریاست معارف غور و همکاران ولسوالی یک بازدید نظارتی دو روزه از صنوف تعلیمات محلی در ولسوالی دولینه انجام دادند. این فعالیت پیشرفت صنوف را بررسی و حمایت از معلمان و شاگردان را تقویت کرد.', 'تیم بازدیدکننده مواد آموزشی، پیشرفت شاگردان، روش‌های تدریس و محیط عمومی آموزش را بررسی نمود. آنان تلاش معلمان و شاگردان را ستودند و بخش‌هایی را شناسایی کردند که راهنمایی و ارتقای ظرفیت بیشتر می‌تواند مفید باشد.', 'جلسات با مسئولان محلی معارف و اعضای جامعه بر همکاری برای دوام فرصت‌های آموزشی کودکان، به‌ویژه در مناطق دور از مکاتب رسمی، تأکید دوباره کرد.']],
                    'ps' => ['title' => 'په دولینه ولسوالۍ کې د ټولنې پر بنسټ زده کړو له ټولګیو ګډه څارنه', 'location' => 'دولینه ولسوالۍ، د غور ولایت', 'paragraphs' => ['RRSWO، د غور د پوهنې ریاست استازو او د ولسوالۍ همکارانو په دولینه ولسوالۍ کې د ټولنې پر بنسټ زده کړو له ټولګیو دوه ورځنۍ څارنیزه لیدنه ترسره کړه. فعالیت د ټولګیو پرمختګ وڅېړه او د ښوونکو او زده کوونکو ملاتړ یې پیاوړی کړ.', 'لیدونکي ټیم درسي مواد، د زده کوونکو پرمختګ، تدریسي لارې او د زده کړې عمومي چاپېریال وڅېړل. هغوی د ښوونکو او زده کوونکو هڅې وستایلې او هغه برخې یې وپېژندلې چې نوره لارښوونه او د ظرفیت لوړونه پکې ګټوره ده.', 'د سیمه ییزو پوهنې چارواکو او د ټولنې غړو سره غونډو د ماشومانو د زده کړې د فرصتونو د دوام لپاره پر همکارۍ بیا ټینګار وکړ، په ځانګړي ډول هغو سیمو کې چې رسمي ښوونځي ورته سخت د لاسرسي وړ دي.']],
                ],
            ],
            [
                'slug' => 'rrswo-activity-dowlatyar-cbe-visit',
                'category_slug' => 'community-education-outreach',
                'category' => ['en' => 'Outreach', 'fa' => 'دسترسی', 'ps' => 'رسونه'],
                'published_at' => '2025-05-26',
                'image' => 'IMG-20250630-WA0016.webp',
                'translations' => [
                    'en' => ['title' => 'Joint Visit to CBE Classes in Dowlatyar District', 'location' => 'Dowlatyar District, Ghor Province', 'paragraphs' => ['RRSWO’s executive director, provincial colleagues, and UNICEF provincial representatives made a joint visit to community-based education classes in Dowlatyar District. The visit focused on the quality and continuity of learning opportunities for out-of-school children.', 'The team assessed teaching practice, literacy and learning levels, health and hygiene conditions, and the internal and external classroom environment. They encouraged field teams and teachers to continue improving the quality of instruction and student support.', 'The activity also recognized strong teacher and student performance and reinforced the value of community-based education for girls and boys who need accessible learning opportunities.']],
                    'fa' => ['title' => 'بازدید مشترک از صنوف تعلیمات محلی در ولسوالی دولتیار', 'location' => 'ولسوالی دولتیار، ولایت غور', 'paragraphs' => ['رئیس عمومی RRSWO، همکاران ولایتی و نمایندگان دفتر ولایتی یونیسف از صنوف تعلیمات محلی در ولسوالی دولتیار بازدید مشترک کردند. این بازدید بر کیفیت و تداوم فرصت‌های آموزش برای کودکان بازمانده از مکتب تمرکز داشت.', 'تیم از روش‌های تدریس، سطح سواد و یادگیری، وضعیت صحت و حفظ‌الصحه و محیط داخلی و بیرونی صنوف ارزیابی کرد. آنان تیم‌های ساحوی و معلمان را تشویق نمودند تا کیفیت تدریس و حمایت از شاگردان را بهبود بخشند.', 'این فعالیت همچنان از عملکرد خوب معلمان و شاگردان قدردانی کرد و ارزش تعلیمات محلی را برای دختران و پسرانی که به فرصت‌های آموزشی قابل دسترس نیاز دارند، برجسته ساخت.']],
                    'ps' => ['title' => 'په دولتیار ولسوالۍ کې د ټولنې پر بنسټ زده کړو له ټولګیو ګډه لیدنه', 'location' => 'دولتیار ولسوالۍ، د غور ولایت', 'paragraphs' => ['د RRSWO عمومي رئیس، ولایتي همکارانو او د یونیسف ولایتي استازو په دولتیار ولسوالۍ کې د ټولنې پر بنسټ زده کړو له ټولګیو ګډه لیدنه وکړه. لیدنې له ښوونځي پاتې ماشومانو لپاره د زده کړې د فرصتونو پر کیفیت او دوام تمرکز درلود.', 'ټیم د تدریس طریقې، د سواد او زده کړې کچه، د روغتیا او حفظ الصحې وضعیت او د ټولګیو دننی او بهرنی چاپېریال و ارزوه. هغوی ساحوي ټیمونه او ښوونکي وهڅول چې د تدریس کیفیت او د زده کوونکو ملاتړ لا ښه کړي.', 'فعالیت د ښوونکو او زده کوونکو ښه فعالیت هم وستایه او هغو نجونو او هلکانو ته چې د لاسرسي وړ زده کړې فرصتونو ته اړتیا لري، د ټولنې پر بنسټ زده کړو ارزښت یې پیاوړی کړ.']],
                ],
            ],
        ];
    }
}
