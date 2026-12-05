<?php

namespace App\Blog;

use Illuminate\Support\Str;

class BlogText
{
    public static function plainText(mixed $node): string
    {
        if (! is_array($node)) {
            return '';
        }
        if (($node['type'] ?? null) === 'text') {
            return is_string($node['text'] ?? null) ? $node['text'] : '';
        }
        if (($node['type'] ?? null) === 'hardBreak') {
            return ' ';
        }
        $parts = [];
        foreach (is_array($node['content'] ?? null) ? $node['content'] : [] as $child) {
            $parts[] = self::plainText($child);
        }
        $separator = in_array($node['type'] ?? '', ['doc', 'blockquote', 'bulletList', 'orderedList', 'listItem'], true) ? ' ' : '';

        return preg_replace('/\s+/u', ' ', implode($separator, $parts)) ?? '';
    }

    public static function excerpt(mixed $body, int $limit = 180): string
    {
        return Str::limit(trim(self::plainText($body)), $limit);
    }

    public static function mergeLegacy(mixed $body, ?string $introduction, ?string $quote): array
    {
        $document = is_array($body) && ($body['type'] ?? null) === 'doc' && (! isset($body['content']) || is_array($body['content']))
            ? $body : ['type' => 'doc', 'content' => []];
        $document['content'] ??= [];
        $normalize = fn ($text) => trim(preg_replace('/\s+/u', ' ', $text) ?? '');
        foreach ([['value' => $introduction, 'type' => 'paragraph', 'prepend' => true], ['value' => $quote, 'type' => 'blockquote', 'prepend' => false]] as $item) {
            $text = trim($item['value'] ?? '');
            if ($text === '' || str_contains($normalize(self::plainText($document)), $normalize($text))) {
                continue;
            }
            $paragraph = ['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => $text]]];
            $node = $item['type'] === 'blockquote' ? ['type' => 'blockquote', 'content' => [$paragraph]] : $paragraph;
            if ($item['prepend']) {
                array_unshift($document['content'], $node);
            } else {
                $document['content'][] = $node;
            }
        }

        return $document;
    }
}
