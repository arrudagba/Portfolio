"use client";

import { use, useEffect, useState } from "react";
import { useTheme } from '../../context/ThemeContext';
import { Clock, Tag, ChevronLeft, Pencil, Sun, Moon, Github, Linkedin, Mail, MessageSquare, Languages } from 'lucide-react';
import { FaMastodon } from 'react-icons/fa';
import { motion } from "framer-motion";
import { FadeLoader } from 'react-spinners';
import UtterancesComments from '../../components/Utterance/Comments';
import { useTranslations } from 'next-intl';

interface PostData {
  slug: string;
  title: string;
  date: string;
  time: string;
  tag: string[];
  contentHtml: string;
  language: string;
  languages: string[];
}

const fadeTopDown = {
  hidden: { opacity: 0, y: -50 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.8 } },
};

export default function BlogPost({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);

  const [post, setPost] = useState<PostData | null>(null);
  const [lang, setLang] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { theme, toggleTheme } = useTheme();
  const t = useTranslations('Blog');

  const isDark = theme === 'dark';
  const mutedColor = isDark ? '#A5A5A5' : '#6B7280';

  useEffect(() => {
    let cancelled = false;

    async function fetchPost() {
      setLoading(true);
      try {
        const query = lang ? `?lang=${encodeURIComponent(lang)}` : '';
        const res = await fetch(`/api/posts/${slug}${query}`);
        if (!res.ok) {
          throw new Error(`Failed to fetch post: ${res.statusText}`);
        }
        const data = await res.json();
        if (!cancelled) setPost(data);
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchPost();
    return () => { cancelled = true; };
  }, [slug, lang]);

  if (loading && !post) {
    return (<main className="flex flex-col items-center min-h-screen justify-center" style={{ backgroundColor: isDark ? '#141313' : '#ffffff' }}><FadeLoader color={"#A5A5A5"} loading={true} /></main>);
  }

  if (error) {
    return (<main className="flex flex-col items-center min-h-screen justify-center"><h2 className="dark:text-[#A5A5A5] text-black text-2xl">{t('error')}: {error}</h2></main>);
  }

  if (!post) {
    return (<main className="flex flex-col items-center min-h-screen justify-center"><h2 className="dark:text-[#A5A5A5] text-black text-2xl">{t('postNotFound')}</h2></main>);
  }

  return (
    <div style={{ backgroundColor: isDark ? '#141313' : '#ffffff' }}>
      {/* Top bar: back + theme on the left, language switcher on the right */}
      <div
        className="sticky top-0 z-50 flex items-center justify-between px-4 py-3 backdrop-blur-md"
        style={{
          backgroundColor: isDark ? 'rgba(20, 19, 19, 0.85)' : 'rgba(255, 255, 255, 0.85)',
          borderBottom: `1px solid ${isDark ? '#2a2a2a' : '#e4e4e7'}`,
        }}
      >
        <div className="flex items-center gap-4">
          <a href="/blog" aria-label={t('backHome')} className="hover:opacity-70 transition-opacity">
            <ChevronLeft className="w-6 h-6" style={{ color: isDark ? '#fff' : '#000' }} />
          </a>

          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              className="sr-only peer"
              checked={isDark}
              onChange={toggleTheme}
            />
            <div
              className="w-14 h-7 rounded-full border relative transition-colors duration-300"
              style={{
                backgroundColor: isDark ? '#039dfc' : '#1f2937',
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
                className="absolute w-[20px] h-[20px] bg-white rounded-full transition-transform duration-500 top-1/2 transform -translate-y-1/2"
                style={{
                  transform: `translateY(-50%) ${isDark ? 'translateX(30px)' : 'translateX(4px)'}`,
                }}
              ></div>
            </div>
          </label>
        </div>

        {/* Only rendered when the post actually exists in more than one language */}
        {post.languages.length > 1 && (
          <div className="flex items-center gap-1.5">
            <Languages className="w-4 h-4 mr-1" style={{ color: mutedColor }} aria-hidden="true" />
            {post.languages.map((code) => {
              const active = code === post.language;
              return (
                <button
                  key={code}
                  onClick={() => setLang(code)}
                  aria-pressed={active}
                  className="px-2.5 py-1 rounded-full text-xs font-semibold uppercase border transition-colors"
                  style={
                    active
                      ? {
                          backgroundColor: isDark ? '#039dfc' : '#1f2937',
                          color: '#fff',
                          borderColor: 'transparent',
                        }
                      : {
                          backgroundColor: 'transparent',
                          color: mutedColor,
                          borderColor: isDark ? '#3f3f3f' : '#d4d4d8',
                        }
                  }
                >
                  {code.split('-')[0]}
                </button>
              );
            })}
          </div>
        )}
      </div>

      <motion.main
        initial="hidden"
        animate="visible"
        variants={fadeTopDown}
        className="min-h-screen"
      >
        <article className="w-full max-w-3xl mx-auto px-4 sm:px-6 pt-10 sm:pt-14 pb-16">
          {/* Post header */}
          <header className="mb-10">
            <h1
              className="font-sans font-bold text-2xl sm:text-3xl md:text-4xl leading-tight mb-5"
              style={{ color: isDark ? '#fff' : '#000' }}
            >
              {post.title}
            </h1>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm" style={{ color: mutedColor }}>
              <span className="flex items-center gap-1.5">
                <Pencil className="w-4 h-4" aria-hidden="true" />
                {post.date}
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="w-4 h-4" aria-hidden="true" />
                {post.time}
              </span>
              {Array.isArray(post.tag) && post.tag.length > 0 && (
                <span className="flex items-center gap-1.5 flex-wrap">
                  <Tag className="w-4 h-4" aria-hidden="true" />
                  {post.tag.map((tag) => (
                    <span
                      key={tag}
                      className="px-2 py-0.5 rounded-full text-xs border"
                      style={{
                        borderColor: isDark ? '#3f3f3f' : '#d4d4d8',
                        backgroundColor: isDark ? '#202020' : '#f4f4f5',
                      }}
                    >
                      {tag}
                    </span>
                  ))}
                </span>
              )}
            </div>

            <div
              className="w-full h-px mt-8"
              style={{ backgroundColor: isDark ? '#2a2a2a' : '#e4e4e7' }}
            ></div>
          </header>

          {/* Post body: the page itself scrolls, no nested scroll container */}
          <div
            className="post-content"
            style={{ color: isDark ? '#d4d4d4' : '#27272a', opacity: loading ? 0.5 : 1, transition: 'opacity 0.2s' }}
            dangerouslySetInnerHTML={{ __html: post.contentHtml }}
          />
        </article>

        {/* Comments */}
        <section className="w-full max-w-3xl mx-auto px-4 sm:px-6 pb-12">
          <div
            className="w-full h-px mb-8"
            style={{ backgroundColor: isDark ? '#2a2a2a' : '#e4e4e7' }}
          ></div>
          <h2
            className="flex items-center gap-2 text-lg font-semibold mb-4"
            style={{ color: isDark ? '#fff' : '#000' }}
          >
            <MessageSquare className="w-5 h-5" aria-hidden="true" />
            {t('comments')}
          </h2>
          <UtterancesComments />
        </section>

        <footer
          className="flex items-center gap-7 text-1xlg font-normal justify-center py-3 w-full"
          style={{ backgroundColor: isDark ? '#191818' : '#E4E4E7' }}
        >
          <a href="https://github.com/arrudagba" target="_blank" rel="noopener noreferrer" aria-label="GitHub">
            <Github
              className="w-5 h-5 transition-colors"
              style={{ color: isDark ? '#A5A5A5' : '#000' }}
              onMouseEnter={(e) => e.currentTarget.style.color = isDark ? '#fff' : '#1d4ed8'}
              onMouseLeave={(e) => e.currentTarget.style.color = isDark ? '#A5A5A5' : '#000'}
            />
          </a>
          <a href="https://www.linkedin.com/in/arrudagba/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
            <Linkedin
              className="w-5 h-5 transition-colors"
              style={{ color: isDark ? '#A5A5A5' : '#000' }}
              onMouseEnter={(e) => e.currentTarget.style.color = isDark ? '#fff' : '#1d4ed8'}
              onMouseLeave={(e) => e.currentTarget.style.color = isDark ? '#A5A5A5' : '#000'}
            />
          </a>
          <a href="https://mastodon.social/@arrudagba" target="_blank" rel="noopener noreferrer" aria-label="Mastodon">
            <FaMastodon
              className="w-5 h-5 transition-colors"
              style={{ color: isDark ? '#A5A5A5' : '#000' }}
              onMouseEnter={(e) => e.currentTarget.style.color = isDark ? '#fff' : '#1d4ed8'}
              onMouseLeave={(e) => e.currentTarget.style.color = isDark ? '#A5A5A5' : '#000'}
            />
          </a>
          <a href="mailto:arrudagbadev@gmail.com" aria-label="Email">
            <Mail
              className="w-5 h-5 transition-colors"
              style={{ color: isDark ? '#A5A5A5' : '#000' }}
              onMouseEnter={(e) => e.currentTarget.style.color = isDark ? '#fff' : '#1d4ed8'}
              onMouseLeave={(e) => e.currentTarget.style.color = isDark ? '#A5A5A5' : '#000'}
            />
          </a>
        </footer>
      </motion.main>
    </div>
  );
}
