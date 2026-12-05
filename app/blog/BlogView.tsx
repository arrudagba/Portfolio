"use client";

import Image from 'next/image';
import { useMemo, useState } from "react";
import Link from "next/link";
import { Clock, Tag, Pencil, Sun, Moon, Github, Linkedin, Mail, ArrowLeft, Search, X, Languages } from 'lucide-react';
import type { PostMetadata } from '../../lib/posts';
import { FaMastodon } from 'react-icons/fa';
import { useTheme } from '../context/ThemeContext';
import { useTranslations } from 'next-intl';

type Post = PostMetadata;


// Reading-time buckets, matched against the leading number in "15 min".
type TimeFilter = 'all' | 'short' | 'medium' | 'long';

function readingMinutes(time: string): number {
  const n = parseInt(time, 10);
  return Number.isNaN(n) ? 0 : n;
}

function matchesTime(filter: TimeFilter, minutes: number): boolean {
  if (filter === 'short') return minutes <= 5;
  if (filter === 'medium') return minutes > 5 && minutes <= 15;
  if (filter === 'long') return minutes > 15;
  return true;
}

export default function BlogView({ initialPosts }: { initialPosts: Post[] }) {
  const posts = initialPosts;
  const [query, setQuery] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [timeFilter, setTimeFilter] = useState<TimeFilter>('all');
  const [selectedLangs, setSelectedLangs] = useState<string[]>([]);
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const { theme, toggleTheme } = useTheme();
  const t = useTranslations('Blog');

  const allTags = useMemo(() => {
    const tags = new Set<string>();
    for (const post of posts) for (const tag of post.tag) tags.add(tag);
    return Array.from(tags).sort();
  }, [posts]);

  // Every language any post is available in, so the filter only ever offers
  // options that return something.
  const allLanguages = useMemo(() => {
    const langs = new Set<string>();
    for (const post of posts) for (const lang of post.languages ?? []) langs.add(lang);
    return Array.from(langs).sort();
  }, [posts]);

  const filteredPosts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((post) => {
      const matchesQuery =
        q === "" ||
        post.title.toLowerCase().includes(q) ||
        post.tag.some((tag) => tag.toLowerCase().includes(q));
      const matchesTags =
        selectedTags.length === 0 ||
        selectedTags.every((tag) => post.tag.includes(tag));
      // A post matches if it is available in ANY of the picked languages —
      // requiring all of them would hide every single-language post.
      const matchesLangs =
        selectedLangs.length === 0 ||
        selectedLangs.some((lang) => (post.languages ?? []).includes(lang));
      return (
        matchesQuery &&
        matchesTags &&
        matchesLangs &&
        matchesTime(timeFilter, readingMinutes(post.time))
      );
    });
  }, [posts, query, selectedTags, selectedLangs, timeFilter]);

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const toggleExpanded = (slug: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(slug)) next.delete(slug); else next.add(slug);
      return next;
    });
  };

  const toggleLang = (lang: string) => {
    setSelectedLangs((prev) =>
      prev.includes(lang) ? prev.filter((l) => l !== lang) : [...prev, lang]
    );
  };

  const hasActiveFilters =
    query !== "" || selectedTags.length > 0 || selectedLangs.length > 0 || timeFilter !== 'all';
  const chipInactive = {
    backgroundColor: 'transparent',
    color: theme === 'dark' ? '#A5A5A5' : '#6B7280',
    borderColor: theme === 'dark' ? '#3f3f3f' : '#d4d4d8',
  };
  // The primary accent is light in both themes, so active chips take dark text.
  const chipActive = {
    backgroundColor: 'hsl(var(--primary))',
    color: '#0d0d0d',
    borderColor: 'transparent',
  };

  return (
    // .page-enter (globals.css) is the old framer fade, in CSS: it starts on the
    // first paint of the server HTML instead of waiting for hydration.
    <main
      id="main"
      tabIndex={-1}
      className="page-enter flex flex-col items-center justify-center pt-16 min-h-[calc(100vh-3rem)]"
      style={{ backgroundColor: theme === 'dark' ? '#141313' : '#ffffff' }}
    >
      <div className="absolute top-0 left-0 p-4 flex items-center gap-4 z-50">
        <div>
          <Link href="/" aria-label={t('backHome')} className="flex items-center gap-2 hover:opacity-70 transition-opacity">
            <ArrowLeft className="w-6 h-6" style={{ color: theme === 'dark' ? '#fff' : '#000' }} aria-hidden="true" />
          </Link>
        </div>
        <div className="flex flex-row pr-2">
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              className="sr-only peer"
              checked={theme === 'dark'}
              onChange={toggleTheme}
              aria-label="Dark theme"
            />
            <div
              className={`w-14 h-7 rounded-full border relative transition-colors duration-300`}
              style={{
                backgroundColor: theme === 'dark' ? 'hsl(var(--primary))' : '#1f2937',
                borderColor: '#A5A5A5'
              }}
            >
              <div className="absolute left-1 top-1/2 transform -translate-y-1/2 flex items-center justify-center">
                <Sun className="w-4 h-4" style={{ color: '#ecf00c' }} />
              </div>
              <div className="absolute left-8 top-1/2 transform -translate-y-1/2 flex items-center justify-center">
                <Moon className="w-4 h-4" style={{ color: '#A5A5A5' }} />
              </div>
              <div
                className={`absolute w-[20px] h-[20px] bg-white rounded-full transition-transform duration-500 top-1/2 transform -translate-y-1/2`}
                style={{
                  transform: `translateY(-50%) ${theme === 'dark' ? 'translateX(30px)' : 'translateX(4px)'}`
                }}
              ></div>
            </div>
          </label>
        </div>
      </div>

      <div className="py-4 w-60 flex flex-col justify-center items-center relative md:order-none order-first md:row-auto row-start-1 md:justify-self-end justify-self-center">
        <div className="object-contain mx-auto md:mx-0 mb-4">
          {/* Rendered at the column's 240px (w-60); 325 made the browser fetch a
              larger file than it ever shows. */}
          <Image
            src={theme === 'dark' ? "/blog-dark.png" : "/blog-bright.png"}
            alt="Blog illustration"
            width={240}
            height={240}
            priority
          />
        </div>
        <p className="font-mono text-xl" style={{ color: theme === 'dark' ? '#fff' : '#000' }}>
          Gabriel Arruda
        </p>
        <p style={{ color: theme === 'dark' ? '#A5A5A5' : '#6B7280', fontSize: '14px' }}>
          @arrudagba
        </p>
        <div className="flex justify-center items-center gap-5 mt-4 p-2 w-full">
          <a href="https://github.com/arrudagba" target="_blank" rel="noopener noreferrer" aria-label="GitHub">
            <Github 
              className="w-5 h-5 transition-colors" 
              style={{ color: theme === 'dark' ? '#A5A5A5' : '#000' }}
              onMouseEnter={(e) => e.currentTarget.style.color = 'hsl(var(--primary))'}
              onMouseLeave={(e) => e.currentTarget.style.color = theme === 'dark' ? '#A5A5A5' : '#000'}
            />
          </a>
          <a href="https://www.linkedin.com/in/arrudagba/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
            <Linkedin 
              className="w-5 h-5 transition-colors" 
              style={{ color: theme === 'dark' ? '#A5A5A5' : '#000' }}
              onMouseEnter={(e) => e.currentTarget.style.color = 'hsl(var(--primary))'}
              onMouseLeave={(e) => e.currentTarget.style.color = theme === 'dark' ? '#A5A5A5' : '#000'}
            />
          </a>
          <a href="https://mastodon.social/@arrudagba" target="_blank" rel="noopener noreferrer" aria-label="Mastodon">
            <FaMastodon 
              className="w-5 h-5 transition-colors" 
              style={{ color: theme === 'dark' ? '#A5A5A5' : '#000' }}
              onMouseEnter={(e) => e.currentTarget.style.color = 'hsl(var(--primary))'}
              onMouseLeave={(e) => e.currentTarget.style.color = theme === 'dark' ? '#A5A5A5' : '#000'}
            />
          </a>
          <a href="mailto:arrudagbadev@gmail.com" aria-label="Email">
            <Mail 
              className="w-5 h-5 transition-colors" 
              style={{ color: theme === 'dark' ? '#A5A5A5' : '#000' }}
              onMouseEnter={(e) => e.currentTarget.style.color = 'hsl(var(--primary))'}
              onMouseLeave={(e) => e.currentTarget.style.color = theme === 'dark' ? '#A5A5A5' : '#000'}
            />
          </a>
        </div>
      </div>

      <h1 
        className="text-lg md:text-2xl justify-center pt-4 font-bold"
        style={{ color: theme === 'dark' ? '#fff' : '#000' }}
      >
        {t('welcome')}
      </h1>

      {/* Search + filters */}
      <div className="w-full max-w-full md:max-w-4xl px-4 md:px-0 mt-6 space-y-4">
        <div
          className="flex items-center gap-3 px-4 py-2.5 rounded-full border focus-within:ring-2 focus-within:ring-[hsl(var(--primary))]"
          style={{
            backgroundColor: theme === 'dark' ? '#202020' : '#f4f4f5',
            borderColor: theme === 'dark' ? '#3f3f3f' : '#d4d4d8',
          }}
        >
          <Search className="w-4 h-4 shrink-0" style={{ color: theme === 'dark' ? '#A5A5A5' : '#6B7280' }} aria-hidden="true" />
          <input
            type="search"
            name="q"
            autoComplete="off"
            spellCheck={false}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('searchPlaceholder')}
            aria-label={t('searchPlaceholder')}
            className="w-full bg-transparent outline-none text-sm"
            style={{ color: theme === 'dark' ? '#fff' : '#000' }}
          />
          {query !== "" && (
            <button onClick={() => setQuery("")} aria-label={t('clearFilters')} className="shrink-0 hover:opacity-70">
              <X className="w-4 h-4" style={{ color: theme === 'dark' ? '#A5A5A5' : '#6B7280' }} />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Tag className="w-4 h-4" style={{ color: theme === 'dark' ? '#A5A5A5' : '#6B7280' }} aria-hidden="true" />
          {allTags.map((tag) => (
            <button
              key={tag}
              onClick={() => toggleTag(tag)}
              aria-pressed={selectedTags.includes(tag)}
              className="px-3 py-1 rounded-full text-xs font-medium border transition-colors"
              style={selectedTags.includes(tag) ? chipActive : chipInactive}
            >
              {tag}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Clock className="w-4 h-4" style={{ color: theme === 'dark' ? '#A5A5A5' : '#6B7280' }} aria-hidden="true" />
          {([
            ['all', t('timeAll')],
            ['short', t('timeShort')],
            ['medium', t('timeMedium')],
            ['long', t('timeLong')],
          ] as [TimeFilter, string][]).map(([value, label]) => (
            <button
              key={value}
              onClick={() => setTimeFilter(value)}
              aria-pressed={timeFilter === value}
              className="px-3 py-1 rounded-full text-xs font-medium border transition-colors"
              style={timeFilter === value ? chipActive : chipInactive}
            >
              {label}
            </button>
          ))}

          {allLanguages.length > 1 && (
            <>
              <span className="w-px h-5 mx-1" style={{ backgroundColor: theme === 'dark' ? '#3f3f3f' : '#d4d4d8' }} />
              <Languages className="w-4 h-4" style={{ color: theme === 'dark' ? '#A5A5A5' : '#6B7280' }} aria-hidden="true" />
              {allLanguages.map((lang) => (
                <button
                  key={lang}
                  onClick={() => toggleLang(lang)}
                  aria-pressed={selectedLangs.includes(lang)}
                  className="px-3 py-1 rounded-full text-xs font-semibold uppercase border transition-colors"
                  style={selectedLangs.includes(lang) ? chipActive : chipInactive}
                >
                  {lang}
                </button>
              ))}
            </>
          )}

          {hasActiveFilters && (
            <button
              onClick={() => { setQuery(""); setSelectedTags([]); setSelectedLangs([]); setTimeFilter('all'); }}
              className="flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium border transition-colors hover:opacity-80"
              style={{ ...chipInactive, color: theme === 'dark' ? '#fff' : '#000' }}
            >
              <X className="w-3 h-3" aria-hidden="true" />
              {t('clearFilters')}
            </button>
          )}
        </div>
      </div>

      <div
        className="max-w-full md:max-w-4xl p-4 md:p-6 rounded-2xl mt-6"
        style={{
          backgroundColor: theme === 'dark' ? '#202020' : '#E4E4E7',
          border: `1px solid ${theme === 'dark' ? '#3f3f3f' : '#d4d4d8'}`
        }}
      >
        <div className="overflow-y-scroll h-[60vh] px-2 md:px-4">
          <ul className="space-y-6">
            {filteredPosts.length > 0 ? (
              filteredPosts.map((post) => (
                // The <li> is the list item; the card and its divider live inside it,
                // since a <ul> may only contain <li> children.
                <li key={post.slug}>
                  <div
                    className="p-4 rounded-xl shadow-md max-w-full"
                    style={{ backgroundColor: theme === 'dark' ? '#2a2a2a' : '#f4f4f5' }}
                  >
                    <div className="flex flex-col md:flex-row items-start gap-6">
                      <div className="w-full md:max-w-[36%]">
                        <Link 
                          href={`/blog/${post.slug}`} 
                          className="text-lg font-semibold hover:underline"
                          style={{ color: theme === 'dark' ? '#fff' : '#000' }}
                        >
                          {post.title}
                        </Link>
                        <div 
                          className="w-full h-px my-4"
                          style={{ backgroundColor: theme === 'dark' ? '#fff' : '#000' }}
                        ></div>
                        <div className="flex justify-start items-center gap-2 flex-wrap">
                          <Pencil className="w-4 h-4" style={{ color: theme === 'dark' ? '#A5A5A5' : '#6B7280' }} />
                          <p style={{ color: theme === 'dark' ? '#A5A5A5' : '#6B7280', fontSize: '14px' }}>{post.date}</p>
                          <Clock className="w-4 h-4" style={{ color: theme === 'dark' ? '#A5A5A5' : '#6B7280' }} />
                          <p style={{ color: theme === 'dark' ? '#A5A5A5' : '#6B7280', fontSize: '14px' }}>{post.time}</p>
                          <Tag className="w-4 h-4" style={{ color: theme === 'dark' ? '#A5A5A5' : '#6B7280' }} />
                          <p style={{ color: theme === 'dark' ? '#A5A5A5' : '#6B7280', fontSize: '14px' }}>{post.tag.join(", ")}</p>
                        </div>
                        {(post.languages?.length ?? 0) > 0 && (
                          <div className="flex items-center gap-1.5 mt-2">
                            <Languages className="w-4 h-4" style={{ color: theme === 'dark' ? '#A5A5A5' : '#6B7280' }} aria-hidden="true" />
                            {post.languages.map((lang) => (
                              <span
                                key={lang}
                                className="px-2 py-0.5 rounded-full text-xs font-semibold uppercase border"
                                style={{
                                  color: theme === 'dark' ? '#A5A5A5' : '#6B7280',
                                  borderColor: theme === 'dark' ? '#3f3f3f' : '#d4d4d8',
                                }}
                              >
                                {lang}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                      <div className="w-full md:max-w-lg">
                        <p
                          className={`text-sm md:text-base leading-relaxed ${expanded.has(post.slug) ? '' : 'line-clamp-6'}`}
                          style={{ color: theme === 'dark' ? '#d4d4d4' : '#3f3f46' }}
                        >
                          {post.description}
                        </p>
                        {post.description.length > 220 && (
                          <button
                            onClick={() => toggleExpanded(post.slug)}
                            aria-expanded={expanded.has(post.slug)}
                            className="mt-2 text-sm font-medium hover:underline"
                            style={{ color: 'hsl(var(--primary-dark))' }}
                          >
                            {expanded.has(post.slug) ? t('readLess') : t('readMore')}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                  <div
                    className="max-w-full h-px mt-6"
                    aria-hidden="true"
                    style={{ backgroundColor: theme === 'dark' ? '#3f3f3f' : '#d4d4d8' }}
                  ></div>
                </li>
              ))
            ) : (
              <li
                className="text-center"
                role="status"
                style={{ color: theme === 'dark' ? '#9ca3af' : '#374151' }}
              >
                {posts.length > 0 ? t('noResults') : t('noPosts')}
              </li>
            )}
          </ul>
        </div>
      </div>

      <footer 
        className="flex items-center gap-7 text-1xlg font-normal justify-center py-3 w-full mt-3"
        style={{ backgroundColor: theme === 'dark' ? '#191818' : '#E4E4E7' }}
      >
        <a href="https://github.com/arrudagba" target="_blank" rel="noopener noreferrer" aria-label="GitHub">
          <Github 
            className="w-5 h-5 transition-colors" 
            style={{ color: theme === 'dark' ? '#A5A5A5' : '#000' }}
            onMouseEnter={(e) => e.currentTarget.style.color = 'hsl(var(--primary))'}
            onMouseLeave={(e) => e.currentTarget.style.color = theme === 'dark' ? '#A5A5A5' : '#000'}
          />
        </a>
        <a href="https://www.linkedin.com/in/arrudagba/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
          <Linkedin 
            className="w-5 h-5 transition-colors" 
            style={{ color: theme === 'dark' ? '#A5A5A5' : '#000' }}
            onMouseEnter={(e) => e.currentTarget.style.color = 'hsl(var(--primary))'}
            onMouseLeave={(e) => e.currentTarget.style.color = theme === 'dark' ? '#A5A5A5' : '#000'}
          />
        </a>
        <a href="https://mastodon.social/@arrudagba" target="_blank" rel="noopener noreferrer" aria-label="Mastodon">
          <FaMastodon 
            className="w-5 h-5 transition-colors" 
            style={{ color: theme === 'dark' ? '#A5A5A5' : '#000' }}
            onMouseEnter={(e) => e.currentTarget.style.color = 'hsl(var(--primary))'}
            onMouseLeave={(e) => e.currentTarget.style.color = theme === 'dark' ? '#A5A5A5' : '#000'}
          />
        </a>
        <a href="mailto:arrudagbadev@gmail.com" aria-label="Email">
          <Mail 
            className="w-5 h-5 transition-colors" 
            style={{ color: theme === 'dark' ? '#A5A5A5' : '#000' }}
            onMouseEnter={(e) => e.currentTarget.style.color = 'hsl(var(--primary))'}
            onMouseLeave={(e) => e.currentTarget.style.color = theme === 'dark' ? '#A5A5A5' : '#000'}
          />
        </a>
      </footer>
    </main>
  );
}
