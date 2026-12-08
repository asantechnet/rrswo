<?php

namespace Database\Seeders;

use App\Models\BlogCategory;
use App\Models\BlogPost;
use App\Models\MediaItem;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Storage;
use RuntimeException;

class ClientReadyBlogSeeder extends Seeder
{
    /**
     * Populate the public blog with four balanced, multilingual starter posts.
     */
    public function run(): void
    {
        BlogPost::query()->where('slug', 'like', 'client-ready-%')->delete();

        $categories = collect($this->categories())->mapWithKeys(function (array $category): array {
            $record = BlogCategory::query()->updateOrCreate(['slug' => $category['slug']]);

            foreach (['en', 'fa', 'ps'] as $locale) {
                $record->translations()->updateOrCreate(
                    ['locale' => $locale],
                    ['name' => $category['name'][$locale]],
                );
            }

            return [$category['key'] => $record];
        });

        $media = collect($this->media())->mapWithKeys(function (array $item): array {
            return [$item['key'] => $this->registerImage($item['file'])];
        });

        foreach ($this->posts() as $index => $post) {
            $record = BlogPost::query()->updateOrCreate(
                ['slug' => 'client-ready-'.str_pad((string) ($index + 1), 2, '0', STR_PAD_LEFT).'-'.$post['slug']],
                [
                    'status' => 'published',
                    'published_at' => now('Asia/Kabul')->subDays(63 - $index)->toDateString(),
                    'blog_category_id' => $categories[$post['category']]->id,
                    'featured_media_id' => $media[$post['image']]->id,
                ],
            );

            foreach (['en', 'fa', 'ps'] as $locale) {
                $record->translations()->updateOrCreate(
                    ['locale' => $locale],
                    [
                        'title' => $post['title'][$locale],
                        'body' => $this->document($locale, $post['title'][$locale], $post['category']),
                        'reading_minutes' => 4,
                    ],
                );
            }
        }
    }

    /** @return list<array{key: string, slug: string, name: array<string, string>}> */
    private function categories(): array
    {
        return [
            ['key' => 'health', 'slug' => 'community-health', 'name' => ['en' => 'Community Health', 'fa' => 'صحت جامعه', 'ps' => 'د ټولنې روغتیا']],
            ['key' => 'rights', 'slug' => 'human-rights', 'name' => ['en' => 'Human Rights', 'fa' => 'حقوق بشر', 'ps' => 'بشري حقونه']],
            ['key' => 'protection', 'slug' => 'child-protection', 'name' => ['en' => 'Child Protection', 'fa' => 'حمایت از کودکان', 'ps' => 'د ماشومانو ساتنه']],
            ['key' => 'education', 'slug' => 'education', 'name' => ['en' => 'Education', 'fa' => 'آموزش', 'ps' => 'زده کړه']],
        ];
    }

    /** @return list<array{key: string, file: string}> */
    private function media(): array
    {
        return [
            ['key' => 'health', 'file' => 'health3.jpg'],
            ['key' => 'rights', 'file' => 'protests.jpg'],
            ['key' => 'protection', 'file' => 'children-right.jpg'],
            ['key' => 'education', 'file' => 'children-education.jpg'],
        ];
    }

    private function registerImage(string $filename): MediaItem
    {
        $source = base_path('../frontend/public/assets/media/'.$filename);
        if (! is_file($source)) {
            throw new RuntimeException("Seed image [{$filename}] was not found.");
        }

        $path = 'media/client-ready-blog/'.$filename;
        if (! Storage::disk('public')->exists($path)) {
            Storage::disk('public')->put($path, file_get_contents($source));
        }
        $dimensions = getimagesize($source) ?: [null, null, null, 'mime' => 'image/jpeg'];

        return MediaItem::query()->updateOrCreate(
            ['path' => $path],
            [
                'original_name' => $filename,
                'mime_type' => $dimensions['mime'] ?? 'image/jpeg',
                'file_size' => filesize($source),
                'width' => $dimensions[0],
                'height' => $dimensions[1],
            ],
        );
    }

    /** @return list<array{slug: string, category: string, image: string, title: array<string, string>}> */
    private function posts(): array
    {
        $topics = [
            ...$this->topicGroup('health', 'health', [
                ['community-health-visits', 'Community Health Visits That Reach Families', 'بازدیدهای صحی جامعه که به خانواده‌ها می‌رسد', 'د ټولنې روغتیایي لیدنې چې کورنیو ته رسېږي'],
                ['safe-water-and-healthy-homes', 'Safe Water and Healthy Homes', 'آب پاک و خانه‌های سالم', 'پاکې اوبه او روغ کورونه'],
                ['maternal-health-information', 'Making Maternal Health Information Easier to Access', 'دسترسی آسان‌تر به معلومات صحت مادران', 'د میندو د روغتیا معلوماتو ته اسانه لاسرسی'],
                ['nutrition-for-growing-children', 'Nutrition Support for Growing Children', 'حمایت تغذیه برای کودکان در حال رشد', 'د مخ پر ودې ماشومانو لپاره د تغذیې ملاتړ'],
                ['mental-wellbeing-in-the-community', 'Supporting Mental Wellbeing in the Community', 'حمایت از سلامت روان در جامعه', 'په ټولنه کې د رواني هوساینې ملاتړ'],
                ['health-awareness-for-women', 'Health Awareness Sessions for Women', 'جلسات آگاهی‌دهی صحی برای زنان', 'د ښځو لپاره د روغتیا پوهاوي غونډې'],
                ['preventing-seasonal-illness', 'Practical Steps to Prevent Seasonal Illness', 'گام‌های عملی برای جلوگیری از بیماری‌های فصلی', 'د موسمي ناروغیو د مخنیوي عملي ګامونه'],
                ['first-aid-skills-for-volunteers', 'First Aid Skills for Community Volunteers', 'مهارت‌های کمک‌های اولیه برای داوطلبان جامعه', 'د ټولنې رضاکارانو لپاره د لومړنیو مرستو مهارتونه'],
                ['healthy-habits-for-school-age-children', 'Healthy Habits for School-Age Children', 'عادت‌های صحی برای کودکان مکتب‌رو', 'د ښوونځي عمر ماشومانو لپاره روغ عادتونه'],
                ['dignified-health-services', 'Why Dignified Health Services Matter', 'چرا خدمات صحی با کرامت مهم است', 'ولې باعزته روغتیایي خدمتونه مهم دي'],
                ['family-health-planning', 'Family Health Planning Through Dialogue', 'برنامه‌ریزی صحت خانواده از راه گفت‌وگو', 'د خبرو له لارې د کورنۍ روغتیا پلان'],
                ['health-referrals-that-work', 'Building Health Referral Pathways That Work', 'ایجاد مسیرهای مؤثر ارجاع صحی', 'د اغېزمنو روغتیایي راجع کولو لارو جوړول'],
                ['cleanliness-and-disease-prevention', 'Cleanliness and Disease Prevention at Home', 'پاکی و جلوگیری از بیماری در خانه', 'په کور کې پاکوالی او د ناروغۍ مخنیوی'],
                ['listening-to-health-concerns', 'Listening to Community Health Concerns', 'شنیدن نگرانی‌های صحی جامعه', 'د ټولنې روغتیایي اندېښنو ته غوږ نیول'],
                ['health-information-for-everyone', 'Clear Health Information for Everyone', 'معلومات روشن صحی برای همه', 'د ټولو لپاره روښانه روغتیایي معلومات'],
                ['stronger-communities-through-health', 'Stronger Communities Through Better Health', 'جامعه‌های نیرومندتر از راه صحت بهتر', 'د غوره روغتیا له لارې پیاوړې ټولنې'],
            ]),
            ...$this->topicGroup('rights', 'rights', [
                ['voices-for-equal-rights', 'Creating Space for Voices and Equal Rights', 'ایجاد فضا برای صداها و حقوق برابر', 'د غږونو او برابر حقونو لپاره د فضا جوړول'],
                ['rights-awareness-in-neighborhoods', 'Rights Awareness in Local Neighborhoods', 'آگاهی از حقوق در محله‌های محلی', 'په سیمه ییزو ګاونډیو کې د حقونو پوهاوی'],
                ['respect-and-dignity-in-daily-life', 'Respect and Dignity in Daily Life', 'احترام و کرامت در زندگی روزمره', 'په ورځني ژوند کې درناوی او کرامت'],
                ['peaceful-community-dialogue', 'The Value of Peaceful Community Dialogue', 'ارزش گفت‌وگوی صلح‌آمیز در جامعه', 'د سولېیزو ټولنیزو خبرو ارزښت'],
                ['women-leading-local-change', 'Women Leading Local Change', 'زنان در رهبری تغییر محلی', 'ښځې د سیمه ییز بدلون مشري کوي'],
                ['youth-and-civic-participation', 'Youth and Meaningful Civic Participation', 'جوانان و مشارکت معنادار مدنی', 'ځوانان او ماناداره مدني ګډون'],
                ['access-to-information', 'Access to Information Builds Trust', 'دسترسی به معلومات اعتماد می‌سازد', 'معلوماتو ته لاسرسی باور جوړوي'],
                ['safe-spaces-for-conversation', 'Safe Spaces for Honest Conversation', 'فضاهای امن برای گفت‌وگوی صادقانه', 'د رښتینو خبرو لپاره خوندي ځایونه'],
                ['standing-against-discrimination', 'Standing Together Against Discrimination', 'ایستادن باهم در برابر تبعیض', 'د تبعیض پر وړاندې ګډ درېدل'],
                ['community-led-accountability', 'Community-Led Accountability', 'پاسخگویی به رهبری جامعه', 'د ټولنې په مشرۍ حساب ورکونه'],
                ['rights-of-persons-with-disabilities', 'Including the Rights of Persons with Disabilities', 'شامل‌ساختن حقوق اشخاص دارای معلولیت', 'د معلولیت لرونکو کسانو د حقونو شاملول'],
                ['protecting-civic-space', 'Protecting Civic Space Through Cooperation', 'حفاظت از فضای مدنی از راه همکاری', 'د همکارۍ له لارې د مدني فضا ساتنه'],
                ['families-and-legal-awareness', 'Families and Practical Legal Awareness', 'خانواده‌ها و آگاهی عملی حقوقی', 'کورنۍ او عملي حقوقي پوهاوی'],
                ['community-advocacy-skills', 'Building Community Advocacy Skills', 'ساختن مهارت‌های دادخواهی جامعه', 'د ټولنې د ملاتړ غوښتنې مهارتونه جوړول'],
                ['equal-participation-for-all', 'Equal Participation for All Community Members', 'مشارکت برابر برای همه اعضای جامعه', 'د ټولنې د ټولو غړو برابر ګډون'],
                ['human-rights-and-hope', 'Human Rights Work Rooted in Hope', 'کار حقوق بشر بر بنیاد امید', 'د هیلو پر بنسټ د بشري حقونو کار'],
            ]),
            ...$this->topicGroup('protection', 'protection', [
                ['children-deserve-safe-childhoods', 'Every Child Deserves a Safe Childhood', 'هر کودک سزاوار کودکی امن است', 'هر ماشوم د خوندي ماشومتوب حق لري'],
                ['listening-to-children', 'Listening to Children with Care and Respect', 'شنیدن کودکان با دقت و احترام', 'ماشومانو ته په پاملرنه او درناوي غوږ نیول'],
                ['families-as-protection-partners', 'Families as Partners in Child Protection', 'خانواده‌ها به‌عنوان همکاران حمایت از کودک', 'کورنۍ د ماشوم ساتنې همکارانې'],
                ['safe-learning-environments', 'Creating Safe Learning Environments', 'ایجاد محیط‌های امن آموزشی', 'د زده کړې خوندي چاپېریالونه جوړول'],
                ['protecting-children-online', 'Helping Children Stay Safer Online', 'کمک به کودکان برای مصونیت بیشتر در اینترنت', 'له ماشومانو سره په انلاین نړۍ کې د خوندي پاتې کېدو مرسته'],
                ['recognizing-protection-concerns', 'Recognizing Child Protection Concerns Early', 'شناخت زودهنگام نگرانی‌های حمایت از کودک', 'د ماشوم ساتنې اندېښنې ژر پېژندل'],
                ['positive-parenting', 'Positive Parenting Builds Trust', 'والدگری مثبت اعتماد می‌سازد', 'مثبته مور او پلارولي باور جوړوي'],
                ['inclusive-play-for-children', 'Inclusive Play for Every Child', 'بازی فراگیر برای هر کودک', 'د هر ماشوم لپاره ټولشموله لوبې'],
                ['referrals-for-child-safety', 'Clear Referral Paths for Child Safety', 'مسیرهای روشن ارجاع برای مصونیت کودک', 'د ماشوم خوندیتوب لپاره د راجع کولو روښانه لارې'],
                ['preventing-child-labour', 'Community Action to Prevent Child Labour', 'اقدام جامعه برای جلوگیری از کار کودکان', 'د ماشومانو د کار مخنیوي لپاره ټولنیز اقدام'],
                ['supporting-adolescent-girls', 'Supporting Adolescent Girls with Respect', 'حمایت با احترام از دختران نوجوان', 'د تنکیو نجونو درناوی لرونکی ملاتړ'],
                ['child-friendly-information', 'Child-Friendly Information That Makes Sense', 'معلومات کودک‌پسند که قابل فهم باشد', 'د ماشومانو لپاره د پوهېدو وړ معلومات'],
                ['safe-community-events', 'Making Community Events Safer for Children', 'امن‌تر ساختن رویدادهای جامعه برای کودکان', 'د ټولنې غونډې د ماشومانو لپاره خوندي کول'],
                ['children-and-emergency-preparedness', 'Children and Family Emergency Preparedness', 'آمادگی کودکان و خانواده‌ها برای حالت‌های اضطراری', 'ماشومان او د کورنۍ بیړني چمتووالی'],
                ['confidence-and-child-protection', 'Building Confidence Through Child Protection', 'ایجاد اعتماد از راه حمایت از کودک', 'د ماشوم ساتنې له لارې باور جوړول'],
                ['shared-responsibility-for-safety', 'Safety Is a Shared Responsibility', 'مصونیت یک مسئولیت مشترک است', 'خوندیتوب ګډ مسئولیت دی'],
            ]),
            ...$this->topicGroup('education', 'education', [
                ['learning-opportunities-for-every-child', 'Learning Opportunities for Every Child', 'فرصت‌های آموزش برای هر کودک', 'د هر ماشوم لپاره د زده کړې فرصتونه'],
                ['girls-education-strengthens-communities', 'Girls’ Education Strengthens Communities', 'آموزش دختران جامعه‌ها را نیرومند می‌سازد', 'د نجونو زده کړه ټولنې پیاوړې کوي'],
                ['welcoming-classrooms', 'Creating Welcoming Classrooms', 'ایجاد صنف‌های خوش‌آمدگو', 'هرکلی کوونکي ټولګي جوړول'],
                ['reading-habits-at-home', 'Building Reading Habits at Home', 'ساختن عادت مطالعه در خانه', 'په کور کې د لوستلو عادت جوړول'],
                ['teachers-as-community-leaders', 'Teachers as Community Leaders', 'معلمان به‌عنوان رهبران جامعه', 'ښوونکي د ټولنې مشران دي'],
                ['learning-beyond-the-classroom', 'Learning Beyond the Classroom', 'آموزش فراتر از صنف', 'له ټولګي هاخوا زده کړه'],
                ['education-for-children-with-disabilities', 'Education That Includes Children with Disabilities', 'آموزشی که کودکان دارای معلولیت را شامل می‌سازد', 'هغه زده کړه چې معلولیت لرونکي ماشومان پکې شامل وي'],
                ['practical-skills-for-young-people', 'Practical Skills for Young People', 'مهارت‌های عملی برای جوانان', 'د ځوانانو لپاره عملي مهارتونه'],
                ['keeping-children-learning', 'Helping Children Keep Learning', 'کمک به کودکان برای ادامه آموزش', 'له ماشومانو سره د زده کړې په دوام کې مرسته'],
                ['community-support-for-schools', 'Community Support Makes Schools Stronger', 'حمایت جامعه مکتب‌ها را نیرومندتر می‌سازد', 'د ټولنې ملاتړ ښوونځي پیاوړي کوي'],
                ['safe-routes-to-school', 'Safer Routes to School', 'راه‌های امن‌تر به مکتب', 'ښوونځي ته خوندي لارې'],
                ['learning-materials-that-inspire', 'Learning Materials That Inspire Curiosity', 'مواد آموزشی که کنجکاوی را برمی‌انگیزد', 'هغه درسي مواد چې تلوسه راپاروي'],
                ['parent-teacher-cooperation', 'Parent and Teacher Cooperation', 'همکاری والدین و معلمان', 'د والدینو او ښوونکو همکاري'],
                ['digital-literacy-with-care', 'Digital Literacy with Care and Confidence', 'سواد دیجیتالی با دقت و اعتماد', 'ډیجیټل سواد په پاملرنه او باور سره'],
                ['education-and-a-hopeful-future', 'Education and a More Hopeful Future', 'آموزش و آینده‌ای امیدبخش‌تر', 'زده کړه او له هیلو ډکه راتلونکې'],
                ['celebrating-learning-progress', 'Celebrating Every Step of Learning', 'تجلیل از هر گام آموزش', 'د زده کړې د هر ګام نمانځل'],
            ]),
        ];

        return [$topics[0], $topics[16], $topics[32], $topics[48]];
    }

    /** @param list<array{0: string, 1: string, 2: string, 3: string}> $topics
     * @return list<array{slug: string, category: string, image: string, title: array<string, string>}> */
    private function topicGroup(string $category, string $image, array $topics): array
    {
        return array_map(fn (array $topic): array => [
            'slug' => $topic[0], 'category' => $category, 'image' => $image,
            'title' => ['en' => $topic[1], 'fa' => $topic[2], 'ps' => $topic[3]],
        ], $topics);
    }

    /** @return array{type: string, content: list<array<string, mixed>>} */
    private function document(string $locale, string $title, string $category): array
    {
        $copy = $this->copyFor($locale, $title, $category);
        $paragraph = fn (string $text): array => ['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => $text]]];

        return ['type' => 'doc', 'content' => [
            ['type' => 'heading', 'attrs' => ['level' => 2], 'content' => [['type' => 'text', 'text' => $title]]],
            $paragraph($copy['intro']),
            $paragraph($copy['context']),
            ['type' => 'bulletList', 'content' => array_map(fn (string $item): array => ['type' => 'listItem', 'content' => [$paragraph($item)]], $copy['actions'])],
            $paragraph($copy['close']),
        ]];
    }

    /** @return array{intro: string, context: string, actions: list<string>, close: string} */
    private function copyFor(string $locale, string $title, string $category): array
    {
        $focus = ['health' => ['health', 'صحت', 'روغتیا'], 'rights' => ['rights and dignity', 'حقوق و کرامت', 'حقونه او کرامت'], 'protection' => ['child safety and wellbeing', 'مصونیت و رفاه کودکان', 'د ماشومانو خوندیتوب او هوساینه'], 'education' => ['learning and inclusion', 'آموزش و شمولیت', 'زده کړه او ټولشموله ګډون']][$category];

        return match ($locale) {
            'fa' => [
                'intro' => "{$title} نشان می‌دهد که تغییر پایدار از گفت‌وگو با خانواده‌ها، جوانان و رهبران محلی آغاز می‌شود. این موضوع به {$focus[1]} پیوند دارد و بر راه‌حل‌های عملی، محترمانه و قابل دسترس تمرکز می‌کند.",
                'context' => 'رشد واقعی زمانی ممکن می‌شود که مردم معلومات روشن داشته باشند، نگرانی‌های خود را بیان کنند و در تصمیم‌گیری سهم بگیرند. تیم‌های محلی می‌توانند با شنیدن تجربه‌ها، شناسایی موانع و پیگیری بازخورد، خدمات را با نیازهای روزمره نزدیک‌تر سازند.',
                'actions' => ['برگزاری نشست‌های کوچک و فراگیر با خانواده‌ها و اعضای جامعه.', 'ارائه معلومات ساده، درست و قابل استفاده به زبان قابل فهم.', 'ایجاد راه روشن برای بازخورد، ارجاع و پیگیری نگرانی‌ها.'],
                'close' => 'این کار یک رویداد یک‌باره نیست. با همکاری، احترام و پیگیری منظم، جامعه می‌تواند گام‌های کوچک را به پیشرفت‌های قابل دوام برای همه تبدیل کند.',
            ],
            'ps' => [
                'intro' => "{$title} ښيي چې دوامدار بدلون له کورنیو، ځوانانو او سیمه ییزو مشرانو سره له خبرو پیلېږي. دا موضوع له {$focus[2]} سره تړاو لري او په عملي، درناوي لرونکو او د لاسرسي وړ حللارو تمرکز کوي.",
                'context' => 'رښتینی پرمختګ هغه وخت شونی دی چې خلک روښانه معلومات ولري، خپلې اندېښنې ووایي او په پرېکړو کې ونډه واخلي. سیمه ییز ټیمونه کولای شي د تجربو په اورېدو، د خنډونو په پېژندلو او د نظرونو په تعقیبولو سره خدمتونه د ورځنیو اړتیاوو سره نږدې کړي.',
                'actions' => ['له کورنیو او د ټولنې له غړو سره کوچنۍ او ټولشموله غونډې کول.', 'په د پوهېدو وړ ژبه ساده، سم او د کارونې وړ معلومات وړاندې کول.', 'د نظرونو، راجع کولو او د اندېښنو د تعقیب لپاره روښانه لاره برابرول.'],
                'close' => 'دا کار یوه ځلې پېښه نه ده. په همکارۍ، درناوي او منظم تعقیب سره ټولنه کولای شي کوچني ګامونه د ټولو لپاره په دوامدار پرمختګ بدل کړي.',
            ],
            default => [
                'intro' => "{$title} shows how lasting change begins with conversation among families, young people, and local leaders. The topic connects directly to {$focus[0]} and keeps the focus on practical, respectful, and accessible solutions.",
                'context' => 'Meaningful progress is possible when people have clear information, can voice their concerns, and take part in decisions. Local teams can bring services closer to daily needs by listening to experience, identifying barriers, and following up on feedback.',
                'actions' => ['Hold small, inclusive conversations with families and community members.', 'Share simple, accurate information in language people can understand and use.', 'Create a clear route for feedback, referrals, and follow-up on concerns.'],
                'close' => 'This is not a one-time activity. With cooperation, respect, and consistent follow-up, communities can turn small steps into lasting progress for everyone.',
            ],
        };
    }
}
