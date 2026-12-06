<?php

namespace App\Rules;

use Closure;
use Illuminate\Contracts\Validation\ValidationRule;

class SafeTipTapDocument implements ValidationRule
{
    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        if (! is_array($value) || ! $this->node($value, 0, 0, true) || strlen(json_encode($value) ?: '') > 100000) {
            $fail('The article body contains unsupported formatting.');
        }
    }

    private function node(array $node, int $depth, int $count, bool $root = false): bool
    {
        if ($depth > 12 || $count > 1000 || ! isset($node['type']) || ! is_string($node['type'])) {
            return false;
        }
        $type = $node['type'];
        $blocks = ['doc', 'paragraph', 'heading', 'blockquote', 'bulletList', 'orderedList', 'listItem', 'horizontalRule', 'hardBreak', 'image'];
        if (! in_array($type, [...$blocks, 'text'], true) || ($root && $type !== 'doc')) {
            return false;
        }
        $allowed = ['type', 'content'];
        if ($type === 'text') {
            $allowed = ['type', 'text', 'marks'];
            if (! is_string($node['text'] ?? null) || mb_strlen($node['text']) > 20000 || isset($node['content'])) {
                return false;
            }
            if (isset($node['marks']) && (! is_array($node['marks']) || ! array_is_list($node['marks']))) {
                return false;
            }
            foreach ($node['marks'] ?? [] as $mark) {
                if (! is_array($mark) || ! in_array($mark['type'] ?? null, ['bold', 'italic', 'underline', 'strike', 'code', 'link'], true)) {
                    return false;
                }
                if (($mark['type'] ?? null) === 'link') {
                    $url = $mark['attrs']['href'] ?? null;
                    if (! is_array($mark['attrs'] ?? null) || ! is_string($url) || ! preg_match('~^https?://~i', $url) || ! filter_var($url, FILTER_VALIDATE_URL) || array_diff(array_keys($mark['attrs']), ['href', 'target', 'rel', 'class'])) {
                        return false;
                    }
                } elseif (isset($mark['attrs'])) {
                    return false;
                }
                if (array_diff(array_keys($mark), ['type', 'attrs'])) {
                    return false;
                }
            }
        }
        if ($type === 'image') {
            $allowed[] = 'attrs';
            $attrs = $node['attrs'] ?? null;
            $src = $attrs['src'] ?? null;
            if (! is_array($attrs) || ! is_string($src) || strlen($src) > 2048 || (! preg_match('~^/(?!/)~', $src) && (! preg_match('~^https?://~i', $src) || ! filter_var($src, FILTER_VALIDATE_URL))) || array_diff(array_keys($attrs), ['src', 'alt', 'title', 'width', 'height']) || isset($node['content'])) {
                return false;
            }
            foreach (['alt', 'title'] as $key) {
                if (isset($attrs[$key]) && (! is_string($attrs[$key]) || mb_strlen($attrs[$key]) > 255)) {
                    return false;
                }
            }
            if ((isset($attrs['width']) && ! in_array($attrs['width'], [320, 640, 960], true)) || isset($attrs['height'])) {
                return false;
            }
        }
        if ($type === 'heading') {
            $allowed[] = 'attrs';
            if (! is_array($node['attrs'] ?? null) || ! in_array($node['attrs']['level'] ?? null, [2, 3], true) || array_diff(array_keys($node['attrs']), ['level'])) {
                return false;
            }
        }
        if ($type === 'orderedList' && isset($node['attrs'])) {
            $allowed[] = 'attrs';
            if (! is_array($node['attrs']) || array_diff(array_keys($node['attrs']), ['start', 'type']) || ! is_int($node['attrs']['start'] ?? 1)) {
                return false;
            }
        }
        if (array_diff(array_keys($node), $allowed)) {
            return false;
        }
        if ($type !== 'text') {
            if (isset($node['content']) && (! is_array($node['content']) || ! array_is_list($node['content']))) {
                return false;
            }
            foreach ($node['content'] ?? [] as $child) {
                if (! is_array($child) || ! $this->node($child, $depth + 1, $count + 1)) {
                    return false;
                }
            }
        }

        return true;
    }
}
